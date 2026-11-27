import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { content, shared } from './content.js';

// Язык по умолчанию. Выбор посетителя запоминается в localStorage.
export const DEFAULT_LANG = 'en';
const STORAGE_KEY = 'devops-quest-lang';

const LangContext = createContext(null);

function readStoredLang() {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v && content[v]) return v;
  } catch {
    /* localStorage может быть недоступен — не страшно */
  }
  return DEFAULT_LANG;
}

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(readStoredLang);

  const setLang = useCallback((next) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  }, []);

  const t = content[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = `▶ ${t.name.first} ${t.name.last} — DevOps Quest`;
  }, [lang, t]);

  const value = useMemo(() => ({ lang, setLang, t, shared }), [lang, setLang, t]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
