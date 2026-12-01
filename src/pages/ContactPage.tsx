import React, { useState } from 'react';
import { Phone, Mail, Clock, MessageSquare, CheckCircle2, ArrowRight, ShieldCheck, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function ContactPage() {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('activation');
  const [tagId, setTagId] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setName('');
      setEmail('');
      setTagId('');
      setMessage('');
    }, 4000);
  };

  return (
    <div className="content-page-wrapper">
      <div className="container">
        <div className="content-page-header">
          <div className="section-pill purple" style={{ marginBottom: 12 }}>
            <MessageSquare size={14} />
            <span>{t('contact.pill')}</span>
          </div>

          <h1 className="content-page-title">{t('contact.title')}</h1>
          <p className="content-page-subtitle">{t('contact.subtitle')}</p>
        </div>

        <div className="contact-grid">
          <div className="contact-form-card">
            <h3>{t('contact.formTitle')}</h3>
            <p className="contact-form-desc">{t('contact.formDesc')}</p>

            {submitted ? (
              <div className="contact-success-alert">
                <CheckCircle2 size={24} />
                <div>
                  <h4>{t('contact.successTitle')}</h4>
                  <p>{t('contact.successDesc')}</p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="contact-form">
                <div className="form-group-row">
                  <div className="form-group">
                    <label htmlFor="contact-name">{t('contact.fullName')}</label>
                    <input
                      id="contact-name"
                      type="text"
                      placeholder={t('contact.fullNamePlaceholder')}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="contact-email">{t('contact.emailLabel')}</label>
                    <input
                      id="contact-email"
                      type="email"
                      placeholder={t('contact.emailPlaceholder')}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group-row">
                  <div className="form-group">
                    <label htmlFor="contact-topic">{t('contact.topicLabel')}</label>
                    <select
                      id="contact-topic"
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
                    <label htmlFor="contact-tag-id">{t('contact.tagCodeLabel')}</label>
                    <input
                      id="contact-tag-id"
                      type="text"
                      placeholder={t('contact.tagCodePlaceholder')}
                      value={tagId}
                      onChange={(e) => setTagId(e.target.value.toUpperCase())}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="contact-msg">{t('contact.messageLabel')}</label>
                  <textarea
                    id="contact-msg"
                    rows={5}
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

          <div className="contact-sidebar">
            <div className="contact-hotline-card">
              <div className="hotline-badge">
                <span className="live-pulse-dot"></span>
                <span>{t('contact.hotlineBadge')}</span>
              </div>
              <h3 className="hotline-number">{t('contact.hotlineNumber')}</h3>
              <p className="hotline-sub">{t('contact.hotlineSub')}</p>
              <div className="hotline-hours">
                <Clock size={15} />
                <span>{t('contact.hotlineHours')}</span>
              </div>
            </div>

            <div className="contact-info-card">
              <div className="info-item">
                <div className="info-icon purple"><Mail size={18} /></div>
                <div>
                  <h5>{t('contact.emailDeskTitle')}</h5>
                  <p><strong>support@kidditag.com</strong></p>
                  <span>{t('contact.emailDeskSub')}</span>
                </div>
              </div>

              <div className="info-item">
                <div className="info-icon green"><Phone size={18} /></div>
                <div>
                  <h5>{t('contact.schoolSalesTitle')}</h5>
                  <p><strong>schools@kidditag.com</strong></p>
                  <span>{t('contact.schoolSalesSub')}</span>
                </div>
              </div>

              <div className="info-item">
                <div className="info-icon violet"><MapPin size={18} /></div>
                <div>
                  <h5>{t('contact.hubTitle')}</h5>
                  <p>KiddieTag Technologies Inc.</p>
                  <span>{t('contact.hubSub')}</span>
                </div>
              </div>
            </div>

            <div className="contact-trust-card">
              <ShieldCheck size={20} style={{ color: 'var(--accent-green)', flexShrink: 0 }} />
              <p dangerouslySetInnerHTML={{ __html: t('contact.trustGuarantee') }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
