<?php

namespace App\Http\Controllers\Api\V1\App;

use App\Http\Controllers\Api\V1\App\Concerns\BuildsAppPayloads;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\AccountDeleteRequest;
use App\Http\Requests\Auth\GoogleAuthRequest;
use App\Http\Requests\Auth\GoogleLinkRequest;
use App\Services\Auth\AccountDeletionService;
use App\Services\Auth\AuthNonceService;
use App\Services\Auth\GoogleAuthException;
use App\Services\Auth\GoogleAuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class GoogleAuthController extends Controller
{
    use BuildsAppPayloads;

    public function nonce(Request $request, GoogleAuthService $googleAuth, AuthNonceService $nonces): JsonResponse
    {
        try {
            $googleAuth->assertEnabled();
        } catch (GoogleAuthException $e) {
            return response()->json([
                'code' => $e->reasonCode,
                'message' => $e->getMessage(),
            ], $e->statusCode);
        }

        $validated = $request->validate([
            'purpose' => ['nullable', 'string', 'in:google_auth,google_link'],
        ]);

        $purpose = $validated['purpose'] ?? 'google_auth';

        return response()->json($nonces->issue($purpose, $request->ip()));
    }

    public function authenticate(GoogleAuthRequest $request, GoogleAuthService $googleAuth): JsonResponse
    {
        $validated = $request->validated();

        try {
            $result = $googleAuth->authenticate(
                $validated['id_token'] ?? null,
                $validated['nonce'] ?? null,
                (bool) ($validated['parent_confirmation'] ?? false),
                'google_android',
                $request->ip(),
                $validated['pending_confirmation_token'] ?? null,
            );
        } catch (GoogleAuthException $e) {
            return response()->json([
                'code' => $e->reasonCode,
                'message' => $e->getMessage(),
            ], $e->statusCode);
        }

        if ($result['status'] === 'parent_confirmation_required') {
            return response()->json([
                'code' => $result['code'],
                'message' => $result['message'],
                'pending_confirmation_token' => $result['pending_confirmation_token'],
                'email_hint' => $result['email_hint'],
            ], 428);
        }

        $deviceName = isset($validated['device_name']) && trim($validated['device_name']) !== ''
            ? trim($validated['device_name'])
            : 'lotw-android-google';

        $user = $result['user'];
        $token = $user->createToken($deviceName, ['app:access'])->plainTextToken;

        return response()->json([
            'token' => $token,
            'is_new_user' => $result['is_new_user'],
            'user' => $this->userPayload($user),
            'entitlements' => $this->entitlementsPayload($user),
        ]);
    }

    public function link(GoogleLinkRequest $request, GoogleAuthService $googleAuth): JsonResponse
    {
        $validated = $request->validated();

        try {
            $user = $googleAuth->linkToUser(
                $request->user(),
                $validated['id_token'],
                $validated['nonce'],
                $request->ip(),
            );
        } catch (GoogleAuthException $e) {
            return response()->json([
                'code' => $e->reasonCode,
                'message' => $e->getMessage(),
            ], $e->statusCode);
        }

        return response()->json([
            'ok' => true,
            'user' => $this->userPayload($user),
            'message' => 'Your Google account has been linked.',
        ]);
    }

    public function unlink(Request $request, GoogleAuthService $googleAuth): JsonResponse
    {
        try {
            $user = $googleAuth->unlinkFromUser($request->user(), $request->ip());
        } catch (GoogleAuthException $e) {
            return response()->json([
                'code' => $e->reasonCode,
                'message' => $e->getMessage(),
            ], $e->statusCode);
        }

        return response()->json([
            'ok' => true,
            'user' => $this->userPayload($user),
            'message' => 'Google sign-in has been unlinked from your account.',
        ]);
    }

    public function deleteAccount(AccountDeleteRequest $request, AccountDeletionService $deletionService): JsonResponse
    {
        $user = $request->user();

        if ($user->hasPassword()) {
            $password = (string) $request->validated('password');
            if (! Hash::check($password, $user->password)) {
                return response()->json([
                    'message' => 'The provided password is incorrect.',
                    'errors' => ['password' => ['The provided password is incorrect.']],
                ], 422);
            }
        }

        $deletionService->deletePermanently($user, $request->ip());

        return response()->json([
            'ok' => true,
            'message' => 'Your account has been permanently deleted.',
        ]);
    }
}
