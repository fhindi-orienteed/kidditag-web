import { Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface LanguageToggleProps {
  className?: string;
  showFullLabel?: boolean;
}

export default function LanguageToggle({
  className = '',
  showFullLabel = false,
}: LanguageToggleProps) {
  const { i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';

  const toggleLanguage = () => {
    i18n.changeLanguage(isArabic ? 'en' : 'ar');
  };

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      className={`lang-toggle-btn ${className}`.trim()}
      aria-label="Toggle language"
      title={isArabic ? 'Switch to English' : 'التبديل للعربية'}
    >
      <Globe size={16} />
      <span>
        {showFullLabel
          ? isArabic
            ? 'Switch to English'
            : 'التبديل للعربية'
          : isArabic
            ? 'EN'
            : 'عربي'}
      </span>
    </button>
  );
}
