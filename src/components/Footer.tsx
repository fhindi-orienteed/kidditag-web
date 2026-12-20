import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Phone, Check, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Logo from './Logo';
import { getLanguageOption } from '../utils/i18nRouting';

interface FooterProps {
  onOpenActivation?: () => void;
}

export default function Footer({ onOpenActivation: _onOpenActivation }: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const { t, i18n } = useTranslation();
  const activeLang = getLanguageOption(i18n.resolvedLanguage || i18n.language).code;

  const handleSubscribe = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setTimeout(() => {
        setSubscribed(false);
        setEmail('');
      }, 4000);
    }
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top-grid">
          {/* Col 1: Brand & Newsletter */}
          <div className="footer-brand-col">
            <div className="nav-brand">
              <Logo height={80} />
            </div>

            <p className="footer-desc">{t('footer.desc')}</p>

            <form className="footer-newsletter-box" onSubmit={handleSubscribe}>
              <input
                type="email"
                placeholder={t('footer.emailPlaceholder')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <button type="submit" className="footer-newsletter-btn">
                {subscribed ? <Check size={14} /> : <ArrowRight size={14} />}
              </button>
            </form>
            {subscribed && (
              <span style={{ fontSize: '0.78rem', color: 'var(--accent-green)', fontWeight: 600 }}>
                {t('footer.subscribed')}
              </span>
            )}
          </div>

          {/* Col 2: Products & Tags */}
          <div className="footer-col">
            <h4>{t('footer.productsTitle')}</h4>
            <ul className="footer-links-list">
              <li className="footer-link-item"><a href="#pricing">{t('footer.products.wristband')}</a></li>
              <li className="footer-link-item"><a href="#pricing">{t('footer.products.backpack')}</a></li>
              <li className="footer-link-item"><a href="#pricing">{t('footer.products.ironOn')}</a></li>
              <li className="footer-link-item"><a href="#pricing">{t('footer.products.medical')}</a></li>
              <li className="footer-link-item"><a href="#pricing">{t('footer.products.bulk')}</a></li>
            </ul>
          </div>

          {/* Col 3: Use Cases */}
          <div className="footer-col">
            <h4>{t('footer.useCasesTitle')}</h4>
            <ul className="footer-links-list">
              <li className="footer-link-item"><a href="#use-cases">{t('footer.useCases.school')}</a></li>
              <li className="footer-link-item"><a href="#use-cases">{t('footer.useCases.parks')}</a></li>
              <li className="footer-link-item"><a href="#use-cases">{t('footer.useCases.camps')}</a></li>
              <li className="footer-link-item"><a href="#use-cases">{t('footer.useCases.travel')}</a></li>
              <li className="footer-link-item"><a href="#use-cases">{t('footer.useCases.special')}</a></li>
            </ul>
          </div>

          {/* Col 4: Offices & Contact */}
          <div className="footer-col">
            <div className="footer-support-card">
              <h5>
                <MapPin size={16} />
                <span>{t('footer.officesTitle')}</span>
              </h5>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 10 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#140d3a' }}>
                    {t('footer.officeSpain')}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: '#595573', lineHeight: 1.45 }}>
                    Rúa do Pintor Luis Mosquera, 6, 15008 A Coruña
                  </span>
                  <a
                    href="tel:+34665091344"
                    dir="ltr"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      color: 'var(--brand-purple)',
                      textDecoration: 'none',
                      width: 'fit-content',
                    }}
                  >
                    <Phone size={13} />
                    <span>+34665091344</span>
                  </a>
                </div>

                <div style={{ borderTop: '1px solid #ece7fb', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#140d3a' }}>
                    {t('footer.officePalestine')}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: '#595573', lineHeight: 1.45 }}>
                    Sufyan Street, P400 Nablus, Palestine.
                  </span>
                  <a
                    href="tel:+970597262705"
                    dir="ltr"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      color: 'var(--brand-purple)',
                      textDecoration: 'none',
                      width: 'fit-content',
                    }}
                  >
                    <Phone size={13} />
                    <span>+970597262705</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="footer-bottom-bar">
          <p>{t('footer.copyright')}</p>
          <div className="footer-legal-links">
            <Link to={`/${activeLang}/about`}>{t('footer.aboutUs')}</Link>
            <Link to={`/${activeLang}/privacy`}>{t('footer.privacyPolicy')}</Link>
            <Link to={`/${activeLang}/terms`}>{t('footer.termsOfService')}</Link>
            <Link to={`/${activeLang}/refund-policy`}>{t('footer.refundPolicy')}</Link>
            <Link to={`/${activeLang}/safeguard`}>{t('footer.childSafeguard')}</Link>
            <Link to={`/${activeLang}/support`}>{t('footer.supportCenter')}</Link>
            <Link to={`/${activeLang}/contact`}>{t('footer.contactUs')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
