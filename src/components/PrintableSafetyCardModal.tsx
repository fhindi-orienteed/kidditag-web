import React, { useEffect, useState } from 'react';
import { useTranslation, Trans } from 'react-i18next';
import QRCode from 'qrcode';
import {
  Printer,
  X,
  ShieldAlert,
  Phone,
  AlertTriangle,
  Download,
  Copy,
  Check,
  Sparkles,
  QrCode
} from 'lucide-react';
import { getTagScanUrl } from '../utils/tagUrl';

interface ChildData {
  id: number;
  name?: string;
  dateOfBirth?: string | Date;
  photoUrl?: string | null;
  allergies?: string | null;
  medicalInfo?: string | null;
  tags?: Array<{ tagCode?: string }>;
  contacts?: Array<{ name?: string; phoneNumber?: string; relationship?: string | null; priority?: string }>;
}

interface PrintableSafetyCardModalProps {
  child: ChildData | null;
  isOpen: boolean;
  onClose: () => void;
}

export const PrintableSafetyCardModal: React.FC<PrintableSafetyCardModalProps> = ({
  child,
  isOpen,
  onClose,
}) => {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  const [colorTheme, setColorTheme] = useState<'purple' | 'red'>('purple');
  const [qrCodeUrl, setQrCodeUrl] = useState('');

  const tagCode = child
    ? (child.tags?.[0]?.tagCode || `KT-${(child.id || 1).toString().padStart(4, '0')}`)
    : '';
  const scanUrl = tagCode ? getTagScanUrl(tagCode) : '';

  useEffect(() => {
    if (!isOpen || !scanUrl) {
      setQrCodeUrl('');
      return;
    }

    let cancelled = false;
    QRCode.toDataURL(scanUrl, {
      width: 360,
      margin: 1,
      errorCorrectionLevel: 'H',
      color: {
        dark: colorTheme === 'purple' ? '#582be8' : '#dc2626',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (!cancelled) setQrCodeUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrCodeUrl('');
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, scanUrl, colorTheme]);

  if (!isOpen || !child) return null;

  const childName = child.name || t('printableCard.defaultChildName');

  const handlePrint = () => {
    window.print();
  };

  const handleCopyLink = () => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(scanUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleDownloadQr = () => {
    if (!qrCodeUrl) return;
    const link = document.createElement('a');
    link.href = qrCodeUrl;
    link.download = `kidditag-${tagCode}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Safe parsing of blood type and languages
  const bloodTypeMatch = child.medicalInfo ? child.medicalInfo.match(/blood\s*type[:\s]+([ABO]{1,2}[+-])/i) : null;
  const bloodType = bloodTypeMatch ? bloodTypeMatch[1].toUpperCase() : 'A+';

  const languagesMatch = child.medicalInfo ? child.medicalInfo.match(/languages?[:\s]+([^\n\r]+)/i) : null;
  const languages = languagesMatch ? languagesMatch[1].trim() : 'Arabic & English';

  const primaryColor = colorTheme === 'purple' ? '#582be8' : '#dc2626';
  const headerBg = colorTheme === 'purple' 
    ? 'linear-gradient(135deg, #4318d1 0%, #6d3bf5 100%)' 
    : 'linear-gradient(135deg, #b91c1c 0%, #ef4444 100%)';

  return (
    <div
      className="printable-modal-overlay"
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.75)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 99999,
        padding: '20px',
        overflowY: 'auto',
      }}
    >
      {/* High-Precision Print Stylesheet */}
      <style>{`
        @media print {
          /* Hide all page content except the card */
          body * {
            visibility: hidden !important;
          }
          .printable-card-wrapper, .printable-card-wrapper * {
            visibility: visible !important;
          }
          .printable-card-wrapper {
            position: fixed !important;
            left: 50% !important;
            top: 40px !important;
            transform: translateX(-50%) !important;
            width: 580px !important;
            box-shadow: none !important;
            border: 2px dashed #64748b !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div
        className="modal-container"
        style={{
          background: '#ffffff',
          borderRadius: 24,
          maxWidth: 680,
          width: '100%',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
          border: '1px solid #e2e8f0',
          overflow: 'hidden',
        }}
      >
        {/* Modal Top Bar (No-Print) */}
        <div
          className="no-print"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 24px',
            borderBottom: '1px solid #f1f5f9',
            background: '#fafafa',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: '#f3e8ff',
                color: '#582be8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <QrCode size={20} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>
                {t('printableCard.title')}
              </h2>
              <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>
                {t('printableCard.subtitle')}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              onClick={() => setColorTheme(colorTheme === 'purple' ? 'red' : 'purple')}
              style={{
                fontSize: '0.78rem',
                fontWeight: 600,
                padding: '6px 12px',
                borderRadius: 8,
                border: '1px solid #e2e8f0',
                background: '#ffffff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <Sparkles size={13} style={{ color: primaryColor }} />
              <span>{t('printableCard.themeLabel', { theme: colorTheme === 'purple' ? t('printableCard.themePurple') : t('printableCard.themeRed') })}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              style={{
                border: 'none',
                background: '#f1f5f9',
                borderRadius: '50%',
                width: 32,
                height: 32,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#64748b',
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Printable Badge Area */}
        <div style={{ padding: '24px', background: '#f8fafc' }}>
          <div
            className="printable-card-wrapper"
            style={{
              background: '#ffffff',
              borderRadius: 20,
              border: '2px solid #e2e8f0',
              overflow: 'hidden',
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.08)',
            }}
          >
            {/* Card Header Ribbon */}
            <div
              style={{
                background: headerBg,
                color: '#ffffff',
                padding: '14px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ShieldAlert size={22} />
                <span style={{ fontWeight: 800, fontSize: '1.05rem', letterSpacing: 0.5 }}>
                  {t('printableCard.badgeHeader')}
                </span>
              </div>
              <div
                style={{
                  background: 'rgba(255, 255, 255, 0.22)',
                  padding: '3px 10px',
                  borderRadius: 20,
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  letterSpacing: 0.5,
                }}
              >
                {t('printableCard.tagLabel', { code: tagCode })}
              </div>
            </div>

            {/* Card Content Grid */}
            <div
              style={{
                padding: '20px',
                display: 'grid',
                gridTemplateColumns: '1fr 160px',
                gap: '20px',
                alignItems: 'center',
              }}
            >
              {/* Left Column: Photo & Details */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  {/* Photo Avatar */}
                  <div
                    style={{
                      width: 70,
                      height: 70,
                      borderRadius: 16,
                      border: `3px solid ${primaryColor}`,
                      background: '#ede9fe',
                      overflow: 'hidden',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {child.photoUrl ? (
                      <img
                        src={child.photoUrl}
                        alt={childName}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <span style={{ fontSize: '1.8rem', fontWeight: 800, color: primaryColor }}>
                        {childName.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 style={{ margin: '0 0 4px', fontSize: '1.35rem', fontWeight: 800, color: '#0f172a' }}>
                      {childName}
                    </h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      <span
                        style={{
                          background: '#fee2e2',
                          color: '#991b1b',
                          padding: '2px 8px',
                          borderRadius: 6,
                          fontSize: '0.72rem',
                          fontWeight: 700,
                        }}
                      >
                        {t('printableCard.bloodLabel', { bloodType })}
                      </span>
                      <span
                        style={{
                          background: '#f0fdf4',
                          color: '#166534',
                          padding: '2px 8px',
                          borderRadius: 6,
                          fontSize: '0.72rem',
                          fontWeight: 700,
                        }}
                      >
                        🗣️ {languages}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Critical Medical & Allergies Alert Box */}
                <div
                  style={{
                    marginTop: 14,
                    padding: '10px 14px',
                    background: '#fef2f2',
                    border: '1px solid #fecaca',
                    borderRadius: 12,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#991b1b', fontWeight: 800, fontSize: '0.78rem', marginBottom: 2 }}>
                    <AlertTriangle size={14} />
                    <span>{t('printableCard.criticalAllergiesTitle')}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.8rem', color: '#7f1d1d', lineHeight: 1.35, fontWeight: 500 }}>
                    {child.allergies ? child.allergies : t('printableCard.noAllergies')}
                    {child.medicalInfo && ` • ${child.medicalInfo}`}
                  </p>
                </div>
              </div>

              {/* Right Column: Scannable QR Code */}
              <div
                style={{
                  textAlign: 'center',
                  padding: '10px',
                  background: '#f8fafc',
                  borderRadius: 16,
                  border: '1px solid #e2e8f0',
                }}
              >
                <img
                  src={qrCodeUrl}
                  alt={t('printableCard.qrAlt')}
                  style={{ width: '130px', height: '130px', display: 'block', margin: '0 auto', borderRadius: 8 }}
                />
                <span
                  style={{
                    display: 'block',
                    marginTop: 6,
                    fontSize: '0.68rem',
                    fontWeight: 800,
                    color: primaryColor,
                    letterSpacing: 0.3,
                  }}
                >
                  {t('printableCard.scanToReunite')}
                </span>
                <span style={{ display: 'block', fontSize: '0.62rem', color: '#64748b' }}>
                  {t('printableCard.cameraScanner')}
                </span>
              </div>
            </div>

            {/* Card Footer: Emergency Calling Notice */}
            <div
              style={{
                background: '#f1f5f9',
                borderTop: '1px solid #e2e8f0',
                padding: '9px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '0.75rem',
                color: '#475569',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Phone size={13} style={{ color: primaryColor }} />
                <span><Trans i18nKey="printableCard.proxyActive" components={{ strong: <strong /> }} /></span>
              </div>
              <span style={{ fontSize: '0.68rem', color: '#94a3b8' }}>
                {t('printableCard.protocolId', { id: child.id })}
              </span>
            </div>
          </div>

          {/* Cut Guidelines */}
          <p
            className="no-print"
            style={{
              margin: '12px 0 0',
              textAlign: 'center',
              fontSize: '0.75rem',
              color: '#94a3b8',
              fontStyle: 'italic',
            }}
          >
            {t('printableCard.cutHint')}
          </p>
        </div>

        {/* Modal Action Buttons (No-Print) */}
        <div
          className="no-print"
          style={{
            padding: '16px 24px',
            background: '#ffffff',
            borderTop: '1px solid #f1f5f9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              onClick={handleCopyLink}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 14px',
                borderRadius: 10,
                border: '1px solid #cbd5e1',
                background: '#ffffff',
                color: '#334155',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {copied ? <Check size={14} style={{ color: '#16a34a' }} /> : <Copy size={14} />}
              <span>{copied ? t('printableCard.linkCopied') : t('printableCard.copyLink')}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadQr}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 14px',
                borderRadius: 10,
                border: '1px solid #cbd5e1',
                background: '#ffffff',
                color: '#334155',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Download size={14} />
              <span>{t('printableCard.openHighResQr')}</span>
            </button>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '8px 18px',
                borderRadius: 10,
                border: '1px solid #e2e8f0',
                background: '#ffffff',
                color: '#64748b',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              {t('printableCard.close')}
            </button>

            <button
              type="button"
              onClick={handlePrint}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '9px 22px',
                borderRadius: 10,
                border: 'none',
                background: headerBg,
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '0.9rem',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(88, 43, 232, 0.3)',
              }}
            >
              <Printer size={16} />
              <span>{t('printableCard.printBadge')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default PrintableSafetyCardModal;
