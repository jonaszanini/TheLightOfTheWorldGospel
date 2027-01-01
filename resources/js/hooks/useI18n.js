import enCommon from '@lang/en/common.json';
import { router, usePage } from '@inertiajs/react';
import {
  createTranslator,
  DEFAULT_LOCALE,
  normalizeLocale,
  SUPPORTED_LOCALES,
  syncDocumentLang,
} from '@shared/i18n.js';
import { useCallback, useMemo } from 'react';

const FALLBACK_MESSAGES = { common: enCommon };

export function useI18n() {
  const { props } = usePage();
  const locale = normalizeLocale(props?.locale ?? DEFAULT_LOCALE);
  const supportedLocales = Array.isArray(props?.supportedLocales)
    ? props.supportedLocales
    : SUPPORTED_LOCALES;
  const messages = props?.i18n ?? FALLBACK_MESSAGES;

  const t = useMemo(() => createTranslator(messages, FALLBACK_MESSAGES), [messages]);

  const switchLocale = useCallback((nextLocale, options = {}) => {
    const normalized = normalizeLocale(nextLocale);
    syncDocumentLang(normalized);
    router.post(
      route('locale.update'),
      { locale: normalized },
      {
        preserveScroll: true,
        preserveState: false,
        ...options,
      },
    );
  }, []);

  return {
    locale,
    supportedLocales,
    messages,
    t,
    switchLocale,
  };
}
