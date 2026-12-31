<?php

namespace App\Services\Auth;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class GoogleIdTokenVerifier
{
    private const JWKS_CACHE_KEY = 'google_auth:jwks';

    private const JWKS_REFRESH_COOLDOWN_KEY = 'google_auth:jwks_refresh_cooldown';

    private const ALLOWED_ISSUERS = [
        'https://accounts.google.com',
        'accounts.google.com',
    ];

    private const CLOCK_SKEW_SECONDS = 60;

    /**
     * @return array{sub: string, email: string, name: string}
     */
    public function verify(string $idToken, string $expectedNonce): array
    {
        $webClientId = trim((string) config('services.google_auth.web_client_id'));
        if ($webClientId === '') {
            throw new GoogleAuthException(
                'GOOGLE_AUTH_MISCONFIGURED',
                'Google sign-in is temporarily unavailable.',
                503,
            );
        }

        $parts = explode('.', $idToken);
        if (count($parts) !== 3) {
            throw new GoogleAuthException('INVALID_TOKEN_FORMAT', 'Google sign-in could not be verified.', 401);
        }

        [$encodedHeader, $encodedPayload, $encodedSignature] = $parts;
        $header = $this->decodeJsonSegment($encodedHeader);
        $payload = $this->decodeJsonSegment($encodedPayload);
        $signature = $this->base64UrlDecode($encodedSignature);

        if (! is_array($header) || ! is_array($payload)) {
            throw new GoogleAuthException('INVALID_TOKEN_FORMAT', 'Google sign-in could not be verified.', 401);
        }

        if (($header['alg'] ?? null) !== 'RS256') {
            throw new GoogleAuthException('UNSUPPORTED_ALGORITHM', 'Google sign-in could not be verified.', 401);
        }

        if ($signature === null || $signature === '') {
            throw new GoogleAuthException('INVALID_TOKEN_FORMAT', 'Google sign-in could not be verified.', 401);
        }

        $kid = $header['kid'] ?? null;
        if (! is_string($kid) || trim($kid) === '') {
            throw new GoogleAuthException('MISSING_KEY_ID', 'Google sign-in could not be verified.', 401);
        }

        $jwk = $this->findJwk($kid);
        if ($jwk === null) {
            throw new GoogleAuthException('UNKNOWN_KEY_ID', 'Google sign-in could not be verified.', 401);
        }

        $publicKeyPem = $this->jwkToPem($jwk);
        if ($publicKeyPem === null) {
            throw new GoogleAuthException('INVALID_PUBLIC_KEY', 'Google sign-in could not be verified.', 401);
        }

        $publicKey = openssl_pkey_get_public($publicKeyPem);
        if ($publicKey === false) {
            throw new GoogleAuthException('INVALID_PUBLIC_KEY', 'Google sign-in could not be verified.', 401);
        }

        $signingInput = $encodedHeader.'.'.$encodedPayload;
        $verified = openssl_verify($signingInput, $signature, $publicKey, OPENSSL_ALGO_SHA256);

        if ($verified !== 1) {
            throw new GoogleAuthException('INVALID_SIGNATURE', 'Google sign-in could not be verified.', 401);
        }

        return $this->validateClaims($payload, $webClientId, $expectedNonce);
    }

