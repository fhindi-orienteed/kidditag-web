import { useState } from 'react';
import {
  PhoneCall,
  AlertTriangle,
  MapPin,
  Sparkles,
  ShieldAlert,
  Check,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface InteractiveScanDemoProps {
  onOpenActivation?: () => void;
}

export default function InteractiveScanDemo({ onOpenActivation: _onOpenActivation }: InteractiveScanDemoProps) {
  const [activeTab, setActiveTab] = useState<'finder' | 'parent'>('finder');
  const [isScanning, setIsScanning] = useState(false);
  const [callStatus, setCallStatus] = useState<'Mother' | 'Father' | null>(null);
  const [acknowledged, setAcknowledged] = useState(false);
  const { t } = useTranslation();

  const triggerScanEffect = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setActiveTab('finder');
    }, 1200);
  };

  const handleCall = (parent: 'Mother' | 'Father') => {
    setCallStatus(parent);
    setTimeout(() => {
      setCallStatus(null);
    }, 3500);
  };

  return (
    <section className="scan-demo-section" id="scan-demo">
      <div className="container">
        {/* Section Header */}
        <div className="section-header">
          <div className="section-pill green">
            <Sparkles size={13} />
            <span>{t('demo.pill')}</span>
          </div>
          <h2 className="section-title">{t('demo.title')}</h2>
          <p className="section-desc">{t('demo.desc')}</p>
        </div>

        {/* Demo Interactive Container */}
        <div className="demo-container-card">
          {/* Left Column: QR Code & Scanner */}
          <div className="demo-qr-side">
            <div
              className={`qr-code-frame ${isScanning ? 'scanning' : ''}`}
              onClick={triggerScanEffect}
              title={t('demo.qrTitle')}
            >
              <div className="qr-scanning-laser"></div>

              <svg viewBox="0 0 160 160" width="100%" height="100%">
                <rect width="160" height="160" fill="#ffffff" />
                <rect x="10" y="10" width="45" height="45" fill="none" stroke="#582be8" strokeWidth="8" rx="8" />
                <rect x="23" y="23" width="19" height="19" fill="#582be8" rx="4" />
                <rect x="105" y="10" width="45" height="45" fill="none" stroke="#582be8" strokeWidth="8" rx="8" />
                <rect x="118" y="23" width="19" height="19" fill="#582be8" rx="4" />
                <rect x="10" y="105" width="45" height="45" fill="none" stroke="#582be8" strokeWidth="8" rx="8" />
                <rect x="23" y="118" width="19" height="19" fill="#582be8" rx="4" />
                <rect x="65" y="14" width="10" height="24" fill="#140d3a" rx="3" />
                <rect x="85" y="14" width="10" height="14" fill="#582be8" rx="3" />
                <rect x="65" y="44" width="30" height="10" fill="#140d3a" rx="3" />
                <rect x="14" y="65" width="22" height="10" fill="#140d3a" rx="3" />
                <rect x="24" y="85" width="14" height="10" fill="#582be8" rx="3" />
                <rect x="58" y="58" width="44" height="44" fill="#f4f0ff" stroke="#ded5fb" strokeWidth="2" rx="10" />
                <path d="M80 66 L92 72 L92 84 C92 90 86 96 80 98 C74 96 68 90 68 84 L68 72 Z" fill="#582be8" />
                <path d="M76 82 L79 85 L85 78" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <rect x="110" y="65" width="12" height="28" fill="#140d3a" rx="3" />
                <rect x="130" y="75" width="18" height="10" fill="#582be8" rx="3" />
                <rect x="65" y="110" width="12" height="32" fill="#582be8" rx="3" />
                <rect x="85" y="125" width="22" height="10" fill="#140d3a" rx="3" />
                <rect x="115" y="115" width="32" height="10" fill="#140d3a" rx="3" />
                <rect x="125" y="135" width="20" height="14" fill="#582be8" rx="3" />
              </svg>
            </div>

            <button
              className="qr-hint-btn"
              onClick={triggerScanEffect}
              id="simulate-scan-trigger-btn"
            >
              {isScanning ? t('demo.scanningBtn') : t('demo.scanBtn')}
            </button>

            <p className="qr-helper-text">{t('demo.helperText')}</p>
          </div>

          {/* Right Column: Simulated Screen */}
          <div className="demo-screen-side">
            <div className="demo-tabs-bar">
              <div className="demo-tabs-group">
                <button
                  className={`demo-tab-btn ${activeTab === 'finder' ? 'active' : ''}`}
                  onClick={() => setActiveTab('finder')}
                  id="tab-finder-view"
                >
                  {t('demo.tabFinder')}
                </button>
                <button
                  className={`demo-tab-btn ${activeTab === 'parent' ? 'active' : ''}`}
                  onClick={() => setActiveTab('parent')}
                  id="tab-parent-dashboard"
                >
                  {t('demo.tabParent')}
                </button>
              </div>

              <span className="demo-tag-status-badge">
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-green)' }}></span>
                <span>{t('demo.activeTag')}</span>
              </span>
            </div>

            {/* TAB 1: FINDER VIEW */}
            {activeTab === 'finder' && (
              <div className="profile-simulation-card">
                <div className="profile-header-strip">
                  <div className="profile-child-identity">
                    <div className="child-avatar-ring">👧</div>
                    <div className="child-meta-text">
                      <h4>{t('demo.childName')}</h4>
                      <p>{t('demo.scanLocation')}</p>
                    </div>
                  </div>
                  <span className="badge-save" style={{ background: '#ecfdf5', color: '#047857' }}>
                    {t('demo.shieldProtected')}
                  </span>
                </div>

                <div className="profile-action-buttons">
                  <button
                    className="action-btn-green"
                    onClick={() => handleCall('Mother')}
                    id="finder-call-mother-btn"
                  >
                    <PhoneCall size={18} />
                    <span>
                      {callStatus === 'Mother' ? t('demo.dialingMother') : t('demo.callMother')}
                    </span>
                  </button>

                  <button
                    className="action-btn-purple"
                    onClick={() => handleCall('Father')}
                    id="finder-call-father-btn"
                  >
                    <PhoneCall size={18} />
                    <span>
                      {callStatus === 'Father' ? t('demo.dialingFather') : t('demo.callFather')}
                    </span>
                  </button>
                </div>

                <div className="profile-alert-box">
                  <h5>
                    <AlertTriangle size={16} />
                    <span>{t('demo.medicalTitle')}</span>
                  </h5>
                  <p>{t('demo.medicalBody')}</p>
                </div>

                <div className="gps-ping-alert">
                  <MapPin size={18} style={{ color: 'var(--accent-green)', flexShrink: 0 }} />
                  <div dangerouslySetInnerHTML={{ __html: t('demo.gpsAlert') }} />
                </div>
              </div>
            )}

            {/* TAB 2: PARENT DASHBOARD VIEW */}
            {activeTab === 'parent' && (
              <div className="dashboard-preview-card">
                <div className="scan-alert-banner">
                  <div className="scan-alert-left">
                    <ShieldAlert size={20} />
                    <span>{t('demo.scanBanner')}</span>
                  </div>
                  <span style={{ fontSize: '0.78rem', color: '#92400e', fontWeight: 600 }}>
                    {t('demo.justNow')}
                  </span>
                </div>

                <div className="simulated-map-box">
                  <div className="map-grid-bg"></div>
                  <div className="map-pin-pulse">
                    <div className="map-pin-marker">
                      <MapPin size={18} />
                    </div>
                    <span className="map-label-tag">{t('demo.mapPin')}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-body)' }}>
                    {t('demo.verifiedMeta')}
                  </div>
                  <button
                    className="btn-primary"
                    style={{ padding: '8px 18px', fontSize: '0.85rem' }}
                    onClick={() => setAcknowledged(true)}
                  >
                    {acknowledged ? (
                      <>
                        <Check size={14} />
                        <span>{t('demo.acknowledged')}</span>
                      </>
                    ) : (
                      t('demo.acknowledgeBtn')
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
