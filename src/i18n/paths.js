/** English pages have the plain addresses; Kurdish ones have the same address under /ku. */
export const KURDISH_BASE = "/ku";

export function localeOfPath(pathname) {
  return pathname === KURDISH_BASE || pathname.startsWith(`${KURDISH_BASE}/`) ? "ku" : "en";
}

export function pathFor(locale, pathname) {
  const plain = localeOfPath(pathname) === "ku" ? pathname.slice(KURDISH_BASE.length) || "/" : pathname;
  return locale === "ku" ? `${KURDISH_BASE}${plain}` : plain;
}
