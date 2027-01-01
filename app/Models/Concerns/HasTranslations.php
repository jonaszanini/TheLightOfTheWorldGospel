<?php

namespace App\Models\Concerns;

use App\Support\I18n;

trait HasTranslations
{
    /**
     * Resolve a localized attribute from the nullable `translations` JSON column,
     * falling back to the raw English column when missing, blank, or unsupported.
     */
    public function translated(string $attribute, ?string $locale = null): mixed
    {
        $resolvedLocale = I18n::normalize($locale ?? app()->getLocale());

        if ($resolvedLocale !== I18n::DEFAULT_LOCALE) {
            $translations = $this->getAttribute('translations');

            if (is_array($translations)) {
                $localeTranslations = $translations[$resolvedLocale] ?? null;

                if (is_array($localeTranslations) && array_key_exists($attribute, $localeTranslations)) {
                    $value = $localeTranslations[$attribute];

                    $hasValue = match (true) {
                        is_string($value) => trim($value) !== '',
                        is_array($value) => $value !== [],
                        default => filled($value),
                    };

                    if ($hasValue) {
                        return $this->sanitizeNonEnglishTranslation($value, $resolvedLocale);
                    }
                }
            }

            return $this->sanitizeNonEnglishTranslation($this->getAttribute($attribute), $resolvedLocale);
        }

        return $this->getAttribute($attribute);
    }

    private function sanitizeNonEnglishTranslation(mixed $value, string $resolvedLocale): mixed
    {
        if (is_string($value)) {
            return I18n::stripEnglishBibleAttribution($value, $resolvedLocale);
        }

        if (is_array($value)) {
            return array_map(
                fn (mixed $item): mixed => is_string($item)
                    ? I18n::stripEnglishBibleAttribution($item, $resolvedLocale)
                    : $item,
                $value,
            );
        }

        return $value;
    }
}
