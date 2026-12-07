import { Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import heroIphoneQrImg from '../assets/hero-iphone-qr.png';

interface InteractiveScanDemoProps {
  onOpenActivation?: () => void;
}

export default function InteractiveScanDemo({ onOpenActivation: _onOpenActivation }: InteractiveScanDemoProps) {
  const { t } = useTranslation();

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
        <div className="demo-visual-showcase">
          <img
            src={heroIphoneQrImg}
            alt={t('demo.title')}
            className="demo-visual-img"
          />
        </div>
      </div>
    </section>
  );
}
