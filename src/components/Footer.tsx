import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowRight, Phone, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface FooterProps {
  onOpenActivation?: () => void;
}

export default function Footer({ onOpenActivation: _onOpenActivation }: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const { t } = useTranslation();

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
              <div className="brand-icon-box">
                <ShieldCheck size={22} strokeWidth={2.4} />
              </div>
              <span className="brand-name">KiddieTag</span>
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

          {/* Col 4: Support */}
          <div className="footer-col">
            <div className="footer-support-card">
              <h5>
                <Phone size={16} />
                <span>{t('footer.supportTitle')}</span>
              </h5>
              <p>{t('footer.supportDesc')}</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.82rem', fontWeight: 600, color: 'var(--brand-purple)' }}>
                <span>{t('footer.hotline')}</span>
                <span>{t('footer.liveChat')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="footer-bottom-bar">
          <p>{t('footer.copyright')}</p>
          <div className="footer-legal-links">
            <Link to="/about">{t('footer.aboutUs')}</Link>
            <Link to="/privacy">{t('footer.privacyPolicy')}</Link>
            <Link to="/terms">{t('footer.termsOfService')}</Link>
            <Link to="/safeguard">{t('footer.childSafeguard')}</Link>
            <Link to="/support">{t('footer.supportCenter')}</Link>
            <Link to="/contact">{t('footer.contactUs')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
