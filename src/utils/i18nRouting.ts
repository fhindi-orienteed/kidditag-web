export interface LanguageOption {
  code: string;
  label: string;
  shortLabel: string;
  dir: 'ltr' | 'rtl';
}

export const DEFAULT_LANGUAGE = 'en';

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', shortLabel: 'EN', dir: 'ltr' },
  { code: 'es', label: 'Español', shortLabel: 'ES', dir: 'ltr' },
  { code: 'fr', label: 'Français', shortLabel: 'FR', dir: 'ltr' },
  { code: 'ar', label: 'العربية', shortLabel: 'عربي', dir: 'rtl' },
  { code: 'he', label: 'עברית', shortLabel: 'עב', dir: 'rtl' },
];

export const SUPPORTED_LANG_CODES = SUPPORTED_LANGUAGES.map((l) => l.code);

export function getLanguageOption(code?: string): LanguageOption {
  const normalized = (code || DEFAULT_LANGUAGE).split('-')[0].toLowerCase();
  return (
    SUPPORTED_LANGUAGES.find((lang) => lang.code === normalized) ||
    SUPPORTED_LANGUAGES[0]
  );
}

/**
 * Extracts a supported language code from the first segment of a pathname
 * (e.g. "/ar/about" -> "ar", "/en" -> "en", "/dashboard" -> null).
 */
export function extractLangFromPathname(pathname: string): string | null {
  const match = pathname.match(/^\/([a-zA-Z]{2})(?:\/|$)/);
  if (!match) return null;
  const candidate = match[1].toLowerCase();
  return SUPPORTED_LANG_CODES.includes(candidate) ? candidate : null;
}

/**
 * Removes a leading supported language segment from a pathname
 * (e.g. "/ar/about" -> "/about", "/en" -> "/").
 */
export function stripLangPrefix(pathname: string): string {
  const lang = extractLangFromPathname(pathname);
  if (!lang) return pathname || '/';
  const rest = pathname.slice(lang.length + 1);
  return rest.startsWith('/') ? rest : rest ? `/${rest}` : '/';
}

/**
 * Builds a URL with the target language prefix (e.g. "/en", "/ar", "/ar/about").
 */
export function buildLocalizedPath(
  pathname: string,
  langCode: string,
  search = '',
  hash = ''
): string {
  const cleanRest = stripLangPrefix(pathname);
  const localizedPath = cleanRest === '/' ? `/${langCode}` : `/${langCode}${cleanRest}`;
  return `${localizedPath}${search}${hash}`;
}
