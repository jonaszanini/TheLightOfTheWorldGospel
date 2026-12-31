<?php

namespace App\Services\Auth;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Throwable;

class AccountDeletionService
{
    public function __construct(
        public AuthAuditLogger $audit,
    ) {}

    public function deletePermanently(User $user, ?string $ip): void
    {
        $userId = $user->id;

        if ($user->hasStripeId() && config('cashier.secret')) {
            try {
                foreach ($user->subscriptions()->get() as $subscription) {
                    if ($subscription->active()) {
                        $subscription->cancelNow();
                    }
                }
            } catch (Throwable $e) {
                Log::warning('Could not cancel Stripe subscription during account deletion.', [
                    'user_id' => $userId,
                    'error' => $e->getMessage(),
                ]);
            }
        }

        DB::transaction(function () use ($user, $userId, $ip): void {
            $user->tokens()->delete();

            if (config('session.driver') === 'database') {
                DB::table(config('session.table', 'sessions'))
                    ->where('user_id', $userId)
                    ->delete();
            }

            $this->audit->log($userId, 'account_deleted', null, $ip);

            $user->forceDelete();
        });
    }
}
