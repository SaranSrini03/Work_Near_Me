import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "@/locales/en.json";
import ta from "@/locales/ta.json";
import hi from "@/locales/hi.json";

export type AppLanguage = "en" | "ta" | "hi";

const STORAGE_KEY = "build2gether-lang";

const resources = {
  en: { translation: en as Record<string, string> },
  ta: { translation: ta as Record<string, string> },
  hi: { translation: hi as Record<string, string> },
};

export function getStoredLang(): AppLanguage {
  if (typeof window === "undefined") return "en";
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === "ta" || stored === "hi" || stored === "en") return stored;
  return "en";
}

i18n.use(initReactI18next).init({
  resources,
  lng: "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

export { i18n };

export function setAppLanguage(lang: AppLanguage) {
  i18n.changeLanguage(lang);
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, lang);
  }
}

export function getAppLanguage(): AppLanguage {
  const lng = i18n.language;
  if (lng === "ta" || lng === "hi" || lng === "en") return lng;
  return "en";
}

export function initI18n(): void {
  const stored = getStoredLang();
  i18n.changeLanguage(stored);
}
