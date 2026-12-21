<?php

namespace App\Services\Ingest;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class IngestServiceUser
{
    public function ensure(string $serviceName): User
    {
        $slug = Str::slug($serviceName);
        $domain = config('ingest.service_user_email_domain', 'ingest.internal.lotw');
        $email = $slug.'@'.$domain;

        $user = User::query()->where('email', $email)->first();

        if ($user !== null) {
            if (! $user->isIngestService()) {
                $user->forceFill(['is_ingest_service' => true])->save();
            }

            return $user;
        }

        $newUser = new User;
        $newUser->forceFill([
            'name' => 'Ingest: '.$serviceName,
            'email' => $email,
            'password' => Hash::make(Str::random(64)),
            'email_verified_at' => now(),
            'is_admin' => false,
            'is_ingest_service' => true,
        ])->save();

        return $newUser;
    }
}
