import { useState } from 'react';
import { LifeBuoy, Rocket, Tag, Users, ArrowLeft, ArrowRight, Plus, Minus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function SupportPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';

  const faqs = [
    { q: t('support.q1'), a: t('support.a1') },
    { q: t('support.q2'), a: t('support.a2') },
    { q: t('support.q3'), a: t('support.a3') },
    { q: t('support.q4'), a: t('support.a4') },
  ];

  return (
    <div className="content-page-wrapper">
      <div className="container">
        {/* Header */}
        <div className="content-page-header">
          <div>
            <Link to="/" className="back-link">
              {isArabic ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
              <span>{t('support.backToHome')}</span>
            </Link>
          </div>

          <div className="section-pill green" style={{ marginTop: 14, marginBottom: 12 }}>
            <LifeBuoy size={14} />
            <span>{t('support.pill')}</span>
          </div>

          <h1 className="content-page-title">{t('support.title')}</h1>
          <p className="content-page-subtitle">{t('support.subtitle')}</p>
        </div>

        {/* 3 Support Categories */}
        <div className="privacy-pillars-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
          <div className="pillar-card">
            <div className="pillar-icon-box purple">
              <Rocket size={22} />
            </div>
            <h3>{t('support.topic1Title')}</h3>
            <p>{t('support.topic1Desc')}</p>
          </div>

          <div className="pillar-card">
            <div className="pillar-icon-box green">
              <Tag size={22} />
            </div>
            <h3>{t('support.topic2Title')}</h3>
            <p>{t('support.topic2Desc')}</p>
          </div>

          <div className="pillar-card">
            <div className="pillar-icon-box blue">
              <Users size={22} />
            </div>
            <h3>{t('support.topic3Title')}</h3>
            <p>{t('support.topic3Desc')}</p>
          </div>
        </div>

        {/* FAQ Accordion */}
        <div className="legal-article-card">
          <section className="legal-section">
            <h2>{t('support.faqTitle')}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 18 }}>
              {faqs.map((faq, i) => {
                const isOpen = openIndex === i;
                return (
                  <div
                    key={i}
                    style={{
                      border: '1px solid #E5E7EB',
                      borderRadius: 14,
                      overflow: 'hidden',
                      background: isOpen ? '#F9FAFB' : '#FFFFFF',
                    }}
                  >
                    <button
                      onClick={() => setOpenIndex(isOpen ? null : i)}
                      style={{
                        width: '100%',
                        textAlign: isArabic ? 'right' : 'left',
                        padding: '16px 20px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        fontWeight: 600,
                        fontSize: '0.98rem',
                        color: '#111827',
                      }}
                    >
                      <span>{faq.q}</span>
                      {isOpen ? <Minus size={18} color="#7C3AED" /> : <Plus size={18} color="#7C3AED" />}
                    </button>
                    {isOpen && (
                      <div style={{ padding: '0 20px 16px 20px', color: '#4B5563', fontSize: '0.92rem', lineHeight: 1.6 }}>
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="legal-section" style={{ borderBottom: 'none', paddingBottom: 0 }}>
            <h2>{t('support.contactTitle')}</h2>
            <p>{t('support.contactDesc')}</p>
            <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <a
                href={`mailto:${t('support.emailAddress')}`}
                className="btn btn-primary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
              >
                <span>{t('support.emailUs')}</span>
                <ArrowRight size={16} />
              </a>
              <span style={{ fontWeight: 600, color: 'var(--brand-purple)', fontSize: '0.92rem' }}>
                {t('support.hotline')}
              </span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
