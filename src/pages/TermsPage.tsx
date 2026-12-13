import { FileText, ArrowLeft, ArrowRight, Shield, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getLanguageOption } from '../utils/i18nRouting';

export default function TermsPage() {
  const { t, i18n } = useTranslation();
  const activeLang = getLanguageOption(i18n.resolvedLanguage || i18n.language).code;
  const isArabic = activeLang === 'ar';
  const s2List = t('terms.s2List', { returnObjects: true }) as string[];

  return (
    <div className="content-page-wrapper">
      <div className="container">
        <div className="content-page-header">
          <div>
            <Link to="/" className="back-link">
              {isArabic ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
              <span>{t('terms.backToHome')}</span>
            </Link>
          </div>

          <div className="section-pill purple" style={{ marginTop: 12, marginBottom: 12 }}>
            <FileText size={14} />
            <span>{t('terms.pill')}</span>
          </div>

          <h1 className="content-page-title">{t('terms.title')}</h1>
          <p className="content-page-subtitle">{t('terms.subtitle')}</p>
          <div className="content-page-meta">
            <span>{t('terms.lastUpdated')}</span>
            <span>•</span>
            <span>{t('terms.appliesTo')}</span>
          </div>
        </div>

        <div className="terms-notice-card">
          <div className="terms-notice-icon">
            <AlertTriangle size={24} />
          </div>
          <div>
            <h4>{t('terms.noticeTitle')}</h4>
            <p dangerouslySetInnerHTML={{ __html: t('terms.noticeBody') }} />
          </div>
        </div>

        <div className="legal-article-card">
          <section className="legal-section">
            <h2>{t('terms.s1Title')}</h2>
            <p>{t('terms.s1Body')}</p>
          </section>

          <section className="legal-section">
            <h2>{t('terms.s2Title')}</h2>
            <p>{t('terms.s2Intro')}</p>
            <ul>
              {Array.isArray(s2List) && s2List.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="legal-section">
            <h2>{t('terms.s3Title')}</h2>
            <p dangerouslySetInnerHTML={{ __html: t('terms.s3Body1') }} />
            <p dangerouslySetInnerHTML={{ __html: t('terms.s3Body2') }} />
          </section>

          <section className="legal-section">
            <h2>{t('terms.s4Title')}</h2>
            <p>{t('terms.s4Body')}</p>
          </section>

          <section className="legal-section">
            <h2>{t('terms.s5Title')}</h2>
            <p>{t('terms.s5Body')}</p>
            <p>
              {isArabic
                ? 'تتم معالجة المدفوعات والفواتير والاسترداد عبر شريكنا Paddle.com بصفته التاجر المسجل (Merchant of Record). لمزيد من التفاصيل حول الاسترداد خلال 14 يوماً وإلغاء الاشتراك، يرجى مراجعة '
                : 'Our online order process is conducted by our online reseller Paddle.com (Merchant of Record). For full details on our 14-day refund guarantee and cancellations, please review our '}
              <Link to={`/${activeLang}/refund-policy`} style={{ color: 'var(--brand-purple)', fontWeight: 700 }}>
                {t('footer.refundPolicy')}
              </Link>
              .
            </p>
          </section>

          <section className="legal-section">
            <h2>{t('terms.s6Title')}</h2>
            <p>{t('terms.s6Body')}</p>
            <div className="contact-callout-box">
              <Shield size={18} />
              <span dangerouslySetInnerHTML={{ __html: t('terms.s6Email') }} />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
