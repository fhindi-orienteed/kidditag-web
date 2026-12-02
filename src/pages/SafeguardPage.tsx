import { ShieldCheck, Lock, UserCheck, EyeOff, ArrowLeft, ArrowRight, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function SafeguardPage() {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';

  return (
    <div className="content-page-wrapper">
      <div className="container">
        {/* Header */}
        <div className="content-page-header">
          <div>
            <Link to="/" className="back-link">
              {isArabic ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
              <span>{t('safeguard.backToHome')}</span>
            </Link>
          </div>

          <div className="section-pill purple" style={{ marginTop: 14, marginBottom: 12 }}>
            <ShieldCheck size={14} />
            <span>{t('safeguard.pill')}</span>
          </div>

          <h1 className="content-page-title">{t('safeguard.title')}</h1>
          <p className="content-page-subtitle">{t('safeguard.subtitle')}</p>
          <div className="content-page-meta">
            <span>{t('safeguard.effectiveDate')}</span>
            <span>•</span>
            <span>{t('safeguard.protocolVersion')}</span>
          </div>
        </div>

        {/* 4 Safeguard Pillars */}
        <div className="privacy-pillars-grid">
          <div className="pillar-card">
            <div className="pillar-icon-box purple">
              <EyeOff size={22} />
            </div>
            <h3>{t('safeguard.pillar1Title')}</h3>
            <p>{t('safeguard.pillar1Desc')}</p>
          </div>

          <div className="pillar-card">
            <div className="pillar-icon-box green">
              <Lock size={22} />
            </div>
            <h3>{t('safeguard.pillar2Title')}</h3>
            <p>{t('safeguard.pillar2Desc')}</p>
          </div>

          <div className="pillar-card">
            <div className="pillar-icon-box violet">
              <UserCheck size={22} />
            </div>
            <h3>{t('safeguard.pillar3Title')}</h3>
            <p>{t('safeguard.pillar3Desc')}</p>
          </div>

          <div className="pillar-card">
            <div className="pillar-icon-box blue">
              <ShieldCheck size={22} />
            </div>
            <h3>{t('safeguard.pillar4Title')}</h3>
            <p>{t('safeguard.pillar4Desc')}</p>
          </div>
        </div>

        {/* Detailed Protocol Sections */}
        <div className="legal-article-card">
          <section className="legal-section">
            <h2>1. {t('safeguard.section1Title')}</h2>
            <p>{t('safeguard.section1Body')}</p>
          </section>

          <section className="legal-section">
            <h2>2. {t('safeguard.section2Title')}</h2>
            <p>{t('safeguard.section2Body')}</p>
          </section>

          <section className="legal-section">
            <h2>3. {t('safeguard.section3Title')}</h2>
            <p>{t('safeguard.section3Body')}</p>
          </section>

          <section className="legal-section" style={{ borderBottom: 'none', paddingBottom: 0 }}>
            <h2>4. {t('safeguard.reportTitle')}</h2>
            <p>{t('safeguard.reportDesc')}</p>
            <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={{ fontWeight: 600, color: '#111827', fontSize: '0.92rem' }}>
                <strong>{t('safeguard.emergencyLabel')}</strong> {t('safeguard.emergencyValue')}
              </span>
              <a
                href={`mailto:${t('safeguard.safetyEmail')}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  color: '#7C3AED',
                  fontWeight: 600,
                  textDecoration: 'none',
                }}
              >
                <Mail size={16} />
                <span>{t('safeguard.safetyEmailLabel')} {t('safeguard.safetyEmail')}</span>
              </a>
              <div style={{ marginTop: 8 }}>
                <Link
                  to="/"
                  className="btn btn-primary"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                >
                  <span>{t('safeguard.backToHome')}</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
