<?php

namespace App\Services\Billing;

class StripeBillingConfig
{
    public static function isLiveSecretForbidden(): bool
    {
        $secret = (string) config('cashier.secret', '');

        return $secret !== '' && str_starts_with($secret, 'sk_live_');
    }

    public static function checkoutIsConfigured(): bool
    {
        $key = (string) config('cashier.key', '');
        $secret = (string) config('cashier.secret', '');

        if ($key === '' || $secret === '') {
            return false;
        }

        foreach (['monthly', 'yearly'] as $interval) {
            foreach (['cad', 'usd'] as $currency) {
                if (blank(self::priceId($interval, $currency))) {
                    return false;
                }
            }
        }

        return true;
    }

    public static function priceId(string $interval, string $currency): ?string
    {
        $currency = strtolower($currency);
        $interval = strtolower($interval);

        $id = config("billing.prices.{$interval}.{$currency}");

        return is_string($id) && $id !== '' ? $id : null;
    }

    public static function currencyForCountry(?string $country): string
    {
        $country = strtoupper((string) $country);

        return config("billing.default_currency_for_country.{$country}", 'usd');
    }
}
