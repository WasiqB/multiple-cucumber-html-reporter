/**
 * Tally form URLs for Cloud Reports.
 *
 * Default links live in this file:
 *   1. CLOUD_WAITLIST_URL_FALLBACK
 *   2. USER_SURVEY_URL_FALLBACK
 *
 * Optional environment overrides (useful for preview deploys):
 *   NEXT_PUBLIC_CLOUD_WAITLIST_URL
 *   NEXT_PUBLIC_USER_SURVEY_URL
 *
 * Leave a value empty to show the on-page fallback until the form is ready.
 * Paste a full Tally share URL, for example https://tally.so/r/xxxxxx
 */

const CLOUD_WAITLIST_URL_FALLBACK = 'https://tally.so/r/DqeRPq';
const USER_SURVEY_URL_FALLBACK = 'https://tally.so/r/o9O81e';

function readPublicUrl(envValue: string | undefined, fallback: string): string {
  const fromEnv = envValue?.trim();
  if (fromEnv) return fromEnv;
  return fallback.trim();
}

/** Cloud Reports waitlist form. */
export const CLOUD_WAITLIST_URL = readPublicUrl(
  process.env.NEXT_PUBLIC_CLOUD_WAITLIST_URL,
  CLOUD_WAITLIST_URL_FALLBACK,
);

/** 2-minute user survey form. */
export const USER_SURVEY_URL = readPublicUrl(process.env.NEXT_PUBLIC_USER_SURVEY_URL, USER_SURVEY_URL_FALLBACK);

export function isTallyConfigured(url: string): boolean {
  return url.length > 0;
}

/** Convert a Tally share URL into an embeddable iframe URL when possible. */
export function toTallyEmbedUrl(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.hostname === 'tally.so' || parsed.hostname.endsWith('.tally.so')) {
      const match = parsed.pathname.match(/\/(?:r|embed)\/([^/]+)/);
      if (match?.[1]) {
        // Keep Tally's own light form surface. A transparent embed inherits the
        // host page theme and becomes unreadable in dark mode.
        return `https://tally.so/embed/${match[1]}?alignLeft=1&hideTitle=1&dynamicHeight=1`;
      }
    }
  } catch {
    // Keep the original URL when it is not a valid absolute URL.
  }
  return url;
}
