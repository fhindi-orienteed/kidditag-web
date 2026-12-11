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
  return 'https://www.kidditag.app';
}

/**
 * Builds the public emergency tag URL for a given tag code.
 */
export function getTagScanUrl(tagCode: string): string {
  return `${getAppBaseUrl()}/tag/${encodeURIComponent(tagCode)}`;
}

/**
 * Generates a cryptographically random 16-digit numeric tag ID (first digit 1-9).
 */
export function generateTagCode(): string {
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let code = String((bytes[0] % 9) + 1);
  for (let i = 1; i < 16; i++) {
    code += String(bytes[i] % 10);
  }
  return code;
}
