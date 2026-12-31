<?php

namespace App\Services\Auth;

use App\Models\User;
use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;

class GoogleAuthService
{
    private const PENDING_TOKEN_TTL_SECONDS = 300;

    public function __construct(
        public GoogleIdTokenVerifier $verifier,
        public AuthNonceService $nonces,
        public AuthAuditLogger $audit,
    ) {}

    public function assertEnabled(): void
    {
        if (config('services.google_auth.enabled') !== true) {
            throw new GoogleAuthException(
                'GOOGLE_AUTH_DISABLED',
                'Google sign-in is currently disabled.',
                503,
            );
        }
    }

    /**
     * @return array{status: 'authenticated', user: User, is_new_user: bool}|array{status: 'parent_confirmation_required', code: string, message: string, pending_confirmation_token: string, email_hint: string}
     */
    public function authenticate(
        ?string $idToken,
        ?string $nonce,
        bool $parentConfirmation,
        string $source,
        ?string $ip,
        ?string $pendingConfirmationToken = null,
    ): array {
        $this->assertEnabled();

        $ipHash = AuthAuditLogger::hashIp($ip);

        if (is_string($pendingConfirmationToken) && trim($pendingConfirmationToken) !== '') {
            $claims = $this->readPendingConfirmationToken(trim($pendingConfirmationToken), $ipHash, $source);
        } else {
            $cleanToken = trim((string) $idToken);
            $cleanNonce = trim((string) $nonce);

            try {
                $this->nonces->consumeOrFail($cleanNonce, 'google_auth');
                $claims = $this->verifier->verify($cleanToken, $cleanNonce);
            } catch (GoogleAuthException $e) {
                $this->audit->log(null, 'google_login_failed', $e->reasonCode, $ip);
                throw $e;
            }
        }

        return DB::transaction(function () use ($claims, $parentConfirmation, $source, $ip, $ipHash): array {
            $bySub = User::query()
                ->where('google_sub', $claims['sub'])
                ->lockForUpdate()
                ->first();

            if ($bySub !== null) {
                if ($bySub->isAdmin()) {
                    $this->audit->log($bySub->id, 'google_admin_blocked', 'ADMIN_GOOGLE_BLOCKED', $ip);

                    throw new GoogleAuthException(
                        'ADMIN_GOOGLE_BLOCKED',
                        'Admin accounts must sign in with email and password.',
                        403,
                    );
                }

                if (! $bySub->isActive()) {
                    $this->audit->log($bySub->id, 'google_inactive_blocked', 'ACCOUNT_INACTIVE', $ip);

                    throw new GoogleAuthException(
                        'ACCOUNT_INACTIVE',
                        'This account has been deactivated.',
                        403,
                    );
                }

                $bySub->forceFill(['last_login_at' => now()])->save();
                $this->audit->log($bySub->id, 'google_login_success', null, $ip);

                return [
                    'status' => 'authenticated',
                    'user' => $bySub,
                    'is_new_user' => false,
                ];
            }

            $byEmail = User::query()
                ->where('email', $claims['email'])
                ->lockForUpdate()
                ->first();

            if ($byEmail !== null) {
                if ($byEmail->isAdmin()) {
                    $this->audit->log($byEmail->id, 'google_admin_blocked', 'ADMIN_GOOGLE_BLOCKED', $ip);

                    throw new GoogleAuthException(
                        'ADMIN_GOOGLE_BLOCKED',
                        'Admin accounts must sign in with email and password.',
                        403,
                    );
                }

                $this->audit->log($byEmail->id, 'google_link_required', 'ACCOUNT_EXISTS_LINK_REQUIRED', $ip);

                throw new GoogleAuthException(
                    'ACCOUNT_EXISTS_LINK_REQUIRED',
                    'An account with this email already exists. Please sign in with your password first, then link Google in Account Settings.',
                    409,
                );
            }

            if (! $parentConfirmation) {
                $pendingToken = $this->issuePendingConfirmationToken($claims, $ipHash, $source);
                $this->audit->log(null, 'google_parent_confirmation_required', 'PARENT_CONFIRMATION_REQUIRED', $ip);

                return [
                    'status' => 'parent_confirmation_required',
                    'code' => 'PARENT_CONFIRMATION_REQUIRED',
                    'message' => 'Please confirm that you are 18 or older to create a parent account.',
                    'pending_confirmation_token' => $pendingToken,
                    'email_hint' => $this->maskEmail($claims['email']),
                ];
            }

            $user = new User([
                'name' => $claims['name'],
                'email' => $claims['email'],
                'password' => null,
                'country' => 'CA',
                'locale' => 'en',
                'adult_confirmed_at' => now(),
            ]);

            $user->google_sub = $claims['sub'];
            $user->auth_provider = 'google';
            $user->google_linked_at = now();
            $user->email_verified_at = now();
            $user->created_via = $source;
            $user->plan = 'free';
            $user->status = 'active';
            $user->is_admin = false;
            $user->last_login_at = now();
            $user->save();

            $this->audit->log($user->id, 'google_signup_success', $source, $ip);

            return [
                'status' => 'authenticated',
                'user' => $user,
                'is_new_user' => true,
            ];
        });
    }

