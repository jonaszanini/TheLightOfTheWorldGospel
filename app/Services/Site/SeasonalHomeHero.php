<?php

namespace App\Services\Site;

use Carbon\CarbonInterface;
use Illuminate\Support\Carbon;
use InvalidArgumentException;

class SeasonalHomeHero
{
    private const TIMEZONE = 'America/Toronto';

    /**
     * @return array<string, mixed>
     */
    public function resolve(?CarbonInterface $at = null): array
    {
        $key = $this->selectKey($at);
        $definition = $this->definition($key);
        $base = '/images/hero/'.$key;

        return [
            'key' => $key,
            'alt' => $definition['alt'],
            'width' => 1600,
            'height' => 1200,
            'sizes' => '(max-width: 639px) 100vw, (min-width: 1024px) 480px, 42vw',
            'sources' => [
                'webp' => [
                    ['url' => $base.'/hero-800x600.webp', 'width' => 800],
                    ['url' => $base.'/hero-1200x900.webp', 'width' => 1200],
                    ['url' => $base.'/hero-1600x1200.webp', 'width' => 1600],
                ],
                'webpSquare' => [
                    ['url' => $base.'/hero-600x600.webp', 'width' => 600],
                    ['url' => $base.'/hero-1200x1200.webp', 'width' => 1200],
                ],
            ],
            'fallback' => $base.'/hero-1600x1200.jpg',
            'ogImagePath' => $base.'/hero-1600x1200.jpg',
        ];
    }

    public function selectKey(?CarbonInterface $at = null): string
    {
        $override = $this->localOverride();
        if ($override !== null) {
            return $override;
        }

        $at = $this->moment($at);

        if ($at->month === 12 && $at->day >= 1 && $at->day <= 25) {
            return 'christmas';
        }

        return 'storytime';
    }

    public function ogImageUrl(?CarbonInterface $at = null): string
    {
        $hero = $this->resolve($at);

        return rtrim((string) config('site.canonical_url'), '/').$hero['ogImagePath'];
    }

    private function localOverride(): ?string
    {
        if (! app()->environment('local')) {
            return null;
        }

        $override = config('site.seasonal_hero_override');

        if (! is_string($override) || $override === '') {
            return null;
        }

        return in_array($override, ['christmas', 'storytime'], true) ? $override : null;
    }

    private function moment(?CarbonInterface $at): CarbonInterface
    {
        if ($at === null) {
            return Carbon::now(self::TIMEZONE);
        }

        return $at->timezone(self::TIMEZONE);
    }

    /**
     * @return array{alt: string}
     */
    private function definition(string $key): array
    {
        $heroes = config('site.seasonal_heroes', []);

        if (! is_array($heroes[$key] ?? null)) {
            throw new InvalidArgumentException("Unknown seasonal hero: {$key}");
        }

        /** @var array{alt: string} */
        return $heroes[$key];
    }
}
