import { ShieldCheck, Lock, EyeOff, HeartHandshake, ArrowLeft, ArrowRight, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function PrivacyPage() {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';

  const s1List = t('privacy.s1List', { returnObjects: true }) as string[];
  const s2List = t('privacy.s2List', { returnObjects: true }) as string[];

  return (
    <div className="content-page-wrapper">
      <div className="container">
        <div className="content-page-header">
          <div>
            <Link to="/" className="back-link">
              {isArabic ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
              <span>{t('privacy.backToHome')}</span>
            </Link>
          </div>

          <div className="section-pill green" style={{ marginTop: 12, marginBottom: 12 }}>
            <ShieldCheck size={14} />
            <span>{t('privacy.pill')}</span>
          </div>

          <h1 className="content-page-title">{t('privacy.title')}</h1>
          <p className="content-page-subtitle">{t('privacy.subtitle')}</p>
          <div className="content-page-meta">
            <span>{t('privacy.effectiveDate')}</span>
            <span>•</span>
            <span>{t('privacy.version')}</span>
          </div>
        </div>

        <div className="privacy-pillars-grid">
          <div className="pillar-card">
            <div className="pillar-icon-box purple"><Lock size={22} /></div>
            <h3>{t('privacy.pillar1Title')}</h3>
            <p>{t('privacy.pillar1Desc')}</p>
          </div>
          <div className="pillar-card">
            <div className="pillar-icon-box green"><ShieldCheck size={22} /></div>
            <h3>{t('privacy.pillar2Title')}</h3>
            <p>{t('privacy.pillar2Desc')}</p>
          </div>
          <div className="pillar-card">
            <div className="pillar-icon-box violet"><EyeOff size={22} /></div>
            <h3>{t('privacy.pillar3Title')}</h3>
            <p>{t('privacy.pillar3Desc')}</p>
          </div>
          <div className="pillar-card">
            <div className="pillar-icon-box blue"><HeartHandshake size={22} /></div>
            <h3>{t('privacy.pillar4Title')}</h3>
            <p>{t('privacy.pillar4Desc')}</p>
          </div>
        </div>

        <div className="legal-article-card">
          <section className="legal-section">
            <h2>{t('privacy.s1Title')}</h2>
            <p>{t('privacy.s1Intro')}</p>
            <ul>
              {Array.isArray(s1List) && s1List.map((item, idx) => (
                <li key={idx} dangerouslySetInnerHTML={{ __html: item }} />
              ))}
            </ul>
          </section>

          <section className="legal-section">
            <h2>{t('privacy.s2Title')}</h2>
            <p>{t('privacy.s2Intro')}</p>
            <ul>
              {Array.isArray(s2List) && s2List.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="legal-section">
            <h2>{t('privacy.s3Title')}</h2>
            <p>{t('privacy.s3Body')}</p>
          </section>

          <section className="legal-section">
            <h2>{t('privacy.s4Title')}</h2>
            <p>{t('privacy.s4Body')}</p>
          </section>

          <section className="legal-section">
            <h2>{t('privacy.s5Title')}</h2>
            <p>{t('privacy.s5Body')}</p>
          </section>

          <section className="legal-section">
            <h2>{t('privacy.s6Title')}</h2>
            <p>{t('privacy.s6Body')}</p>
            <div className="contact-callout-box">
              <Mail size={18} />
              <span dangerouslySetInnerHTML={{ __html: t('privacy.s6Email') }} />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
