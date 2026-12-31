import { createContext, startTransition, useContext, useEffect, useLayoutEffect, useMemo, useState } from "react";
import { Router, UNSAFE_createBrowserHistory as createBrowserHistory } from "react-router-dom";
import { KURDISH_BASE, localeOfPath, pathFor } from "./paths";
import { TRANSLATIONS } from "./translations";

const STORAGE_KEY = "portfolio:locale";
const LocaleContext = createContext(null);

function addressIn(locale) {
  const { pathname, search, hash } = window.location;
  return `${pathFor(locale, pathname)}${search}${hash}`;
}

// A visitor who chose Kurdish before is taken from a plain address to the Kurdish one.
if (window.localStorage.getItem(STORAGE_KEY) === "ku" && localeOfPath(window.location.pathname) !== "ku") {
  window.history.replaceState(window.history.state, "", addressIn("ku"));
}

const history = createBrowserHistory({ window, v5Compat: true });

/** The router of the site. The address decides the language, so the two can never differ. */
export function LocaleRouter({ children }) {
  const [{ action, location }, setPlace] = useState({ action: history.action, location: history.location });
  const locale = localeOfPath(location.pathname);

  useLayoutEffect(
    () => history.listen((next) => startTransition(() => setPlace({ action: next.action, location: next.location }))),
    [],
  );

  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale === "ku" ? "ckb" : "en";
    root.dir = locale === "ku" ? "rtl" : "ltr";
  }, [locale]);

  const value = useMemo(() => {
    const setLocale = (next) => {
      if (next !== "en" && next !== "ku") return;
      window.localStorage.setItem(STORAGE_KEY, next);
      history.replace(addressIn(next), window.history.state?.usr);
    };

    const t = TRANSLATIONS[locale] ?? TRANSLATIONS.en;

    return { locale, setLocale, t, isRtl: locale === "ku" };
  }, [locale]);

  return (
    <LocaleContext.Provider value={value}>
      <Router basename={locale === "ku" ? KURDISH_BASE : "/"} location={location} navigationType={action} navigator={history}>
        {children}
      </Router>
    </LocaleContext.Provider>
  );
}

// Hook colocated with provider (same pattern as AuthContext).
// eslint-disable-next-line react-refresh/only-export-components
export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useLocale must be used within LocaleRouter");
  }
  return ctx;
}
