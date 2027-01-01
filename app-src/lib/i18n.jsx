import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import enCommon from '@lang/en/common.json';
import enHome from '@lang/en/home.json';
import enPlay from '@lang/en/play.json';
import enAdventures from '@lang/en/adventures.json';
import enWeb from '@lang/en/web.json';
import enAuth from '@lang/en/auth.json';
import enLegal from '@lang/en/legal.json';
import enApp from '@lang/en/app.json';

import ptCommon from '@lang/pt-BR/common.json';
import ptHome from '@lang/pt-BR/home.json';
import ptPlay from '@lang/pt-BR/play.json';
import ptAdventures from '@lang/pt-BR/adventures.json';
import ptWeb from '@lang/pt-BR/web.json';
import ptAuth from '@lang/pt-BR/auth.json';
import ptLegal from '@lang/pt-BR/legal.json';
import ptApp from '@lang/pt-BR/app.json';

import esCommon from '@lang/es/common.json';
import esHome from '@lang/es/home.json';
import esPlay from '@lang/es/play.json';
import esAdventures from '@lang/es/adventures.json';
import esWeb from '@lang/es/web.json';
import esAuth from '@lang/es/auth.json';
import esLegal from '@lang/es/legal.json';
import esApp from '@lang/es/app.json';

import {
  createTranslator,
  DEFAULT_LOCALE,
  normalizeLocale,
  readStoredLocale,
  SUPPORTED_LOCALES,
  syncDocumentLang,
  writeStoredLocale,
} from '@shared/i18n.js';

const BUNDLES = {
  en: {
    common: enCommon,
    home: enHome,
    play: enPlay,
    adventures: enAdventures,
    web: enWeb,
    auth: enAuth,
    legal: enLegal,
    app: enApp,
  },
  'pt-BR': {
    common: ptCommon,
    home: ptHome,
    play: ptPlay,
    adventures: ptAdventures,
    web: ptWeb,
    auth: ptAuth,
    legal: ptLegal,
    app: ptApp,
  },
  es: {
    common: esCommon,
    home: esHome,
    play: esPlay,
    adventures: esAdventures,
    web: esWeb,
    auth: esAuth,
    legal: esLegal,
    app: esApp,
  },
};

const defaultTranslator = createTranslator(BUNDLES.en, BUNDLES.en);

const AppI18nContext = createContext({
  locale: DEFAULT_LOCALE,
  supportedLocales: SUPPORTED_LOCALES,
  messages: BUNDLES.en,
  t: defaultTranslator,
  switchLocale: () => {},
});

/**
 * Offline-safe i18n provider for Capacitor Android (app-dist/).
 * Persists strictly in localStorage (`lotw_locale`) and NEVER calls POST /locale.
 */
export function AppI18nProvider({ children }) {
  const [locale, setLocaleState] = useState(() => readStoredLocale());

  useEffect(() => {
    syncDocumentLang(locale);
  }, [locale]);

  const switchLocale = useCallback((nextLocale) => {
    const normalized = writeStoredLocale(nextLocale);
    syncDocumentLang(normalized);
    setLocaleState(normalized);
  }, []);

  const value = useMemo(() => {
    const safeLocale = normalizeLocale(locale);
    const messages = BUNDLES[safeLocale] || BUNDLES.en;
    return {
      locale: safeLocale,
      supportedLocales: SUPPORTED_LOCALES,
      messages,
      t: createTranslator(messages, BUNDLES.en),
      switchLocale,
    };
  }, [locale, switchLocale]);

  return <AppI18nContext.Provider value={value}>{children}</AppI18nContext.Provider>;
}

export function useAppI18n() {
  return useContext(AppI18nContext);
}
