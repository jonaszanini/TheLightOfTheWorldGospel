<?php

use App\Http\Controllers\Billing\BillingPortalController;
use App\Http\Controllers\Billing\CheckoutController;
use App\Http\Controllers\Billing\JoinController;
use App\Http\Controllers\Billing\JoinWaitlistController;
use Illuminate\Support\Facades\Route;

Route::middleware(['private.noindex'])->group(function () {
    Route::get('join', [JoinController::class, 'show'])
        ->name('join.show');

    Route::get('join/coming-soon', [JoinController::class, 'unavailable'])
        ->name('join.unavailable');

    Route::post('join/waitlist', [JoinWaitlistController::class, 'store'])
        ->middleware(['adult.gate', 'throttle:register'])
        ->name('join.waitlist');
});

Route::middleware(['auth', 'verified', 'adult.gate', 'private.noindex'])->group(function () {
    Route::post('join/checkout', [CheckoutController::class, 'store'])
        ->middleware('throttle:billing')
        ->name('join.checkout');

    Route::get('account/billing-portal', BillingPortalController::class)
        ->middleware('throttle:billing')
        ->name('billing.portal');
});
