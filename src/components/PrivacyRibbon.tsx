import { Lock, ShieldCheck, HeartHandshake } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function PrivacyRibbon() {
  const { t } = useTranslation();

  return (
    <div className="privacy-ribbon">
      <div className="container">
        <div className="privacy-ribbon-content">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Lock size={16} />
            <span dangerouslySetInnerHTML={{ __html: t('privacyRibbon.mainText') }} />
          </div>

          <div className="privacy-badges-group">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <ShieldCheck size={16} />
              <span>{t('privacyRibbon.badge1')}</span>
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <HeartHandshake size={16} />
              <span>{t('privacyRibbon.badge2')}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
