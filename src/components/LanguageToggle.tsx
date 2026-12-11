import { useEffect, useRef, useState } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export interface LanguageOption {
  code: string;
  label: string;
  shortLabel: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', shortLabel: 'EN', dir: 'ltr' },
  { code: 'ar', label: 'العربية', shortLabel: 'عربي', dir: 'rtl' },
];

interface LanguageToggleProps {
  className?: string;
  showFullLabel?: boolean;
}

export default function LanguageToggle({
  className = '',
  showFullLabel = false,
}: LanguageToggleProps) {
  const { i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const normalizedLang = (i18n.resolvedLanguage || i18n.language || 'en').split('-')[0];
  const currentLang =
    SUPPORTED_LANGUAGES.find((lang) => lang.code === normalizedLang) || SUPPORTED_LANGUAGES[0];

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
        <Globe size={16} />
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
                dir={lang.dir}
              >
                <span className="lang-option-label">{lang.label}</span>
                {isActive && <Check size={14} className="lang-option-check" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