    public function linkToUser(User $user, string $idToken, string $nonce, ?string $ip): User
    {
        $this->assertEnabled();

        if ($user->isAdmin()) {
            $this->audit->log($user->id, 'google_admin_blocked', 'ADMIN_GOOGLE_BLOCKED', $ip);

            throw new GoogleAuthException(
                'ADMIN_GOOGLE_BLOCKED',
                'Admin accounts cannot be linked to Google sign-in.',
                403,
            );
        }

        try {
            $this->nonces->consumeOrFail($nonce, 'google_link');
            $claims = $this->verifier->verify($idToken, $nonce);
        } catch (GoogleAuthException $e) {
            $this->audit->log($user->id, 'google_link_failed', $e->reasonCode, $ip);
            throw $e;
        }

        return DB::transaction(function () use ($user, $claims, $ip): User {
            $conflict = User::query()
                ->where('google_sub', $claims['sub'])
                ->where('id', '!=', $user->id)
                ->lockForUpdate()
                ->exists();

            if ($conflict) {
                $this->audit->log($user->id, 'google_link_conflict', 'GOOGLE_ACCOUNT_ALREADY_LINKED', $ip);

                throw new GoogleAuthException(
                    'GOOGLE_ACCOUNT_ALREADY_LINKED',
                    'This Google account is already linked to another family account.',
                    409,
                );
            }

            $fresh = User::query()->whereKey($user->id)->lockForUpdate()->firstOrFail();
            $fresh->forceFill([
                'google_sub' => $claims['sub'],
                'google_linked_at' => now(),
                'auth_provider' => $fresh->hasPassword() ? 'local_and_google' : 'google',
            ])->save();

            $this->audit->log($fresh->id, 'google_linked', null, $ip);

            return $fresh;
        });
    }

    public function unlinkFromUser(User $user, ?string $ip): User
    {
        $this->assertEnabled();

        if (! $user->hasPassword()) {
            $this->audit->log($user->id, 'google_unlink_blocked', 'PASSWORD_REQUIRED_BEFORE_UNLINK', $ip);

            throw new GoogleAuthException(
                'PASSWORD_REQUIRED_BEFORE_UNLINK',
                'Please set a password before unlinking Google so you do not lose access to your account.',
                422,
            );
        }

        $user->forceFill([
            'google_sub' => null,
            'google_linked_at' => null,
            'auth_provider' => 'local',
        ])->save();

        $this->audit->log($user->id, 'google_unlinked', null, $ip);

        return $user;
    }

    /**
     * @param  array{sub: string, email: string, name: string}  $claims
     */
    private function issuePendingConfirmationToken(array $claims, string $ipHash, string $source): string
    {
        return Crypt::encryptString(json_encode([
            'sub' => $claims['sub'],
            'email' => $claims['email'],
            'name' => $claims['name'],
            'ip_hash' => $ipHash,
            'source' => $source,
            'exp' => time() + self::PENDING_TOKEN_TTL_SECONDS,
        ], JSON_THROW_ON_ERROR));
    }

    /**
     * @return array{sub: string, email: string, name: string}
     */
    private function readPendingConfirmationToken(string $token, string $ipHash, string $source): array
    {
        try {
            $decoded = json_decode(Crypt::decryptString($token), true);
        } catch (DecryptException) {
            throw new GoogleAuthException(
                'INVALID_PENDING_TOKEN',
                'Your confirmation step expired. Please try Google sign-in again.',
                401,
            );
        }

        if (! is_array($decoded)
            || ($decoded['exp'] ?? 0) < time()
            || ! is_string($decoded['ip_hash'] ?? null)
            || ! hash_equals($decoded['ip_hash'], $ipHash)
            || ($decoded['source'] ?? null) !== $source
            || ! is_string($decoded['sub'] ?? null)
            || ! is_string($decoded['email'] ?? null)
            || ! is_string($decoded['name'] ?? null)) {
            throw new GoogleAuthException(
                'INVALID_PENDING_TOKEN',
                'Your confirmation step expired. Please try Google sign-in again.',
                401,
            );
        }

        return [
            'sub' => $decoded['sub'],
            'email' => $decoded['email'],
            'name' => $decoded['name'],
        ];
    }

    private function maskEmail(string $email): string
    {
        $parts = explode('@', $email);
        if (count($parts) !== 2) {
            return '';
        }

        [$local, $domain] = $parts;
        $prefix = mb_substr($local, 0, min(2, mb_strlen($local)));

        return $prefix.'***@'.$domain;
    }
}
