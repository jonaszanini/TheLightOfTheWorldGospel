<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class CreateAdminCommand extends Command
{
    protected $signature = 'lotw:create-admin
                            {email : The admin email address}
                            {--password-file= : Read the password from this file instead of prompting}';

    protected $description = 'Create or promote an admin user (hidden password prompt or --password-file)';

    public function handle(): int
    {
        $email = strtolower(trim($this->argument('email')));

        try {
            Validator::make(['email' => $email], [
                'email' => ['required', 'email'],
            ])->validate();
        } catch (ValidationException) {
            $this->error('A valid email address is required.');

            return self::FAILURE;
        }

        $passwordFile = $this->option('password-file');
        if (is_string($passwordFile) && $passwordFile !== '') {
            if (! File::isFile($passwordFile)) {
                $this->error('Password file not found: '.$passwordFile);

                return self::FAILURE;
            }

            $password = rtrim(File::get($passwordFile), "\r\n");
        } else {
            $password = $this->secret('Password');
            $confirm = $this->secret('Confirm password');

            if ($password === null || $password === '' || $password !== $confirm) {
                $this->error('Passwords do not match or were empty.');

                return self::FAILURE;
            }
        }

        if (strlen($password) < 8) {
            $this->error('Password must be at least 8 characters.');

            return self::FAILURE;
        }

        $user = User::query()->where('email', $email)->first();

        if ($user === null) {
            $user = User::query()->create([
                'name' => 'Site Admin',
                'email' => $email,
                'password' => Hash::make($password),
                'email_verified_at' => now(),
            ]);
            $user->forceFill(['is_admin' => true])->save();
            $this->info('Created admin user: '.$email);
        } else {
            $user->forceFill([
                'is_admin' => true,
                'password' => Hash::make($password),
            ])->save();
            $this->info('Promoted existing user to admin: '.$email);
        }

        return self::SUCCESS;
    }
}
