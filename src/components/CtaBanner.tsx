import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import { getLanguageOption } from '../utils/i18nRouting';

interface CtaBannerProps {
  onOpenActivation?: () => void;
  onToggleDashboard?: () => void;
}

export default function CtaBanner(_props: CtaBannerProps) {
  const { t, i18n } = useTranslation();
  const activeLang = getLanguageOption(i18n.resolvedLanguage || i18n.language).code;
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubscribe = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim() || submitting) return;
    setErrorMsg('');
    setSubmitting(true);
    try {
      await api.post('/newsletter/subscribe', {
        email: email.trim(),
        source: 'home_banner',
        language: activeLang,
      });
      setSubmitted(true);
      setEmail('');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not subscribe right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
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
                  disabled={submitting}
                >
                  <span>{t('newsletter.subscribe')}</span>
                  <ArrowRight size={16} />
                </button>
              </form>
            )}
            {errorMsg ? (
              <p className="newsletter-note" style={{ color: '#fecaca' }}>
                {errorMsg}
              </p>
            ) : (
              <p className="newsletter-note">{t('newsletter.note')}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
