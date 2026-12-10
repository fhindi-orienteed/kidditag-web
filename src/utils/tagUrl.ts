/**
 * Returns the public frontend base URL configured via VITE_APP_BASE_URL
 * (falling back to window.location.origin if not set), with no trailing slash.
 */
export function getAppBaseUrl(): string {
  const envUrl = import.meta.env.VITE_APP_BASE_URL?.trim();
  if (envUrl) {
    return envUrl.replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, '');
  }
  return 'https://kidditag.app';
}

/**
 * Builds the public emergency scan URL for a given tag code.
 */
export function getTagScanUrl(tagCode: string): string {
  return `${getAppBaseUrl()}/scan/${encodeURIComponent(tagCode)}`;
}
