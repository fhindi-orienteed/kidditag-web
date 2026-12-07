import { ShieldCheck, Lock, Zap, Globe, Heart, ArrowLeft, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function AboutPage() {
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
              <span>{t('about.backToHome')}</span>
            </Link>
          </div>

          <div className="section-pill purple" style={{ marginTop: 14, marginBottom: 12 }}>
            <Heart size={14} />
            <span>{t('about.pill')}</span>
          </div>

          <h1 className="content-page-title">{t('about.title')}</h1>
          <p className="content-page-subtitle">{t('about.subtitle')}</p>
          <div style={{ marginTop: 24, display: 'flex', justifyContent: 'center' }}>
            <img
              src="/logo-kids.png"
              alt="KiddiTag"
              style={{ maxHeight: 76, width: 'auto', display: 'block' }}
            />
          </div>
        </div>

        {/* 4 Core Values Grid */}
        <div className="privacy-pillars-grid">
          <div className="pillar-card">
            <div className="pillar-icon-box purple">
              <Lock size={22} />
            </div>
            <h3>{t('about.value1Title')}</h3>
            <p>{t('about.value1Desc')}</p>
          </div>

          <div className="pillar-card">
            <div className="pillar-icon-box green">
              <Zap size={22} />
            </div>
            <h3>{t('about.value2Title')}</h3>
            <p>{t('about.value2Desc')}</p>
          </div>

          <div className="pillar-card">
            <div className="pillar-icon-box violet">
              <Globe size={22} />
            </div>
            <h3>{t('about.value3Title')}</h3>
            <p>{t('about.value3Desc')}</p>
          </div>

          <div className="pillar-card">
            <div className="pillar-icon-box blue">
              <ShieldCheck size={22} />
            </div>
            <h3>{t('about.value4Title')}</h3>
            <p>{t('about.value4Desc')}</p>
          </div>
        </div>

        {/* Detailed Story Sections */}
        <div className="legal-article-card">
          <section className="legal-section">
            <h2>1. {t('about.section1Title')}</h2>
            <p>{t('about.section1Body')}</p>
          </section>

          <section className="legal-section">
            <h2>2. {t('about.section2Title')}</h2>
            <p>{t('about.section2Body')}</p>
          </section>

          <section className="legal-section" style={{ borderBottom: 'none', paddingBottom: 0 }}>
            <h2>3. {t('about.getInTouch')}</h2>
            <p>{t('about.contactDesc')}</p>
            <div style={{ marginTop: 18 }}>
              <a
                href={`mailto:${t('about.emailAddress')}`}
                className="btn btn-primary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
              >
                <span>{t('about.emailUs')}</span>
                <ArrowRight size={16} />
              </a>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
