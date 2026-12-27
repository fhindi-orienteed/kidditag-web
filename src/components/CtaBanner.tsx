import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface CtaBannerProps {
  onOpenActivation?: () => void;
  onToggleDashboard?: () => void;
}

export default function CtaBanner(_props: CtaBannerProps) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubscribe = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setEmail('');
  };

  return (
    <section className="cta-section newsletter-full-section" id="newsletter">
      <div className="cta-banner-card newsletter-banner-card">
        <div className="container newsletter-banner-inner">
          <div className="cta-content-left">
            <div className="cta-pill">
              <Mail size={14} />
              <span>{t('newsletter.pill')}</span>
            </div>

            <h2 className="cta-title">{t('newsletter.title')}</h2>
            <p className="cta-subtitle">{t('newsletter.subtitle')}</p>
          </div>

          <div className="newsletter-form-wrap">
            {submitted ? (
              <div className="newsletter-success">
                <CheckCircle2 size={24} className="newsletter-success-icon" />
                <div>
                  <strong>{t('newsletter.successTitle')}</strong>
                  <p>{t('newsletter.successDesc')}</p>
                </div>
              </div>
            ) : (
              <form className="newsletter-form" onSubmit={handleSubscribe}>
                <div className="newsletter-input-group">
                  <Mail size={18} className="newsletter-input-icon" />
                  <input
                    id="newsletter-email-input"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('newsletter.placeholder')}
                    aria-label={t('newsletter.placeholder')}
                  />
                </div>
                <button
                  type="submit"
                  className="btn-white newsletter-submit-btn"
                  id="newsletter-subscribe-btn"
                >
                  <span>{t('newsletter.subscribe')}</span>
                  <ArrowRight size={16} />
                </button>
              </form>
            )}
            <p className="newsletter-note">{t('newsletter.note')}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
