/**
 * Zero-dependency shared i18n helper for Web (Inertia/React),
 * standalone Adventure games, and Capacitor Android (app-dist/).
 *
 * Strictly offline, zero external APIs, zero tracking cookies.
 */

export const SUPPORTED_LOCALE_CODES = Object.freeze(['en', 'pt-BR', 'es']);

export const DEFAULT_LOCALE = 'en';

export const LOCALE_STORAGE_KEY = 'lotw_locale';

export const SUPPORTED_LOCALES = Object.freeze([
  Object.freeze({ code: 'en', short: 'EN', native: 'English' }),
  Object.freeze({ code: 'pt-BR', short: 'PT', native: 'Português (Brasil)' }),
  Object.freeze({ code: 'es', short: 'ES', native: 'Español' }),
]);

/**
 * Normalize any locale tag to a strictly allowlisted code, defaulting to 'en'.
 */
export function normalizeLocale(value) {
  if (typeof value !== 'string') {
    return DEFAULT_LOCALE;
  }
  const clean = value.trim().replace(/_/g, '-').toLowerCase();
  if (!clean) {
    return DEFAULT_LOCALE;
  }
  if (clean === 'pt' || clean === 'pt-br' || clean.startsWith('pt-')) {
    return 'pt-BR';
  }
  if (clean === 'es' || clean.startsWith('es-')) {
    return 'es';
  }
  if (clean === 'en' || clean.startsWith('en-')) {
    return 'en';
  }
  return DEFAULT_LOCALE;
}

/**
 * Read persisted locale preference from localStorage (Capacitor Android).
 * Always falls back safely to 'en'.
 */
export function readStoredLocale() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return DEFAULT_LOCALE;
    }
    return normalizeLocale(window.localStorage.getItem(LOCALE_STORAGE_KEY));
  } catch {
    return DEFAULT_LOCALE;
  }
}

/**
 * Persist locale preference in localStorage (Capacitor Android).
 */
export function writeStoredLocale(locale) {
  const normalized = normalizeLocale(locale);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, normalized);
    }
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
  return normalized;
}

/**
 * Keep <html lang="..."> synchronized with the active locale.
 */
export function syncDocumentLang(locale) {
  const normalized = normalizeLocale(locale);
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.lang = normalized;
  }
  return normalized;
}

/**
 * Resolve a dot-notation key against a nested dictionary object.
 */
export function getNestedValue(obj, path) {
  if (!obj || typeof obj !== 'object' || typeof path !== 'string') {
    return undefined;
  }
  const parts = path.split('.');
  let current = obj;
  for (let i = 0; i < parts.length; i += 1) {
    if (current === null || current === undefined || typeof current !== 'object') {
      return undefined;
    }
    current = current[parts[i]];
  }
  return current;
}

/**
 * Replace `{placeholder}` tokens with stringified params.
 */
export function interpolate(template, params) {
  if (typeof template !== 'string') {
    return '';
  }
  if (!params || typeof params !== 'object') {
    return template;
  }
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, token) => {
    if (Object.prototype.hasOwnProperty.call(params, token)) {
      return String(params[token]);
    }
    return match;
  });
}

/**
 * Create a lightweight `t(key, params)` translator with fallback to English messages.
 */
export function createTranslator(activeMessages = {}, fallbackMessages = {}) {
  return function t(key, params) {
    let resolved = getNestedValue(activeMessages, key);
    if (typeof resolved !== 'string' || resolved === '') {
      resolved = getNestedValue(fallbackMessages, key);
    }
    if (typeof resolved !== 'string') {
      return key;
    }
    return interpolate(resolved, params);
  };
}

/**
 * Map an app locale code to a BCP 47 Web Speech API language tag.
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
