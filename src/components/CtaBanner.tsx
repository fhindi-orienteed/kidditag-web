import { Sparkles, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

interface CtaBannerProps {
  onOpenActivation?: () => void;
  onToggleDashboard?: () => void;
}

export default function CtaBanner(_props: CtaBannerProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();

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
              onClick={() => navigate('/auth/register')}
              id="cta-get-started-btn"
            >
              <span>{t('pricing.getStarted')}</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
