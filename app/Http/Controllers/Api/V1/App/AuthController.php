<?php

namespace App\Http\Controllers\Api\V1\App;

use App\Http\Controllers\Api\V1\App\Concerns\BuildsAppPayloads;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\PersonalAccessToken;

class AuthController extends Controller
{
    use BuildsAppPayloads;

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
            'device_name' => ['nullable', 'string', 'max:120'],
        ]);

        $email = trim($validated['email']);

        $user = User::query()
            ->where('email', $email)
            ->orWhere('email', mb_strtolower($email))
            ->first();

        if ($user === null || $user->isIngestService() || ! $user->hasPassword() || ! Hash::check($validated['password'], $user->password)) {
            return response()->json([
                'message' => 'Invalid email or password.',
            ], 401);
        }

        if (! $user->isActive()) {
            return response()->json([
                'message' => 'This account has been deactivated.',
            ], 403);
        }

        $user->forceFill(['last_login_at' => now()])->save();

        $deviceName = isset($validated['device_name']) && trim($validated['device_name']) !== ''
            ? trim($validated['device_name'])
            : 'lotw-family-app';

        $token = $user->createToken($deviceName, ['app:access'])->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => $this->userPayload($user),
            'entitlements' => $this->entitlementsPayload($user),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $token = $request->user()?->currentAccessToken();

        if ($token instanceof PersonalAccessToken) {
            $token->delete();
        }

        return response()->json([
            'ok' => true,
        ]);
    }
}
