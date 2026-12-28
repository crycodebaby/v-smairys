// Ausgeschlossene interne Bereiche und Login behalten ihr eigenes Layout.
export const ANALYTICS_EXCLUDED_PATHS = [
  "/intern/*",
  "/kundenlogin",
  "/login",
] as const;

/**
 * Liefert `true`, wenn der gegebene Pfad zu einem der ausgeschlossenen
 * Bereiche gehört. Wir matchen nur das Prefix (alles vor dem optionalen `*`).
 */
export function isAnalyticsExcludedPath(pathname: string): boolean {
  for (const pattern of ANALYTICS_EXCLUDED_PATHS) {
    if (pattern.endsWith("/*")) {
      const prefix = pattern.slice(0, -2);
      if (pathname === prefix || pathname.startsWith(prefix + "/")) {
        return true;
      }
    } else if (pathname === pattern) {
      return true;
    }
  }
  return false;
}
