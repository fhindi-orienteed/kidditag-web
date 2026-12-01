import { Sparkles, ArrowRight, LayoutDashboard } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface CtaBannerProps {
  onOpenActivation?: () => void;
  onToggleDashboard?: () => void;
}

export default function CtaBanner({ onOpenActivation, onToggleDashboard }: CtaBannerProps) {
  const { t } = useTranslation();

  return (
    <section className="cta-section">
      <div className="container">
        <div className="cta-banner-card">
          <div className="cta-content-left">
            <div className="cta-pill">
              <Sparkles size={14} />
              <span>{t('cta.pill')}</span>
            </div>

            <h2 className="cta-title">{t('cta.title')}</h2>
            <p className="cta-subtitle">{t('cta.subtitle')}</p>
          </div>

          <div className="cta-actions-right">
            <button
              className="btn-white"
              onClick={() => onOpenActivation?.()}
              id="cta-order-btn"
            >
              <span>{t('cta.orderBtn')}</span>
              <ArrowRight size={16} />
            </button>
            <button
              className="btn-outline-white"
              onClick={onToggleDashboard}
              id="cta-dashboard-btn"
            >
              <LayoutDashboard size={17} />
              <span>{t('cta.dashboardBtn')}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
