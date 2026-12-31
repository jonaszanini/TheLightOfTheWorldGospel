<?php

namespace App\Models;

use App\Services\Entitlements\Entitlements;
use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Cashier\Billable;
use Laravel\Sanctum\HasApiTokens;

#[Fillable(['name', 'email', 'password', 'adult_confirmed_at', 'country', 'locale'])]
#[Hidden(['password', 'remember_token', 'google_sub'])]
class User extends Authenticatable implements MustVerifyEmail
{
    /** @use HasFactory<UserFactory> */
    use Billable, HasApiTokens, HasFactory, Notifiable, SoftDeletes;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'adult_confirmed_at' => 'datetime',
            'google_linked_at' => 'datetime',
            'last_login_at' => 'datetime',
            'password' => 'hashed',
            'is_admin' => 'boolean',
            'is_ingest_service' => 'boolean',
            'family_progress' => 'array',
        ];
    }

    public function isAdmin(): bool
    {
        return (bool) $this->is_admin;
    }

    public function isIngestService(): bool
    {
        return (bool) $this->is_ingest_service;
    }

    public function isActive(): bool
    {
        return ($this->status ?? 'active') === 'active';
    }

    public function hasPassword(): bool
    {
        return is_string($this->password) && $this->password !== '';
    }

    public function hasGoogleLinked(): bool
    {
        return is_string($this->google_sub) && $this->google_sub !== '';
    }

    public function authProvider(): string
    {
        if (is_string($this->auth_provider) && $this->auth_provider !== '') {
            return $this->auth_provider;
        }

        if ($this->hasPassword() && $this->hasGoogleLinked()) {
            return 'local_and_google';
        }

        return $this->hasGoogleLinked() ? 'google' : 'local';
    }

    public function effectivePlan(): string
    {
        if ($this->isAdmin()) {
            return 'admin';
        }

        if (($this->plan ?? 'free') === 'family' || $this->subscribed('default')) {
            return 'family';
        }

        return 'free';
    }

    public function hasActiveMembership(): bool
    {
        return Entitlements::for($this)->hasActiveMembership();
    }
}
