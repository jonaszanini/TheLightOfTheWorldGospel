<?php

namespace App\Http\Controllers;

use App\Http\Requests\Auth\AccountDeleteRequest;
use App\Services\Auth\AccountDeletionService;
use App\Support\I18n;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AccountDeletionController extends Controller
{
    public function show(): Response
    {
        return Inertia::render('Account/DeleteInstructions');
    }

    /**
     * @throws ValidationException
     */
    public function destroy(AccountDeleteRequest $request, AccountDeletionService $deletionService): RedirectResponse
    {
        $user = $request->user();

        if ($user->hasPassword()) {
            $password = (string) $request->validated('password');
            if (! Hash::check($password, $user->password)) {
                throw ValidationException::withMessages([
                    'password' => trans('auth.password'),
                ]);
            }
        }

        Auth::guard('web')->logout();
        $deletionService->deletePermanently($user, $request->ip());

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/')->with('status', I18n::t('auth.delete_instructions.account_deleted_flash'));
    }
}
