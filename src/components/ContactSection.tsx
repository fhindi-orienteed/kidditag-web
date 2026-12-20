import React, { useState } from 'react';
import {
  Phone,
  Mail,
  MapPin,
  MessageSquare,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { useTranslation, Trans } from 'react-i18next';

export default function ContactSection() {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('activation');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <section id="contact" className="section-padding" style={{ background: '#faf9fe' }}>
      <div className="container">
        <div className="section-header" style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto 44px' }}>
          <div className="section-pill purple" style={{ marginBottom: 12 }}>
            <MessageSquare size={14} />
            <span>{t('contact.pill')}</span>
          </div>
          <h2 className="section-title" style={{ marginBottom: 10 }}>
            {t('contact.title')}
          </h2>
          <p className="section-desc" style={{ margin: 0 }}>
            {t('contact.subtitle')}
          </p>
        </div>

        <div className="contact-grid">
          {/* Left: Contact Form */}
          <div className="contact-form-card">
            <h3>{t('contact.formTitle')}</h3>
            <p className="contact-form-desc">{t('contact.formDesc')}</p>

            {submitted ? (
              <div style={{ textAlign: 'center', padding: '28px 12px' }}>
                <CheckCircle2
                  size={56}
                  strokeWidth={1.8}
                  style={{ color: '#16a34a', margin: '0 auto 14px', display: 'block' }}
                />
                <h4 style={{ margin: '0 0 8px', fontSize: '1.2rem', fontWeight: 800, color: '#140d3a' }}>
                  {t('contact.successTitle')}
                </h4>
                <p style={{ margin: '0 0 20px', fontSize: '0.9rem', color: '#595573' }}>
                  {t('contact.successDesc')}
                </p>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setSubmitted(false)}
                >
                  {t('contact.sendBtn')}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="contact-form">
                <div className="form-group-row">
                  <div className="form-group">
                    <label htmlFor="home-contact-name">{t('contact.fullName')}</label>
                    <input
                      id="home-contact-name"
                      type="text"
                      placeholder={t('contact.fullNamePlaceholder')}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="home-contact-email">{t('contact.emailLabel')}</label>
                    <input
                      id="home-contact-email"
                      type="email"
                      placeholder={t('contact.emailPlaceholder')}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="home-contact-topic">{t('contact.topicLabel')}</label>
                  <select
                    id="home-contact-topic"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="activation">{t('contact.topicActivation')}</option>
                    <option value="replacement">{t('contact.topicReplacement')}</option>
                    <option value="school">{t('contact.topicSchool')}</option>
                    <option value="billing">{t('contact.topicBilling')}</option>
                    <option value="other">{t('contact.topicOther')}</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="home-contact-msg">{t('contact.messageLabel')}</label>
                  <textarea
                    id="home-contact-msg"
                    rows={4}
                    placeholder={t('contact.messagePlaceholder')}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="btn-primary contact-submit-btn">
                  <span>{t('contact.sendBtn')}</span>
                  <ArrowRight size={16} />
                </button>
              </form>
            )}
          </div>

          {/* Right: Offices & Direct Contact */}
          <div className="contact-info-stack" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="contact-info-card">
              <div className="contact-info-item" style={{ alignItems: 'flex-start' }}>
                <div className="contact-info-icon">
                  <MapPin size={18} />
                </div>
                <div>
                  <h4 style={{ margin: '0 0 4px' }}>{t('footer.officeSpain')}</h4>
                  <p style={{ margin: '0 0 6px' }}>Rúa do Pintor Luis Mosquera, 6, 15008 A Coruña</p>
                  <a
                    href="tel:+34665091344"
                    dir="ltr"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontWeight: 700,
                      color: 'var(--brand-purple)',
                      textDecoration: 'none',
                      fontSize: '0.9rem',
                    }}
                  >
                    <Phone size={14} />
                    <span>+34665091344</span>
                  </a>
                </div>
              </div>

              <div className="contact-info-item" style={{ alignItems: 'flex-start' }}>
                <div className="contact-info-icon">
                  <MapPin size={18} />
                </div>
                <div>
                  <h4 style={{ margin: '0 0 4px' }}>{t('footer.officePalestine')}</h4>
                  <p style={{ margin: '0 0 6px' }}>Sufyan Street, P400 Nablus, Palestine.</p>
                  <a
                    href="tel:+970597262705"
                    dir="ltr"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontWeight: 700,
                      color: 'var(--brand-purple)',
                      textDecoration: 'none',
                      fontSize: '0.9rem',
                    }}
                  >
                    <Phone size={14} />
                    <span>+970597262705</span>
                  </a>
                </div>
              </div>

              <div className="contact-info-item" style={{ alignItems: 'flex-start' }}>
                <div className="contact-info-icon">
                  <Mail size={18} />
                </div>
                <div>
                  <h4 style={{ margin: '0 0 4px' }}>{t('contact.emailDeskTitle')}</h4>
                  <p style={{ margin: '0 0 4px' }}>{t('contact.emailDeskSub')}</p>
                  <a
                    href="mailto:support@kidditag.com"
                    style={{
                      fontWeight: 700,
                      color: 'var(--brand-purple)',
                      textDecoration: 'none',
                      fontSize: '0.9rem',
                    }}
                  >
                    support@kidditag.com
                  </a>
                </div>
              </div>
            </div>

            <div className="contact-trust-box">
              <ShieldCheck size={18} style={{ color: 'var(--brand-purple)', flexShrink: 0 }} />
              <p style={{ margin: 0 }}>
                <Trans i18nKey="contact.trustGuarantee" components={{ strong: <strong /> }} />
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
