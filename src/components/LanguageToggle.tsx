import { useEffect, useRef, useState } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  SUPPORTED_LANGUAGES,
  buildLocalizedPath,
  getLanguageOption,
} from '../utils/i18nRouting';

export { SUPPORTED_LANGUAGES, type LanguageOption } from '../utils/i18nRouting';

function LanguageFlag({ code }: { code: string }) {
  switch (code) {
    case 'en':
      return (
        <svg className="lang-flag-svg" viewBox="0 0 24 16" width="20" height="14" aria-hidden="true">
          <rect width="24" height="16" fill="#012169" />
          <path d="M0 0L24 16M24 0L0 16" stroke="#ffffff" strokeWidth="3.2" />
          <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.6" />
          <path d="M12 0V16M0 8H24" stroke="#ffffff" strokeWidth="5.2" />
          <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="3" />
        </svg>
      );
    case 'es':
      return (
        <svg className="lang-flag-svg" viewBox="0 0 24 16" width="20" height="14" aria-hidden="true">
          <rect width="24" height="16" fill="#AA151B" />
          <rect y="4" width="24" height="8" fill="#F1BF00" />
          <rect x="5" y="6" width="3" height="4" rx="0.6" fill="#AA151B" opacity="0.85" />
        </svg>
      );
    case 'fr':
      return (
        <svg className="lang-flag-svg" viewBox="0 0 24 16" width="20" height="14" aria-hidden="true">
          <rect width="8" height="16" fill="#002395" />
          <rect x="8" width="8" height="16" fill="#FFFFFF" />
          <rect x="16" width="8" height="16" fill="#ED2939" />
        </svg>
      );
    case 'ar':
      return (
        <svg className="lang-flag-svg" viewBox="0 0 24 16" width="20" height="14" aria-hidden="true">
          <rect width="24" height="16" fill="#006C35" />
          {/* Stylized white Arabic script lines */}
          <path
            d="M6.2 5.4h2.2M9.4 5.4h1.6M12 5.4h2.6M15.6 5.4h2.2M5.8 7.5h3.4M10.2 7.5h2.4M13.6 7.5h4.6"
            stroke="#FFFFFF"
            strokeWidth="1.05"
            strokeLinecap="round"
          />
          {/* White horizontal sword beneath */}
          <path
            d="M6.5 11.2h10.2M15.4 10.1v2.2M16.7 11.2h1.3"
            stroke="#FFFFFF"
            strokeWidth="1.05"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'he':
      return (
        <svg className="lang-flag-svg" viewBox="0 0 24 16" width="20" height="14" aria-hidden="true">
          <rect width="24" height="16" fill="#FFFFFF" />
          <rect y="1.6" width="24" height="2.2" fill="#0038B8" />
          <rect y="12.2" width="24" height="2.2" fill="#0038B8" />
          <polygon
            points="12,5.1 14.5,9.5 9.5,9.5"
            fill="none"
            stroke="#0038B8"
            strokeWidth="0.9"
          />
          <polygon
            points="12,10.9 14.5,6.5 9.5,6.5"
            fill="none"
            stroke="#0038B8"
            strokeWidth="0.9"
          />
        </svg>
      );
    default:
      return <Globe size={15} aria-hidden="true" />;
  }
}

interface LanguageToggleProps {
  className?: string;
  showFullLabel?: boolean;
}

export default function LanguageToggle({
  className = '',
  showFullLabel = false,
}: LanguageToggleProps) {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentLang = getLanguageOption(i18n.resolvedLanguage || i18n.language);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSelectLanguage = (code: string) => {
    i18n.changeLanguage(code);
    setOpen(false);
    const nextUrl = buildLocalizedPath(
      location.pathname,
      code,
      location.search,
      location.hash
    );
    if (nextUrl !== `${location.pathname}${location.search}${location.hash}`) {
      navigate(nextUrl);
    }
  };

  return (
    <div className={`lang-dropdown ${className}`.trim()} ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`lang-toggle-btn ${open ? 'open' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select language"
      >
        <LanguageFlag code={currentLang.code} />
        <span>{showFullLabel ? currentLang.label : currentLang.shortLabel}</span>
        <ChevronDown size={14} className={`lang-chevron ${open ? 'rotated' : ''}`} />
      </button>

      {open && (
        <div className="lang-dropdown-menu" role="listbox" aria-label="Available languages">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isActive = lang.code === currentLang.code;
            return (
              <button
                key={lang.code}
                type="button"
                role="option"
                aria-selected={isActive}
                className={`lang-dropdown-option ${isActive ? 'active' : ''}`}
                onClick={() => handleSelectLanguage(lang.code)}
                dir="ltr"
              >
                <span className="lang-option-main">
                  <LanguageFlag code={lang.code} />
                  <span className="lang-option-label" dir={lang.dir}>{lang.label}</span>
                </span>
                {isActive && <Check size={14} className="lang-option-check" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
