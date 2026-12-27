import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  TRANSLATIONS,
  TRANSLATION_EXTENSIONS,
  getLanguageOption,
  isLanguageCode,
  type LanguageCode,
  type LanguageOption,
  type TranslationBundle,
  type TranslationExtension,
} from './index';

export { LANGUAGE_OPTIONS, formatTemplate } from './index';
export type {
  LanguageCode,
  LanguageOption,
  TranslationBundle,
  TranslationExtension,
} from './index';

interface LanguageContextValue {
  language: LanguageCode;
  languageMeta: LanguageOption;
  t: TranslationBundle;
  ext: TranslationExtension;
  setLanguage: (code: LanguageCode) => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function readInitialLanguage(): LanguageCode {
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (isLanguageCode(stored)) {
      return stored;
    }
  } catch {
    // Ignore storage access errors in restricted browsing contexts.
  }
  return DEFAULT_LANGUAGE;
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [language, setLanguageState] = useState<LanguageCode>(() =>
    typeof window === 'undefined' ? DEFAULT_LANGUAGE : readInitialLanguage(),
  );

  const setLanguage = useCallback((code: LanguageCode) => {
    if (!isLanguageCode(code)) return;
    setLanguageState(code);
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, code);
    } catch {
      // Keep in-memory state if localStorage is unavailable.
    }
  }, []);

  const languageMeta = useMemo(() => getLanguageOption(language), [language]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = languageMeta.bcp47;
    }
  }, [languageMeta.bcp47]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      languageMeta,
      t: TRANSLATIONS[language],
      ext: TRANSLATION_EXTENSIONS[language],
      setLanguage,
    }),
    [language, languageMeta, setLanguage],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
