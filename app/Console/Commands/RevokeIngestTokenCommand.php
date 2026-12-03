<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Laravel\Sanctum\PersonalAccessToken;

class RevokeIngestTokenCommand extends Command
{
    protected $signature = 'lotw:ingest-revoke-token
                            {tokenId : The personal_access_tokens.id value to revoke}
                            {--service= : Revoke every token for this ingest service user instead}';

    protected $description = 'Revoke an ingest API token';

    public function handle(): int
    {
        $service = $this->option('service');
        if (is_string($service) && $service !== '') {
            $domain = config('ingest.service_user_email_domain', 'ingest.internal.lotw');
            $email = str($service)->slug().'@'.$domain;

            $deleted = PersonalAccessToken::query()
                ->whereHasMorph('tokenable', [User::class], function ($query) use ($email): void {
                    $query->where('email', $email)->where('is_ingest_service', true);
                })
                ->delete();

            $this->info('Revoked '.$deleted.' token(s) for '.$email);

            return self::SUCCESS;
        }

        $tokenId = (int) $this->argument('tokenId');
        $deleted = PersonalAccessToken::query()->whereKey($tokenId)->delete();

        if ($deleted === 0) {
            $this->error('Token not found: '.$tokenId);

            return self::FAILURE;
        }

        $this->info('Revoked token id '.$tokenId);

        return self::SUCCESS;
    }
}
