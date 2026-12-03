<?php

namespace App\Console\Commands;

use App\Services\Ingest\IngestServiceUser;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class IssueIngestTokenCommand extends Command
{
    protected $signature = 'lotw:ingest-token
                            {service : Machine user name, for example distribution-coordinator}
                            {--abilities= : Comma-separated ingest abilities to grant}';

    protected $description = 'Issue a Sanctum personal access token for ingest bots (printed once)';

    public function handle(IngestServiceUser $serviceUsers): int
    {
        $serviceName = trim($this->argument('service'));
        $abilitiesRaw = (string) $this->option('abilities');

        if ($abilitiesRaw === '') {
            $this->error('Provide --abilities=ingest:episodes,ingest:printables');

            return self::FAILURE;
        }

        $abilities = array_values(array_filter(array_map('trim', explode(',', $abilitiesRaw))));

        try {
            Validator::make(['abilities' => $abilities], [
                'abilities' => ['required', 'array', 'min:1'],
                'abilities.*' => ['string', 'in:'.implode(',', config('ingest.abilities', []))],
            ])->validate();
        } catch (ValidationException) {
            $this->error('One or more abilities are invalid. Allowed: '.implode(', ', config('ingest.abilities', [])));

            return self::FAILURE;
        }

        $user = $serviceUsers->ensure($serviceName);

        $token = $user->createToken(
            'ingest:'.$serviceName,
            $abilities,
        );

        $this->info('Service user: '.$user->email);
        $this->line('Abilities: '.implode(', ', $abilities));
        $this->warn('Copy this token now. It will not be shown again.');
        $this->line($token->plainTextToken);

        return self::SUCCESS;
    }
}
