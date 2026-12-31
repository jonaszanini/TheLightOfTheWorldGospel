<?php

use App\Models\AuthAuditLog;
use App\Models\AuthNonce;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

function base64UrlEncode(string $data): string
{
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

/**
 * @return array{privateKey: OpenSSLAsymmetricKey, jwk: array<string, string>, kid: string}
 */
function makeRsaJwk(string $kid = 'test-kid-1'): array
{
    $options = [
        'private_key_bits' => 2048,
        'private_key_type' => OPENSSL_KEYTYPE_RSA,
    ];

    $opensslCnf = dirname(PHP_BINARY).DIRECTORY_SEPARATOR.'extras'.DIRECTORY_SEPARATOR.'ssl'.DIRECTORY_SEPARATOR.'openssl.cnf';
    if (is_file($opensslCnf)) {
        $options['config'] = $opensslCnf;
    }

    $resource = openssl_pkey_new($options);

    expect($resource)->not->toBeFalse();

    $details = openssl_pkey_get_details($resource);
    expect($details)->toBeArray();

    return [
        'privateKey' => $resource,
        'kid' => $kid,
        'jwk' => [
            'kty' => 'RSA',
            'alg' => 'RS256',
            'use' => 'sig',
            'kid' => $kid,
            'n' => base64UrlEncode($details['rsa']['n']),
            'e' => base64UrlEncode($details['rsa']['e']),
        ],
    ];
}

/**
 * @param  array<string, mixed>  $overrides
 * @param  array<string, mixed>  $headerOverrides
 */
function signGoogleIdToken(
    OpenSSLAsymmetricKey $privateKey,
    string $kid,
    string $nonce,
    array $overrides = [],
    array $headerOverrides = [],
): string {
    $now = time();
    $header = array_merge([
        'alg' => 'RS256',
        'typ' => 'JWT',
        'kid' => $kid,
    ], $headerOverrides);

    $payload = array_merge([
        'iss' => 'https://accounts.google.com',
        'aud' => 'test-web-client.apps.googleusercontent.com',
        'azp' => 'test-web-client.apps.googleusercontent.com',
        'sub' => 'google-sub-123456',
        'email' => 'parent@example.com',
        'email_verified' => true,
        'name' => 'Grace Parent',
        'picture' => 'https://lh3.googleusercontent.com/should-be-ignored.jpg',
        'nonce' => $nonce,
        'iat' => $now,
        'exp' => $now + 300,
    ], $overrides);

    $encodedHeader = base64UrlEncode(json_encode($header, JSON_THROW_ON_ERROR));
    $encodedPayload = base64UrlEncode(json_encode($payload, JSON_THROW_ON_ERROR));
    $signingInput = $encodedHeader.'.'.$encodedPayload;

    $signature = '';
    openssl_sign($signingInput, $signature, $privateKey, OPENSSL_ALGO_SHA256);

    return $signingInput.'.'.base64UrlEncode($signature);
}

beforeEach(function (): void {
    Cache::flush();
    config([
        'services.google_auth.enabled' => true,
        'services.google_auth.web_client_id' => 'test-web-client.apps.googleusercontent.com',
        'services.google_auth.android_client_id' => 'test-android-client.apps.googleusercontent.com',
        'services.google_auth.jwks_uri' => 'https://www.googleapis.com/oauth2/v3/certs',
    ]);
});

it('returns 503 when google auth is disabled while account deletion stays available', function (): void {
    config(['services.google_auth.enabled' => false]);

    $this->postJson('/api/v1/app/auth/google/nonce')->assertStatus(503);
    $this->postJson('/api/v1/app/auth/google', [
        'id_token' => 'fake',
        'nonce' => str_repeat('a', 32),
    ])->assertStatus(503);

    $this->postJson('/auth/google/nonce')->assertStatus(503);
    $this->get('/account/delete')->assertOk();

    $user = User::factory()->create(['password' => 'secret-pass-123']);
    $token = $user->createToken('test-device', ['app:access'])->plainTextToken;

    $this->withToken($token)
        ->postJson('/api/v1/app/auth/account/delete', ['password' => 'secret-pass-123'])
        ->assertOk()
        ->assertJson(['ok' => true]);

    expect(User::withTrashed()->find($user->id))->toBeNull();
});

it('rejects invalid signatures', function (): void {
    $key1 = makeRsaJwk('kid-1');
    $wrongKey = makeRsaJwk('kid-1');
    Http::fake(['https://www.googleapis.com/oauth2/v3/certs' => Http::response(['keys' => [$key1['jwk']]], 200, ['Cache-Control' => 'public, max-age=3600'])]);

    $nonce = $this->postJson('/api/v1/app/auth/google/nonce')->assertOk()->json('nonce');
    $token = signGoogleIdToken($wrongKey['privateKey'], 'kid-1', $nonce);

    $this->postJson('/api/v1/app/auth/google', [
        'id_token' => $token,
        'nonce' => $nonce,
        'parent_confirmation' => true,
    ])->assertStatus(401)->assertJson(['code' => 'INVALID_SIGNATURE']);
});

it('rejects alg none and HS256 tokens', function (): void {
    $key = makeRsaJwk('kid-1');
    Http::fake(['https://www.googleapis.com/oauth2/v3/certs' => Http::response(['keys' => [$key['jwk']]], 200)]);

    $nonce1 = $this->postJson('/api/v1/app/auth/google/nonce')->json('nonce');
    $noneToken = base64UrlEncode('{"alg":"none","typ":"JWT"}').'.'.base64UrlEncode(json_encode(['sub' => 'x', 'email' => 'a@b.com', 'nonce' => $nonce1])).'.x';
    $this->postJson('/api/v1/app/auth/google', [
        'id_token' => $noneToken,
        'nonce' => $nonce1,
    ])->assertStatus(401)->assertJson(['code' => 'UNSUPPORTED_ALGORITHM']);

    $nonce2 = $this->postJson('/api/v1/app/auth/google/nonce')->json('nonce');
    $hsToken = signGoogleIdToken($key['privateKey'], 'kid-1', $nonce2, [], ['alg' => 'HS256']);
    $this->postJson('/api/v1/app/auth/google', [
        'id_token' => $hsToken,
        'nonce' => $nonce2,
    ])->assertStatus(401)->assertJson(['code' => 'UNSUPPORTED_ALGORITHM']);
});

it('rejects expired tokens', function (): void {
    $key = makeRsaJwk('kid-1');
    Http::fake(['https://www.googleapis.com/oauth2/v3/certs' => Http::response(['keys' => [$key['jwk']]], 200)]);

    $nonce = $this->postJson('/api/v1/app/auth/google/nonce')->json('nonce');
    $token = signGoogleIdToken($key['privateKey'], 'kid-1', $nonce, [
        'iat' => time() - 600,
        'exp' => time() - 60,
    ]);

    $this->postJson('/api/v1/app/auth/google', [
        'id_token' => $token,
        'nonce' => $nonce,
    ])->assertStatus(401)->assertJson(['code' => 'TOKEN_EXPIRED']);
});

it('rejects wrong audience and wrong issuer', function (): void {
    $key = makeRsaJwk('kid-1');
    Http::fake(['https://www.googleapis.com/oauth2/v3/certs' => Http::response(['keys' => [$key['jwk']]], 200)]);

    $nonce1 = $this->postJson('/api/v1/app/auth/google/nonce')->json('nonce');
    $badAud = signGoogleIdToken($key['privateKey'], 'kid-1', $nonce1, ['aud' => 'evil-client.apps.googleusercontent.com']);
    $this->postJson('/api/v1/app/auth/google', [
        'id_token' => $badAud,
        'nonce' => $nonce1,
    ])->assertStatus(401)->assertJson(['code' => 'INVALID_AUDIENCE']);

    $nonce2 = $this->postJson('/api/v1/app/auth/google/nonce')->json('nonce');
    $badIss = signGoogleIdToken($key['privateKey'], 'kid-1', $nonce2, ['iss' => 'https://evil.example.com']);
    $this->postJson('/api/v1/app/auth/google', [
        'id_token' => $badIss,
        'nonce' => $nonce2,
    ])->assertStatus(401)->assertJson(['code' => 'INVALID_ISSUER']);
});

it('rejects unverified email claims strictly', function (): void {
    $key = makeRsaJwk('kid-1');
    Http::fake(['https://www.googleapis.com/oauth2/v3/certs' => Http::response(['keys' => [$key['jwk']]], 200)]);

    $nonce1 = $this->postJson('/api/v1/app/auth/google/nonce')->json('nonce');
    $falseToken = signGoogleIdToken($key['privateKey'], 'kid-1', $nonce1, ['email_verified' => false]);
    $this->postJson('/api/v1/app/auth/google', [
        'id_token' => $falseToken,
        'nonce' => $nonce1,
    ])->assertStatus(401)->assertJson(['code' => 'EMAIL_NOT_VERIFIED']);

    $nonce2 = $this->postJson('/api/v1/app/auth/google/nonce')->json('nonce');
    $stringTrueToken = signGoogleIdToken($key['privateKey'], 'kid-1', $nonce2, ['email_verified' => 'true']);
    $this->postJson('/api/v1/app/auth/google', [
        'id_token' => $stringTrueToken,
        'nonce' => $nonce2,
    ])->assertStatus(401)->assertJson(['code' => 'EMAIL_NOT_VERIFIED']);
});

it('rejects missing, expired, and replayed nonces', function (): void {
    $key = makeRsaJwk('kid-1');
    Http::fake(['https://www.googleapis.com/oauth2/v3/certs' => Http::response(['keys' => [$key['jwk']]], 200)]);

    // Missing nonce validation failure
    $this->postJson('/api/v1/app/auth/google', [
        'id_token' => 'abc.def.ghi',
    ])->assertStatus(422);

    // Expired nonce
    $expiredRaw = bin2hex(random_bytes(32));
    AuthNonce::create([
        'nonce_hash' => hash('sha256', $expiredRaw),
        'purpose' => 'google_auth',
        'ip_hash' => hash('sha256', '127.0.0.1'),
        'expires_at' => now()->subMinute(),
    ]);
    $expiredToken = signGoogleIdToken($key['privateKey'], 'kid-1', $expiredRaw);
    $this->postJson('/api/v1/app/auth/google', [
        'id_token' => $expiredToken,
        'nonce' => $expiredRaw,
    ])->assertStatus(401)->assertJson(['code' => 'INVALID_OR_EXPIRED_NONCE']);

    // Replayed nonce
    $nonce = $this->postJson('/api/v1/app/auth/google/nonce')->json('nonce');
    $token = signGoogleIdToken($key['privateKey'], 'kid-1', $nonce);
    $this->postJson('/api/v1/app/auth/google', [
        'id_token' => $token,
        'nonce' => $nonce,
        'parent_confirmation' => true,
    ])->assertOk();

    $this->postJson('/api/v1/app/auth/google', [
        'id_token' => $token,
        'nonce' => $nonce,
        'parent_confirmation' => true,
    ])->assertStatus(401)->assertJson(['code' => 'INVALID_OR_EXPIRED_NONCE']);
});

it('refreshes jwks safely when encountering an unknown kid', function (): void {
    $oldKey = makeRsaJwk('kid-old');
    $newKey = makeRsaJwk('kid-new');

    Http::fakeSequence('https://www.googleapis.com/oauth2/v3/certs')
        ->push(['keys' => [$oldKey['jwk']]], 200, ['Cache-Control' => 'public, max-age=3600'])
        ->push(['keys' => [$oldKey['jwk'], $newKey['jwk']]], 200, ['Cache-Control' => 'public, max-age=3600']);

    // Warm cache with old key
    $nonce1 = $this->postJson('/api/v1/app/auth/google/nonce')->json('nonce');
    $oldToken = signGoogleIdToken($oldKey['privateKey'], 'kid-old', $nonce1, ['sub' => 'sub-old', 'email' => 'old@example.com']);
    $this->postJson('/api/v1/app/auth/google', [
        'id_token' => $oldToken,
        'nonce' => $nonce1,
        'parent_confirmation' => true,
    ])->assertOk();

    // New key triggers 1 JWKS refresh and succeeds
    $nonce2 = $this->postJson('/api/v1/app/auth/google/nonce')->json('nonce');
    $newToken = signGoogleIdToken($newKey['privateKey'], 'kid-new', $nonce2, ['sub' => 'sub-new', 'email' => 'new@example.com']);
    $this->postJson('/api/v1/app/auth/google', [
        'id_token' => $newToken,
        'nonce' => $nonce2,
        'parent_confirmation' => true,
    ])->assertOk();
});

it('requires parent confirmation before creating a new google user and supports completing via pending token', function (): void {
    $key = makeRsaJwk('kid-1');
    Http::fake(['https://www.googleapis.com/oauth2/v3/certs' => Http::response(['keys' => [$key['jwk']]], 200)]);

    $nonce = $this->postJson('/api/v1/app/auth/google/nonce')->json('nonce');
    $token = signGoogleIdToken($key['privateKey'], 'kid-1', $nonce, [
        'sub' => 'new-google-sub',
        'email' => 'newparent@example.com',
        'name' => 'New Parent',
    ]);

    $resp = $this->postJson('/api/v1/app/auth/google', [
        'id_token' => $token,
        'nonce' => $nonce,
        'parent_confirmation' => false,
    ]);

    $resp->assertStatus(428)
        ->assertJson(['code' => 'PARENT_CONFIRMATION_REQUIRED']);

    expect(User::where('email', 'newparent@example.com')->exists())->toBeFalse();

    $pendingToken = $resp->json('pending_confirmation_token');
    expect($pendingToken)->toBeString()->not->toBeEmpty();

    // Complete signup ignoring spoofed client fields
    $done = $this->postJson('/api/v1/app/auth/google', [
        'pending_confirmation_token' => $pendingToken,
        'parent_confirmation' => true,
        'is_admin' => true,
        'plan' => 'family',
        'email' => 'hacker@evil.com',
    ]);

    $done->assertOk()->assertJsonPath('is_new_user', true);

    $created = User::where('email', 'newparent@example.com')->firstOrFail();
    expect($created->is_admin)->toBeFalse()
        ->and($created->plan)->toBe('free')
        ->and($created->status)->toBe('active')
        ->and($created->password)->toBeNull()
        ->and($created->auth_provider)->toBe('google')
        ->and($created->created_via)->toBe('google_android')
        ->and($done->json('user'))->not->toHaveKey('google_sub');
});

it('never auto-links an existing local email account', function (): void {
    $existing = User::factory()->create([
        'email' => 'existing@example.com',
        'auth_provider' => 'local',
        'google_sub' => null,
    ]);

    $key = makeRsaJwk('kid-1');
    Http::fake(['https://www.googleapis.com/oauth2/v3/certs' => Http::response(['keys' => [$key['jwk']]], 200)]);

    $nonce = $this->postJson('/api/v1/app/auth/google/nonce')->json('nonce');
    $token = signGoogleIdToken($key['privateKey'], 'kid-1', $nonce, [
        'sub' => 'sub-hijack-attempt',
        'email' => 'existing@example.com',
    ]);

    $this->postJson('/api/v1/app/auth/google', [
        'id_token' => $token,
        'nonce' => $nonce,
        'parent_confirmation' => true,
    ])->assertStatus(409)->assertJson(['code' => 'ACCOUNT_EXISTS_LINK_REQUIRED']);

    expect($existing->fresh()->google_sub)->toBeNull();
});

it('hard-blocks admin accounts from google login and google linking', function (): void {
    $admin = User::factory()->admin()->create([
        'email' => 'admin@example.com',
        'email_verified_at' => now(),
    ]);
    $admin->forceFill(['google_sub' => 'admin-sub'])->save();

    $key = makeRsaJwk('kid-1');
    Http::fake(['https://www.googleapis.com/oauth2/v3/certs' => Http::response(['keys' => [$key['jwk']]], 200)]);

    // Admin login blocked
    $nonce1 = $this->postJson('/api/v1/app/auth/google/nonce')->json('nonce');
    $token1 = signGoogleIdToken($key['privateKey'], 'kid-1', $nonce1, [
        'sub' => 'admin-sub',
        'email' => 'admin@example.com',
    ]);
    $this->postJson('/api/v1/app/auth/google', [
        'id_token' => $token1,
        'nonce' => $nonce1,
    ])->assertStatus(403)->assertJson(['code' => 'ADMIN_GOOGLE_BLOCKED']);

    // Admin link blocked
    $adminToken = $admin->createToken('admin-dev', ['app:access'])->plainTextToken;
    $nonce2 = $this->postJson('/api/v1/app/auth/google/nonce', ['purpose' => 'google_link'])->json('nonce');
    $token2 = signGoogleIdToken($key['privateKey'], 'kid-1', $nonce2, [
        'sub' => 'other-sub',
        'email' => 'admin@example.com',
    ]);
    $this->withToken($adminToken)->postJson('/api/v1/app/auth/google/link', [
        'id_token' => $token2,
        'nonce' => $nonce2,
    ])->assertStatus(403)->assertJson(['code' => 'ADMIN_GOOGLE_BLOCKED']);
});

it('blocks inactive users immediately across google login, api tokens, and active web sessions', function (): void {
    $admin = adminUser();
    $user = User::factory()->create([
        'email' => 'inactive@example.com',
        'email_verified_at' => now(),
        'status' => 'active',
    ]);
    $user->forceFill(['google_sub' => 'inactive-sub', 'auth_provider' => 'local_and_google'])->save();

    $apiToken = $user->createToken('phone', ['app:access'])->plainTextToken;

    if (config('session.driver') === 'database') {
        DB::table(config('session.table', 'sessions'))->insert([
            'id' => 'sess-user-123',
            'user_id' => $user->id,
            'ip_address' => '127.0.0.1',
            'user_agent' => 'Test',
            'payload' => base64_encode('test'),
            'last_activity' => time(),
        ]);
    }

    // Admin deactivates user
    $this->actingAs($admin)
        ->patch(route('admin.users.toggle-status', $user))
        ->assertRedirect();

    expect($user->fresh()->status)->toBe('inactive')
        ->and($user->tokens()->count())->toBe(0);

    if (config('session.driver') === 'database') {
        expect(DB::table(config('session.table', 'sessions'))->where('user_id', $user->id)->count())->toBe(0);
    }

    // Google login blocked
    $key = makeRsaJwk('kid-1');
    Http::fake(['https://www.googleapis.com/oauth2/v3/certs' => Http::response(['keys' => [$key['jwk']]], 200)]);
    $nonce = $this->postJson('/api/v1/app/auth/google/nonce')->json('nonce');
    $token = signGoogleIdToken($key['privateKey'], 'kid-1', $nonce, [
        'sub' => 'inactive-sub',
        'email' => 'inactive@example.com',
    ]);
    $this->postJson('/api/v1/app/auth/google', [
        'id_token' => $token,
        'nonce' => $nonce,
    ])->assertStatus(403)->assertJson(['code' => 'ACCOUNT_INACTIVE']);

    // Already-logged-in web session middleware kicks out inactive user
    $this->actingAs($user->fresh())
        ->get(route('account.show'))
        ->assertRedirect(route('login'));

    // Already-issued API token cannot access protected endpoints
    $this->withToken($apiToken)
        ->getJson('/api/v1/app/progress')
        ->assertStatus(401);
});

it('handles linking, unlink protection without password, setting password, and rejecting null-password local login', function (): void {
    $key = makeRsaJwk('kid-1');
    Http::fake(['https://www.googleapis.com/oauth2/v3/certs' => Http::response(['keys' => [$key['jwk']]], 200)]);

    // Create Google-only user (password = null)
    $nonce1 = $this->postJson('/api/v1/app/auth/google/nonce')->json('nonce');
    $token1 = signGoogleIdToken($key['privateKey'], 'kid-1', $nonce1, [
        'sub' => 'google-only-sub',
        'email' => 'gonly@example.com',
    ]);
    $authResp = $this->postJson('/api/v1/app/auth/google', [
        'id_token' => $token1,
        'nonce' => $nonce1,
        'parent_confirmation' => true,
    ])->assertOk();

    $bearer = $authResp->json('token');
    $user = User::where('email', 'gonly@example.com')->firstOrFail();

    // Local login safely rejects NULL password without PHP warning/TypeError
    $this->postJson('/api/v1/app/auth/login', [
        'email' => 'gonly@example.com',
        'password' => 'anything123',
    ])->assertStatus(401);

    $this->post('/login', [
        'email' => 'gonly@example.com',
        'password' => 'anything123',
    ])->assertSessionHasErrors('email');

    // Unlink blocked without password
    $this->withToken($bearer)
        ->postJson('/api/v1/app/auth/google/unlink')
        ->assertStatus(422)
        ->assertJson(['code' => 'PASSWORD_REQUIRED_BEFORE_UNLINK']);

    // Set password without current_password for Google-only user
    $this->actingAs($user)
        ->put(route('password.update'), [
            'password' => 'StrongPass123!',
            'password_confirmation' => 'StrongPass123!',
        ])
        ->assertRedirect();

    expect($user->fresh()->hasPassword())->toBeTrue()
        ->and($user->fresh()->auth_provider)->toBe('local_and_google');

    // Now unlink succeeds
    $this->withToken($bearer)
        ->postJson('/api/v1/app/auth/google/unlink')
        ->assertOk()
        ->assertJsonPath('user.hasGoogleLinked', false);
});

it('isolates google scripts and CSP away from kids pages and hides google_sub in admin props', function (): void {
    $admin = adminUser();
    $googleUser = User::factory()->create([
        'email' => 'family@example.com',
        'email_verified_at' => now(),
    ]);
    $googleUser->forceFill([
        'google_sub' => 'secret-sub-never-expose',
        'auth_provider' => 'google',
        'created_via' => 'google_web',
        'password' => null,
    ])->save();

    foreach (['/', '/play', '/episodes'] as $kidPath) {
        $resp = $this->get($kidPath)->assertOk();
        $csp = (string) $resp->headers->get('Content-Security-Policy');
        expect($csp)->not->toContain('accounts.google.com');
        expect($resp->getContent())->not->toContain('accounts.google.com/gsi/client');
    }

    // Auth page CSP allows accounts.google.com only when enabled
    $loginResp = $this->get('/login')->assertOk();
    expect((string) $loginResp->headers->get('Content-Security-Policy'))->toContain('https://accounts.google.com');

    // Admin Users props never expose google_sub
    $this->actingAs($admin)
        ->get(route('admin.users.index'))
        ->assertOk()
        ->assertInertia(function (Assert $page): void {
            $page->component('Admin/Users/Index');
            $serialized = json_encode($page->toArray()['props']['users']['data']);
            expect($serialized)->not->toContain('secret-sub-never-expose')
                ->and($serialized)->not->toContain('google_sub');
        });
});

it('enforces payload size limit of 16KB and rate limiting', function (): void {
    $oversized = str_repeat('x', 17000);
    $this->call(
        'POST',
        '/api/v1/app/auth/google',
        [],
        [],
        [],
        ['CONTENT_TYPE' => 'application/json', 'HTTP_ACCEPT' => 'application/json'],
        json_encode(['id_token' => $oversized, 'nonce' => str_repeat('a', 32)]),
    )->assertStatus(413)->assertJson(['code' => 'PAYLOAD_TOO_LARGE']);

    // Rate limit google-auth at 10 req/min per IP hash
    for ($i = 0; $i < 10; $i++) {
        $this->postJson('/api/v1/app/auth/google', [
            'id_token' => 'bad',
            'nonce' => str_repeat('a', 32),
        ]);
    }

    $this->postJson('/api/v1/app/auth/google', [
        'id_token' => 'bad',
        'nonce' => str_repeat('a', 32),
    ])->assertStatus(429);

    expect(AuthAuditLog::count())->toBeGreaterThan(0);
});
