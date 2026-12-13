import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Zap,
  ArrowUpRight,
  ChevronDown,
  Search,
  HelpCircle,
} from 'lucide-react';
import { getAppBaseUrl } from '../../../utils/tagUrl';
import { buildLocalizedPath, getLanguageOption } from '../../../utils/i18nRouting';

export default function DashboardSupportPage() {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const currentLang = getLanguageOption(i18n.language).code;
  const appBaseUrl = getAppBaseUrl();

  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [faqSearch, setFaqSearch] = useState('');

  const resources = [
    {
      id: 'articles',
      title: isArabic ? 'مقالات الدعم' : 'Support articles',
      desc: isArabic
        ? 'تصفح أدلة الإعداد للبطاقات الذكية وملفات الأطفال وإشعارات الطوارئ.'
        : 'Visit our guides to search for help on smart tags, child profiles, and emergency alerts.',
      cta: isArabic ? 'تصفح المقالات' : 'Browse articles',
      href: `${appBaseUrl}${buildLocalizedPath('/support', currentLang)}`,
    },
    {
      id: 'contact',
      title: isArabic ? 'تواصل مع الدعم' : 'Contact support',
      desc: isArabic
        ? 'تواصل مباشرة مع فريق دعم KiddieTag للمساعدة في الحساب أو البطاقات المفقودة.'
        : 'Reach our family safety support team directly for account help or lost tag assistance.',
      cta: isArabic ? 'تواصل معنا' : 'Contact our team',
      href: `${appBaseUrl}${buildLocalizedPath('/contact', currentLang)}`,
    },
    {
      id: 'safeguard',
      title: isArabic ? 'بروتوكول الحماية والخصوصية' : 'Safeguard & status',
      desc: isArabic
        ? 'اطلع على معايير حماية الأطفال وإخفاء أرقام الهاتف وأمان موقع GPS المباشر.'
        : 'Review our Child Safeguard Protocol, safe phone masking, and live GPS privacy standards.',
      cta: isArabic ? 'عرض دليل الحماية' : 'View safeguard guide',
      href: `${appBaseUrl}${buildLocalizedPath('/safeguard', currentLang)}`,
    },
  ];

  const faqs = [
    { q: t('faq.q1'), a: t('faq.a1') },
    { q: t('faq.q2'), a: t('faq.a2') },
    { q: t('faq.q3'), a: t('faq.a3') },
    { q: t('faq.q4'), a: t('faq.a4') },
    { q: t('support.q1'), a: t('support.a1') },
    { q: t('support.q2'), a: t('support.a2') },
  ];

  const filteredFaqs = faqSearch.trim()
    ? faqs.filter(
        (item) =>
          item.q.toLowerCase().includes(faqSearch.toLowerCase()) ||
          item.a.toLowerCase().includes(faqSearch.toLowerCase())
      )
    : faqs;

  return (
    <div className="dash-view-container" style={{ paddingBottom: '60px' }}>
      {/* ── Top Troubleshooting Resources Banner ── */}
      <section className="support-resources-banner">
        <div className="support-resources-inner">
          <h2 className="support-resources-title">
            {isArabic ? 'مصادر الدعم والمساعدة' : 'Troubleshooting resources'}
          </h2>

          <div className="dash-cards-grid-3">
            {resources.map((res) => (
              <div key={res.id} className="support-resource-card">
                <div className="support-resource-card-body">
                  <div className="support-resource-card-head">
                    <Zap size={16} className="support-resource-bolt" />
                    <h3 className="support-resource-card-title">{res.title}</h3>
                  </div>
                  <p className="support-resource-card-desc">{res.desc}</p>
                </div>

                <div className="support-resource-card-footer">
                  <a
                    href={res.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="support-resource-pill-btn"
                  >
                    <span>{res.cta}</span>
                    <ArrowUpRight size={14} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ Section at Bottom ── */}
      <section className="support-faq-section">
        <div className="support-faq-header">
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <HelpCircle size={18} style={{ color: '#582be8' }} />
              <h2 className="dash-section-h2" style={{ margin: 0 }}>
                {t('faq.title')}
              </h2>
            </div>
            <p className="dash-card-sub" style={{ margin: 0 }}>
              {t('faq.desc')}
            </p>
          </div>

          <div className="support-faq-search-box">
            <Search size={15} style={{ color: '#94a3b8', flexShrink: 0 }} />
            <input
              type="text"
              value={faqSearch}
              onChange={(e) => setFaqSearch(e.target.value)}
              placeholder={isArabic ? 'ابحث في الأسئلة الشائعة...' : 'Search FAQ...'}
              className="support-faq-search-input"
            />
          </div>
        </div>

        {filteredFaqs.length === 0 ? (
          <div style={{
            background: '#ffffff',
            borderRadius: '18px',
            border: '1px solid #e7e2f5',
            padding: '36px 20px',
            textAlign: 'center',
            color: '#64748b',
            fontSize: '0.9rem',
          }}>
            {isArabic ? 'لم يتم العثور على أسئلة مطابقة لبحثك.' : 'No FAQ items match your search.'}
          </div>
        ) : (
          <div className="support-faq-list">
            {filteredFaqs.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={idx}
                  className={`support-faq-item ${isOpen ? 'open' : ''}`}
                >
                  <button
                    type="button"
                    className="support-faq-question"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                  >
                    <span>{item.q}</span>
                    <ChevronDown size={18} className="support-faq-chevron" />
                  </button>
                  {isOpen && (
                    <div className="support-faq-answer">
                      <p>{item.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
