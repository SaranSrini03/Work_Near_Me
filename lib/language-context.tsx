"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import en from "@/locales/en.json";
import ta from "@/locales/ta.json";
import hi from "@/locales/hi.json";
import kn from "@/locales/kn.json";
import te from "@/locales/te.json";
import ml from "@/locales/ml.json";
import ko from "@/locales/ko.json";

export type AppLanguage = "en" | "ta" | "hi" | "kn" | "te" | "ml" | "ko";

const translations: Record<AppLanguage, Record<string, string>> = {
  en: en as Record<string, string>,
  ta: ta as Record<string, string>,
  hi: hi as Record<string, string>,
  kn: kn as Record<string, string>,
  te: te as Record<string, string>,
  ml: ml as Record<string, string>,
  ko: ko as Record<string, string>,
};

const STORAGE_KEY = "build2gether-lang";
const VALID_LANGS: AppLanguage[] = ["en", "ta", "hi", "kn", "te", "ml", "ko"];

function getStoredLang(): AppLanguage {
  if (typeof window === "undefined") return "en";
  const stored = localStorage.getItem(STORAGE_KEY);
  if (VALID_LANGS.includes(stored as AppLanguage)) return stored as AppLanguage;
  return "en";
}

interface LanguageContextValue {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>("en");

  useEffect(() => {
    setLanguageState(getStoredLang());
  }, []);

  const setLanguage = useCallback((lang: AppLanguage) => {
    setLanguageState(lang);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, lang);
    }
  }, []);

  const t = useCallback(
    (key: string) => {
      const dict = translations[language] ?? translations.en;
      return dict[key] ?? key;
    },
    [language]
  );

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      language: "en" as AppLanguage,
      setLanguage: () => {},
      t: (key: string) => key,
    };
  }
  return ctx;
}
