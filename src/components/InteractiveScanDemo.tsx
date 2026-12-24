import { Sparkles, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import heroIphoneQrImg from '../assets/hero-iphone-qr.png';

interface InteractiveScanDemoProps {
  onOpenActivation?: () => void;
}

export default function InteractiveScanDemo({ onOpenActivation: _onOpenActivation }: InteractiveScanDemoProps) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const handleOpenDemo = () => {
    const lang =
      i18n.language === 'ar'
        ? 'ar'
        : i18n.language === 'he'
          ? 'he'
          : i18n.language === 'es'
            ? 'es'
            : i18n.language === 'fr'
              ? 'fr'
              : 'en';
    navigate(`/${lang}/scan/DEMO`);
  };

  return (
    <section className="scan-demo-section" id="scan-demo">
      <div className="container">
        {/* Section Header */}
        <div className="section-header">
          <div className="section-pill green">
            <Sparkles size={13} />
            <span>{t('demo.pill')}</span>
          </div>
          <h2 className="section-title">{t('demo.title')}</h2>
          <p className="section-desc">{t('demo.desc')}</p>
        </div>

        {/* Visual Showcase */}
        <div className="demo-visual-showcase" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
          <img
            src={heroIphoneQrImg}
            alt={t('demo.title')}
            className="demo-visual-img"
            onClick={handleOpenDemo}
            style={{ cursor: 'pointer' }}
          />
          <button
            type="button"
            className="btn-primary"
            onClick={handleOpenDemo}
            id="demo-try-live-btn"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          >
            <span>{t('demo.scanBtn')}</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}
