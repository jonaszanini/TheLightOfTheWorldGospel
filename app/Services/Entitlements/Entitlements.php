<?php

namespace App\Services\Entitlements;

use App\Models\Printable;
use App\Models\Story;
use App\Models\User;
use App\Services\Billing\StripeBillingConfig;

class Entitlements
{
    public function __construct(private readonly ?User $user) {}

    public static function for(?User $user): self
    {
        return new self($user);
    }

    public function hasActiveMembership(): bool
    {
        if ($this->user === null || ! $this->user->isActive()) {
            return false;
        }

        if ($this->user->isAdmin() || ($this->user->plan ?? 'free') === 'family') {
            return true;
        }

        return $this->user->subscribed('default');
    }

    public function canAccessPrintable(Printable $printable): bool
    {
        if ($printable->access === 'free') {
            return true;
        }

        if ($this->hasActiveMembership() && in_array($printable->access, ['member', 'paid'], true)) {
            return true;
        }

        return false;
    }

    public function isVerifiedAdult(): bool
    {
        if ($this->user === null) {
            return false;
        }

        return $this->user->email_verified_at !== null
            && $this->user->adult_confirmed_at !== null;
    }

    public function canDownloadPrintable(Printable $printable): bool
    {
        if (! $this->isVerifiedAdult()) {
            return false;
        }

        if ($this->user?->isAdmin()) {
            return true;
        }

        if ($printable->access === 'free') {
            return true;
        }

        if ($printable->access === 'paid' && ! $this->canAccessPrintable($printable)) {
            return false;
        }

        return $this->canAccessPrintable($printable);
    }

    public function canStreamBedtimeAudio(): bool
    {
        return $this->hasActiveMembership() && $this->isVerifiedAdult();
    }

    public function canPurchasePaidPrintable(Printable $printable): bool
    {
        return $printable->access === 'paid' && ! $this->hasActiveMembership();
    }

    public function hasYearlyPerks(): bool
    {
        if ($this->user === null || ! $this->hasActiveMembership()) {
            return false;
        }

        if ($this->user->isAdmin()) {
            return true;
        }

        $subscription = $this->user->subscription('default');

        if ($subscription === null) {
            return false;
        }

        $yearlyIds = array_filter([
            StripeBillingConfig::priceId('yearly', 'cad'),
            StripeBillingConfig::priceId('yearly', 'usd'),
        ]);

        return in_array($subscription->stripe_price, $yearlyIds, true);
    }

    public function yearlyBonusLabel(): string
    {
        return 'Mega Deck of NIrV Flashcards';
    }

    public function classroomLicenseLabel(): string
    {
        return 'Single-Classroom Print License';
    }

    public function canPlayGame(?Story $story, string $game): bool
    {
        if ($this->hasActiveMembership()) {
            return true;
        }

        $demoStory = (string) config('membership.demo.story_slug');
        $demoGame = (string) config('membership.demo.game');

        if ($demoStory === '' || $story === null) {
            return false;
        }

        return $story->slug === $demoStory && $game === $demoGame;
    }

    public function canAccessPlayLearnModule(string $moduleKey): bool
    {
        if (! config('play_learn.gates_enabled', false)) {
            return true;
        }

        $gate = config("play_learn.module_gates.{$moduleKey}", 'free');
        if ($gate === 'free') {
            return true;
        }

        return $this->hasActiveMembership();
    }
}
