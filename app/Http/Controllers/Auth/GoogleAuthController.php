<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\GoogleAuthRequest;
use App\Http\Requests\Auth\GoogleLinkRequest;
use App\Services\Auth\AuthNonceService;
use App\Services\Auth\GoogleAuthException;
use App\Services\Auth\GoogleAuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class GoogleAuthController extends Controller
{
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
                'google_web',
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

        Auth::guard('web')->login($result['user'], true);
        $request->session()->regenerate();

        return response()->json([
            'ok' => true,
            'redirect' => route('account.show', absolute: false),
            'is_new_user' => $result['is_new_user'],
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
            'authProvider' => $user->authProvider(),
            'hasGoogleLinked' => $user->hasGoogleLinked(),
            'hasPassword' => $user->hasPassword(),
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
            'authProvider' => $user->authProvider(),
            'hasGoogleLinked' => $user->hasGoogleLinked(),
            'hasPassword' => $user->hasPassword(),
            'message' => 'Google sign-in has been unlinked from your account.',
        ]);
    }
}
