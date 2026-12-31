import { Bell, Lock, MapPin, ShieldCheck, Smartphone, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import mobileAppPreview from '../assets/mobile-app-home.png';

const ANDROID_STORE_URL =
  import.meta.env.VITE_ANDROID_APP_URL ||
  'https://play.google.com/store/apps/details?id=app.kidditag.mobile';

const IOS_STORE_URL =
  import.meta.env.VITE_IOS_APP_URL ||
  'https://apps.apple.com/app/id6853097094';

function AppleStoreIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.33c.67-.81 1.12-1.94 1-3.08-.96.04-2.13.64-2.82 1.45-.61.7-.115 1.85-1 2.96 1.07.08 2.16-.52 2.82-1.33z" />
    </svg>
  );
}

function GooglePlayIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3.609 1.814L13.792 12 3.61 22.186a1.75 1.75 0 0 1-.61-1.33V3.144c0-.52.225-.996.609-1.33z" fill="#4285F4" />
      <path d="M17.207 8.585L13.792 12l3.415 3.415 3.856-2.192c.73-.415.73-1.469 0-1.884l-3.856-2.754z" fill="#FBBC04" />
      <path d="M3.609 22.186L13.792 12l3.415 3.415-12.14 6.9c-.542.308-1.158.234-1.458-.129z" fill="#EA4335" />
      <path d="M17.207 8.585L5.067 1.685c-.3-.363.916-.437 1.458-.129L13.792 12l3.415-3.415z" fill="#34A853" />
    </svg>
  );
}

export default function MobileAppSection() {
  const { t } = useTranslation();

  const highlights = [
    {
      icon: Bell,
      tone: 'purple',
      title: t('mobileApp.features.alertsTitle'),
      desc: t('mobileApp.features.alertsDesc'),
    },
    {
      icon: MapPin,
      tone: 'green',
      title: t('mobileApp.features.mapTitle'),
      desc: t('mobileApp.features.mapDesc'),
    },
    {
      icon: Users,
      tone: 'blue',
      title: t('mobileApp.features.manageTitle'),
      desc: t('mobileApp.features.manageDesc'),
    },
    {
      icon: Lock,
      tone: 'amber',
      title: t('mobileApp.features.securityTitle'),
      desc: t('mobileApp.features.securityDesc'),
    },
  ];

  return (
    <section className="mobile-app-section" id="mobile-app">
      <div className="container">
        <div className="mobile-app-card">
          {/* Left Column: Details & Store Download Buttons */}
          <div className="mobile-app-content">
            <div className="section-pill">
              <Smartphone size={14} />
              <span>{t('mobileApp.pill')}</span>
            </div>

            <h2 className="mobile-app-title">{t('mobileApp.title')}</h2>
            <p className="mobile-app-subtitle">{t('mobileApp.subtitle')}</p>

            <div className="mobile-app-features">
              {highlights.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="mobile-app-feature-item">
                    <div className={`mobile-app-feature-icon ${item.tone}`}>
                      <Icon size={18} />
                    </div>
                    <div>
                      <h4>{item.title}</h4>
                      <p>{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Store Download Buttons */}
            <div className="mobile-app-store-buttons">
              <a
                href={IOS_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="store-badge-btn"
                id="download-ios-app-btn"
                aria-label={`${t('mobileApp.downloadOn')} ${t('mobileApp.appStore')}`}
              >
                <span className="store-badge-icon">
                  <AppleStoreIcon />
                </span>
                <span className="store-badge-text">
                  <span className="store-badge-kicker">{t('mobileApp.downloadOn')}</span>
                  <span className="store-badge-name">{t('mobileApp.appStore')}</span>
                </span>
              </a>

              <a
                href={ANDROID_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="store-badge-btn"
                id="download-android-app-btn"
                aria-label={`${t('mobileApp.getItOn')} ${t('mobileApp.googlePlay')}`}
              >
                <span className="store-badge-icon">
                  <GooglePlayIcon />
                </span>
                <span className="store-badge-text">
                  <span className="store-badge-kicker">{t('mobileApp.getItOn')}</span>
                  <span className="store-badge-name">{t('mobileApp.googlePlay')}</span>
                </span>
              </a>
            </div>

            <div className="mobile-app-footnote">
              <ShieldCheck size={15} />
              <span>{t('mobileApp.footnote')}</span>
            </div>
          </div>

          {/* Right Column: Mobile App Preview */}
          <div className="mobile-app-visual">
            <div className="mobile-app-glow-purple" />
            <div className="mobile-app-glow-green" />
            <img
              src={mobileAppPreview}
              alt={t('mobileApp.previewAlt')}
              className="mobile-app-preview-img"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
