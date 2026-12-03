<?php

namespace App\Services\Billing;

class StripeBillingConfig
{
    public static function isLiveSecretForbidden(): bool
    {
        $secret = (string) config('cashier.secret', '');

        return $secret !== '' && str_starts_with($secret, 'sk_live_');
    }

    public static function subscriptionsAreLive(): bool
    {
        return (bool) config('membership.subscriptions_live', false);
    }

    public static function checkoutIsConfigured(): bool
    {
        $key = (string) config('cashier.key', '');
        $secret = (string) config('cashier.secret', '');

        if ($key === '' || $secret === '') {
            return false;
        }

        foreach (['monthly', 'yearly'] as $interval) {
            if (blank(self::priceId($interval, 'cad'))) {
                return false;
            }
        }

        return true;
    }

    public static function checkoutIsEnabled(): bool
    {
        return self::subscriptionsAreLive() && self::checkoutIsConfigured();
    }

    public static function priceId(string $interval, string $currency): ?string
    {
        $currency = strtolower($currency);
        $interval = strtolower($interval);

        $id = config("billing.prices.{$interval}.{$currency}");

        return is_string($id) && $id !== '' ? $id : null;
    }

    public static function resolvePriceId(string $interval, string $currency): ?string
    {
        $currency = strtolower($currency);

        $id = self::priceId($interval, $currency);

        if ($id !== null) {
            return $id;
        }

        if ($currency === 'usd') {
            return self::priceId($interval, 'cad');
        }

        return null;
    }

    public static function availableCheckoutCurrencies(): array
    {
        $currencies = [];

        foreach (['monthly', 'yearly'] as $interval) {
            if (self::priceId($interval, 'cad') !== null) {
                $currencies['cad'] = true;
            }
            if (self::priceId($interval, 'usd') !== null) {
                $currencies['usd'] = true;
            }
        }

        return array_keys($currencies);
    }

    public static function currencyForCountry(?string $country): string
    {
        $country = strtoupper((string) $country);
        $available = self::availableCheckoutCurrencies();

        if ($country === 'CA' && in_array('cad', $available, true)) {
            return 'cad';
        }

        if (in_array('usd', $available, true)) {
            return 'usd';
        }

        return 'cad';
    }
}