    /**
     * @param  array<string, mixed>  $payload
     * @return array{sub: string, email: string, name: string}
     */
    private function validateClaims(array $payload, string $webClientId, string $expectedNonce): array
    {
        $now = time();

        $iss = $payload['iss'] ?? null;
        if (! is_string($iss) || ! in_array($iss, self::ALLOWED_ISSUERS, true)) {
            throw new GoogleAuthException('INVALID_ISSUER', 'Google sign-in could not be verified.', 401);
        }

        $aud = $payload['aud'] ?? null;
        if (! is_string($aud) || ! hash_equals($webClientId, $aud)) {
            throw new GoogleAuthException('INVALID_AUDIENCE', 'Google sign-in could not be verified.', 401);
        }

        if (array_key_exists('azp', $payload)) {
            $azp = $payload['azp'];
            $androidClientId = trim((string) config('services.google_auth.android_client_id'));
            $allowedAzp = array_values(array_filter([$webClientId, $androidClientId]));

            if (! is_string($azp) || ! in_array($azp, $allowedAzp, true)) {
                throw new GoogleAuthException('INVALID_AZP', 'Google sign-in could not be verified.', 401);
            }
        }

        $exp = $payload['exp'] ?? null;
        if (! is_int($exp) && ! is_float($exp)) {
            throw new GoogleAuthException('INVALID_EXP', 'Google sign-in could not be verified.', 401);
        }

        if ((int) $exp <= $now) {
            throw new GoogleAuthException('TOKEN_EXPIRED', 'Your Google sign-in session expired. Please try again.', 401);
        }

        $iat = $payload['iat'] ?? null;
        if (! is_int($iat) && ! is_float($iat)) {
            throw new GoogleAuthException('INVALID_IAT', 'Google sign-in could not be verified.', 401);
        }

        if ((int) $iat > $now + self::CLOCK_SKEW_SECONDS || ($now - (int) $iat) > 86400) {
            throw new GoogleAuthException('INVALID_IAT_SKEW', 'Google sign-in could not be verified.', 401);
        }

        if (($payload['email_verified'] ?? null) !== true) {
            throw new GoogleAuthException('EMAIL_NOT_VERIFIED', 'Please verify your Google email address before signing in.', 401);
        }

        $sub = $payload['sub'] ?? null;
        if (! is_string($sub) || trim($sub) === '' || strlen($sub) > 255) {
            throw new GoogleAuthException('INVALID_SUB', 'Google sign-in could not be verified.', 401);
        }

        $email = $payload['email'] ?? null;
        if (! is_string($email) || filter_var(trim($email), FILTER_VALIDATE_EMAIL) === false) {
            throw new GoogleAuthException('INVALID_EMAIL', 'Google sign-in could not be verified.', 401);
        }

        $tokenNonce = $payload['nonce'] ?? null;
        if (! is_string($tokenNonce) || ! hash_equals($expectedNonce, $tokenNonce)) {
            throw new GoogleAuthException('INVALID_NONCE_CLAIM', 'This sign-in request could not be verified. Please try again.', 401);
        }

        $normalizedEmail = mb_strtolower(trim($email));
        $rawName = $payload['name'] ?? null;
        $safeName = is_string($rawName) && trim($rawName) !== ''
            ? mb_substr(trim($rawName), 0, 255)
            : mb_substr(explode('@', $normalizedEmail)[0], 0, 255);

        return [
            'sub' => trim($sub),
            'email' => $normalizedEmail,
            'name' => $safeName,
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    private function findJwk(string $kid): ?array
    {
        $jwks = $this->fetchJwks(false);
        $key = $this->matchKeyByKid($jwks, $kid);

        if ($key !== null) {
            return $key;
        }

        if (Cache::add(self::JWKS_REFRESH_COOLDOWN_KEY, 1, 15)) {
            $refreshed = $this->fetchJwks(true);

            return $this->matchKeyByKid($refreshed, $kid);
        }

        return null;
    }

    /**
     * @param  array<string, mixed>  $jwks
     * @return array<string, mixed>|null
     */
    private function matchKeyByKid(array $jwks, string $kid): ?array
    {
        $keys = $jwks['keys'] ?? null;
        if (! is_array($keys)) {
            return null;
        }

        foreach ($keys as $key) {
            if (is_array($key)
                && ($key['kid'] ?? null) === $kid
                && ($key['kty'] ?? null) === 'RSA'
                && (($key['use'] ?? 'sig') === 'sig')) {
                return $key;
            }
        }

        return null;
    }

    /**
     * @return array<string, mixed>
     */
    private function fetchJwks(bool $forceRefresh): array
    {
        if (! $forceRefresh) {
            $cached = Cache::get(self::JWKS_CACHE_KEY);
            if (is_array($cached)) {
                return $cached;
            }
        }

        $uri = (string) config('services.google_auth.jwks_uri', 'https://www.googleapis.com/oauth2/v3/certs');
        $response = Http::timeout(5)->get($uri);

        if (! $response->successful()) {
            throw new GoogleAuthException(
                'JWKS_FETCH_FAILED',
                'Google sign-in is temporarily unavailable. Please try again.',
                503,
            );
        }

        $data = $response->json();
        if (! is_array($data) || ! isset($data['keys']) || ! is_array($data['keys'])) {
            throw new GoogleAuthException(
                'JWKS_INVALID',
                'Google sign-in is temporarily unavailable. Please try again.',
                503,
            );
        }

        $ttl = $this->extractCacheMaxAge($response->header('Cache-Control'));
        Cache::put(self::JWKS_CACHE_KEY, $data, $ttl);

        return $data;
    }

    private function extractCacheMaxAge(?string $cacheControl): int
    {
        if (is_string($cacheControl) && preg_match('/max-age=(\d+)/i', $cacheControl, $matches) === 1) {
            return max(60, min(86400, (int) $matches[1]));
        }

        return 3600;
    }

    /**
     * @param  array<string, mixed>  $jwk
     */
    private function jwkToPem(array $jwk): ?string
    {
        $n = isset($jwk['n']) && is_string($jwk['n']) ? $this->base64UrlDecode($jwk['n']) : null;
        $e = isset($jwk['e']) && is_string($jwk['e']) ? $this->base64UrlDecode($jwk['e']) : null;

        if ($n === null || $e === null || $n === '' || $e === '') {
            return null;
        }

        $modulus = $this->derEncodeInteger($n);
        $exponent = $this->derEncodeInteger($e);
        $rsaPublicKey = $this->derEncodeSequence($modulus.$exponent);

        $algorithmIdentifier = "\x30\x0d\x06\x09\x2a\x86\x48\x86\xf7\x0d\x01\x01\x01\x05\x00";
        $bitString = "\x03".$this->derEncodeLength(strlen($rsaPublicKey) + 1)."\x00".$rsaPublicKey;
        $spki = $this->derEncodeSequence($algorithmIdentifier.$bitString);

        return "-----BEGIN PUBLIC KEY-----\n"
            .chunk_split(base64_encode($spki), 64, "\n")
            ."-----END PUBLIC KEY-----\n";
    }

    private function derEncodeInteger(string $value): string
    {
        $trimmed = ltrim($value, "\x00");
        if ($trimmed === '') {
            $trimmed = "\x00";
        }

        if ((ord($trimmed[0]) & 0x80) !== 0) {
            $trimmed = "\x00".$trimmed;
        }

        return "\x02".$this->derEncodeLength(strlen($trimmed)).$trimmed;
    }

    private function derEncodeSequence(string $content): string
    {
        return "\x30".$this->derEncodeLength(strlen($content)).$content;
    }

    private function derEncodeLength(int $length): string
    {
        if ($length < 0x80) {
            return chr($length);
        }

        $bytes = '';
        $remaining = $length;
        while ($remaining > 0) {
            $bytes = chr($remaining & 0xFF).$bytes;
            $remaining >>= 8;
        }

        return chr(0x80 | strlen($bytes)).$bytes;
    }

    /**
     * @return array<string, mixed>|null
     */
    private function decodeJsonSegment(string $segment): ?array
    {
        $decoded = $this->base64UrlDecode($segment);
        if ($decoded === null) {
            return null;
        }

        $json = json_decode($decoded, true);

        return is_array($json) ? $json : null;
    }

    private function base64UrlDecode(string $input): ?string
    {
        if ($input === '' || preg_match('/^[A-Za-z0-9\-_]+={0,2}$/', $input) !== 1) {
            return null;
        }

        $remainder = strlen($input) % 4;
        if ($remainder > 0) {
            $input .= str_repeat('=', 4 - $remainder);
        }

        $decoded = base64_decode(strtr($input, '-_', '+/'), true);

        return $decoded === false ? null : $decoded;
    }
}
