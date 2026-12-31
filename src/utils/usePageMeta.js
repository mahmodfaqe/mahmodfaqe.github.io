import { useEffect } from "react";
import { SITE_URL } from "../data/seo";
import { pathFor } from "../i18n/paths";
import { useLocale } from "../i18n/LocaleContext";

/** Keeps the title, the description and the canonical address right while visitors move inside the site. */
export function usePageMeta({ title, description, path }) {
  const { locale } = useLocale();

  useEffect(() => {
    if (title) document.title = title;
    if (description) {
      document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    }
    if (path) {
      document.querySelector('link[rel="canonical"]')?.setAttribute("href", `${SITE_URL}${pathFor(locale, path)}`);
    }
  }, [title, description, path, locale]);
}
