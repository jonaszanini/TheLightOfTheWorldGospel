import enCommon from '@lang/en/common.json';
import enPlay from '@lang/en/play.json';
import {
  createTranslator,
  DEFAULT_LOCALE,
  normalizeLocale,
} from '@shared/i18n.js';

const FALLBACK_MESSAGES = {
  common: enCommon,
  play: enPlay,
};

const fallbackTranslator = createTranslator(FALLBACK_MESSAGES, FALLBACK_MESSAGES);

/**
 * Inertia-free i18n resolver shared by both the Laravel/Inertia website
 * and the standalone Capacitor Android app (zero `@inertiajs/react` imports).
 */
export function resolvePlayLearnI18n(localeProp, tProp) {
  const locale = normalizeLocale(localeProp || DEFAULT_LOCALE);
  const t = typeof tProp === 'function' ? tProp : fallbackTranslator;
  return { locale, t };
}

/**
 * Map app locale code to BCP 47 Web Speech API tag.
 */
export function getSpeechLocale(locale) {
  const normalized = normalizeLocale(locale);
  if (normalized === 'pt-BR') {
    return 'pt-BR';
  }
  if (normalized === 'es') {
    return 'es-419';
  }
  return 'en-US';
}

/**
 * Select the closest installed Web Speech voice for the active locale,
 * returning null safely when no matching voice is available on the device.
 */
export function pickSpeechVoice(locale) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  let voices = [];
  try {
    voices = window.speechSynthesis.getVoices() || [];
  } catch {
    return null;
  }
  if (!Array.isArray(voices) || voices.length === 0) {
    return null;
  }

  const normalized = normalizeLocale(locale);
  const lowered = voices.map((voice) => ({
    voice,
    lang: String(voice?.lang || '').toLowerCase().replace(/_/g, '-'),
  }));

  const findMatch = (candidates) => {
    for (let i = 0; i < candidates.length; i += 1) {
      const target = candidates[i];
      const exact = lowered.find((entry) => entry.lang === target);
      if (exact) {
        return exact.voice;
      }
      const prefix = lowered.find((entry) => entry.lang.startsWith(target));
      if (prefix) {
        return prefix.voice;
      }
    }
    return null;
  };

  if (normalized === 'pt-BR') {
    return findMatch(['pt-br', 'pt']);
  }
  if (normalized === 'es') {
    return findMatch(['es-419', 'es-mx', 'es-us', 'es-co', 'es-ar', 'es-es', 'es']);
  }
  return findMatch(['en-us', 'en-ca', 'en-gb', 'en']);
}
