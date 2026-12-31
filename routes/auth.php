<?php

use App\Http\Controllers\AccountController;
use App\Http\Controllers\AccountDeletionController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\ConfirmablePasswordController;
use App\Http\Controllers\Auth\EmailVerificationNotificationController;
use App\Http\Controllers\Auth\EmailVerificationPromptController;
use App\Http\Controllers\Auth\GoogleAuthController;
use App\Http\Controllers\Auth\NewPasswordController;
use App\Http\Controllers\Auth\PasswordController;
use App\Http\Controllers\Auth\PasswordResetLinkController;
use App\Http\Controllers\Auth\RegisteredUserController;
use App\Http\Controllers\Auth\VerifyEmailController;
use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;

Route::middleware(['guest', 'private.noindex'])->group(function () {
    Route::get('register', [RegisteredUserController::class, 'create'])
        ->middleware(['adult.gate', 'throttle:register'])
        ->name('register');

    Route::post('register', [RegisteredUserController::class, 'store'])
        ->middleware(['adult.gate', 'throttle:register']);

    Route::get('login', [AuthenticatedSessionController::class, 'create'])
        ->middleware('throttle:login')
        ->name('login');

    Route::post('login', [AuthenticatedSessionController::class, 'store'])
        ->middleware('throttle:login');

    Route::get('forgot-password', [PasswordResetLinkController::class, 'create'])
        ->middleware('throttle:password-reset')
        ->name('password.request');

    Route::post('forgot-password', [PasswordResetLinkController::class, 'store'])
        ->middleware('throttle:password-reset')
        ->name('password.email');

    Route::get('reset-password/{token}', [NewPasswordController::class, 'create'])
        ->middleware('throttle:password-reset')
        ->name('password.reset');

    Route::post('reset-password', [NewPasswordController::class, 'store'])
        ->middleware('throttle:password-reset')
        ->name('password.store');

    Route::post('auth/google/nonce', [GoogleAuthController::class, 'nonce'])
        ->middleware(['payload.max', 'throttle:google-nonce'])
        ->name('auth.google.nonce');

    Route::post('auth/google', [GoogleAuthController::class, 'authenticate'])
        ->middleware(['payload.max', 'throttle:google-auth'])
        ->name('auth.google');
});

Route::middleware(['auth', 'private.noindex'])->group(function () {
    Route::get('verify-email', EmailVerificationPromptController::class)
        ->name('verification.notice');

    Route::get('verify-email/{id}/{hash}', VerifyEmailController::class)
        ->middleware(['signed', 'throttle:6,1'])
        ->name('verification.verify');

    Route::post('email/verification-notification', [EmailVerificationNotificationController::class, 'store'])
        ->middleware('throttle:6,1')
        ->name('verification.send');

    Route::get('confirm-password', [ConfirmablePasswordController::class, 'show'])
        ->name('password.confirm');

    Route::post('confirm-password', [ConfirmablePasswordController::class, 'store']);

    Route::put('password', [PasswordController::class, 'update'])->name('password.update');

    Route::post('logout', [AuthenticatedSessionController::class, 'destroy'])
        ->name('logout');

    Route::get('account', [AccountController::class, 'show'])
        ->middleware('verified')
        ->name('account.show');

    Route::get('profile', [ProfileController::class, 'edit'])
        ->middleware('verified')
        ->name('profile.edit');

    Route::patch('profile', [ProfileController::class, 'update'])
        ->middleware('verified')
        ->name('profile.update');

    Route::delete('profile', [ProfileController::class, 'destroy'])
        ->middleware('verified')
        ->name('profile.destroy');

    Route::post('account/google/nonce', [GoogleAuthController::class, 'nonce'])
        ->middleware(['payload.max', 'throttle:google-nonce'])
        ->name('account.google.nonce');

    Route::post('account/google/link', [GoogleAuthController::class, 'link'])
        ->middleware(['payload.max', 'throttle:google-auth'])
        ->name('account.google.link');

    Route::post('account/google/unlink', [GoogleAuthController::class, 'unlink'])
        ->middleware(['payload.max', 'throttle:google-auth'])
        ->name('account.google.unlink');

    Route::post('account/delete', [AccountDeletionController::class, 'destroy'])
        ->middleware(['payload.max', 'throttle:password-reset'])
        ->name('account.delete.destroy');
});
