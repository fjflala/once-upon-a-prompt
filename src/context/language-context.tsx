import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import {
  DICTIONARY,
  STORAGE_KEY,
  detectLanguage,
  getStoredLanguage,
  type Language,
  type TranslationKey,
} from "../i18n";

type TLanguageContext = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey) => string;
};

const LanguageContext = createContext<TLanguageContext | null>(null);

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage can only be used within LanguageProvider");
  return context;
}

export function LanguageProvider({ children }: PropsWithChildren) {
  const [language, setLanguageState] = useState<Language>(
    () => getStoredLanguage() ?? detectLanguage(),
  );

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage unavailable (private mode, quota): keep the choice in memory only.
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = DICTIONARY[language].documentTitle;
  }, [language]);

  // Keep several tabs in sync.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      const stored = getStoredLanguage();
      if (stored) setLanguageState(stored);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const t = useCallback((key: TranslationKey) => DICTIONARY[language][key], [language]);
  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
