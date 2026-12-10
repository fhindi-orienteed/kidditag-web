import { useEffect, useState } from 'react';
import { useTranslation, Trans } from 'react-i18next';
import QRCode from 'qrcode';
import {
  X,
  Copy,
  Check,
  ExternalLink,
  Download,
  Radio
} from 'lucide-react';
import type { Tag } from '../../../types';
import { getTagColorTheme, getTagFormFactorMeta } from './tagUtils';
import { getTagScanUrl } from '../../../utils/tagUrl';

interface TagQrModalProps {
  tag: Tag | null;
  childName?: string;
  childAvatar?: string;
  onClose: () => void;
  onSimulateScan: (tag: Tag) => void;
}

export default function TagQrModal({
  tag,
  childName,
  childAvatar = '👧',
  onClose,
  onSimulateScan
}: TagQrModalProps) {
  const { t } = useTranslation();
  const displayChildName = childName || t('dashTags.qrModal.defaultChild');
  const [copiedLink, setCopiedLink] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  const publicUrl = tag ? getTagScanUrl(tag.id) : '';

  useEffect(() => {
    if (!publicUrl) {
      setQrDataUrl('');
      return;
    }

    let cancelled = false;
    QRCode.toDataURL(publicUrl, {
      width: 440,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#140d3a',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });

    return () => {
      cancelled = true;
    };
  }, [publicUrl]);

  if (!tag) return null;

  const colorTheme = getTagColorTheme(tag.color);
  const formFactor = getTagFormFactorMeta(tag.type);

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(publicUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleDownload = () => {
    const svgEl = document.querySelector('.tag-qr-svg');
    if (svgEl) {
      const serializer = new XMLSerializer();
      const svgStr = serializer.serializeToString(svgEl);
      const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `KiddieTag-${tag.id}.svg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 2500);
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="modal-content-card tag-qr-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close-btn" onClick={onClose} aria-label={t('dashTags.qrModal.closeAria')}>
          <X size={18} />
        </button>

        {/* Modal Header */}
        <div className="tag-qr-modal-header">
          <div className="tag-qr-tech-badge">
            <Radio size={14} className="nfc-pulse-anim" />
            <span>{t('dashTags.qrModal.techBadge')}</span>
          </div>
          <h2 className="tag-qr-title">{t('dashTags.qrModal.title', { id: tag.id })}</h2>
          <p className="tag-qr-subtitle">
            <Trans
              i18nKey="dashTags.qrModal.linkedTo"
              values={{ avatar: childAvatar, name: displayChildName, type: tag.type }}
              components={{ strong: <strong /> }}
            />
          </p>
        </div>

        {/* QR Code Presentation Box */}
        <div className="tag-qr-canvas-box" style={{ borderColor: colorTheme.borderLight }}>
          <div className="tag-qr-nfc-glow" style={{ background: colorTheme.glow }} />

          <div className="tag-qr-graphic-wrapper" style={{ position: 'relative' }}>
            {qrDataUrl && (
              <>
                <img
                  src={qrDataUrl}
                  alt={`QR code for ${tag.id}`}
                  className="tag-qr-svg"
                  style={{
                    width: '100%',
                    height: '100%',
                    display: 'block',
                    borderRadius: 16,
                    background: '#ffffff',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: 44,
                    height: 44,
                    borderRadius: 10,
                    background: '#ffffff',
                    border: `2px solid ${colorTheme.accent}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 4,
                    boxShadow: '0 2px 8px rgba(20, 13, 58, 0.12)',
                    pointerEvents: 'none',
                  }}
                >
                  <img
                    src="/logo-shield.png"
                    alt="KiddieTag"
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  />
                </div>
              </>
            )}

            {/* Corner Viewfinder Reticles */}
            <div className="qr-reticle top-left" />
            <div className="qr-reticle top-right" />
            <div className="qr-reticle bottom-left" />
            <div className="qr-reticle bottom-right" />
          </div>

          <div className="tag-qr-footer-hint">
            <Radio size={14} style={{ color: colorTheme.accent }} />
            <span>{t('dashTags.qrModal.footerHint')}</span>
          </div>
        </div>

        {/* Hardware & Spec Pills */}
        <div className="tag-qr-spec-pills">
          <div className="tag-spec-item">
            <span className="tag-spec-label">{t('dashTags.qrModal.tagCodeLabel')}</span>
            <span className="tag-spec-value tag-code-mono">{tag.id}</span>
          </div>
          <div className="tag-spec-item">
            <span className="tag-spec-label">{t('dashTags.qrModal.materialLabel')}</span>
            <span className="tag-spec-value">{formFactor.material}</span>
          </div>
          <div className="tag-spec-item">
            <span className="tag-spec-label">{t('dashTags.qrModal.protectionLabel')}</span>
            <span className="tag-spec-value">{formFactor.durability}</span>
          </div>
        </div>

        {/* Public Scan URL Copy Row */}
        <div className="tag-qr-url-box">
          <div className="tag-qr-url-text">{publicUrl}</div>
          <button
            className="btn-secondary tag-qr-copy-btn"
            onClick={handleCopyLink}
            title={t('dashTags.qrModal.copyLinkTitle')}
          >
            {copiedLink ? <Check size={14} className="green" /> : <Copy size={14} />}
            <span>{copiedLink ? t('dashTags.qrModal.copiedUrl') : t('dashTags.qrModal.copyLink')}</span>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="tag-qr-modal-actions">
          <button
            className="btn-primary tag-qr-simulate-btn"
            onClick={() => {
              onClose();
              onSimulateScan(tag);
            }}
          >
            <ExternalLink size={15} />
            <span>{t('dashTags.qrModal.simulateBtn')}</span>
          </button>

          <button
            className="btn-secondary tag-qr-download-btn"
            onClick={handleDownload}
          >
            {downloadSuccess ? <Check size={15} className="green" /> : <Download size={15} />}
            <span>{downloadSuccess ? t('dashTags.qrModal.downloadedLabel') : t('dashTags.qrModal.downloadLabel')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
