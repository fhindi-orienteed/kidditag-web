import { useState } from 'react';
import { useTranslation, Trans } from 'react-i18next';
import { 
  X, 
  MapPin, 
  PhoneCall, 
  ShieldCheck, 
  Radio, 
  CheckCircle2, 
  Smartphone, 
  Clock, 
  HeartPulse
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Tag } from '../../../types';
import { getTagColorTheme } from './tagUtils';

interface TagScanSimulatorModalProps {
  tag: Tag | null;
  childName?: string;
  childAvatar?: string;
  onClose: () => void;
}

export default function TagScanSimulatorModal({
  tag,
  childName,
  childAvatar = '👧',
  onClose
}: TagScanSimulatorModalProps) {
  const { t } = useTranslation();
  const displayChildName = childName || t('dashTags.simModal.defaultChild');
  const navigate = useNavigate();
  const [callInitiated, setCallInitiated] = useState(false);

  if (!tag) return null;

  const colorTheme = getTagColorTheme(tag.color);

  const handleTestProxyCall = () => {
    setCallInitiated(true);
    setTimeout(() => setCallInitiated(false), 3000);
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div 
        className="modal-content-card tag-simulator-modal-card" 
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close-btn" onClick={onClose} aria-label={t('dashTags.simModal.closeAria')}>
          <X size={18} />
        </button>

        {/* Modal Top Banner */}
        <div className="simulator-banner">
          <div 
            className="simulator-pulse-ring" 
            style={{ background: colorTheme.bgLight, color: colorTheme.accent }}
          >
            <Radio size={22} className="simulator-icon" />
          </div>
          <div>
            <div 
              className="simulator-live-badge" 
              style={{ background: colorTheme.bgLight, color: colorTheme.text }}
            >
              <span className="live-ping-dot" /> {t('dashTags.simModal.liveBadge')}
            </div>
            <h2 className="simulator-title">{t('dashTags.simModal.title')}</h2>
            <p className="simulator-sub">
              <Trans
                i18nKey="dashTags.simModal.subtitle"
                values={{ id: tag.id, type: tag.type }}
                components={{ strong: <strong /> }}
              />
            </p>
          </div>
        </div>

        {/* Scanner Details Box */}
        <div className="simulator-details-card">
          <div className="simulator-row">
            <div className="sim-label-group">
              <Smartphone size={16} className="sim-icon" />
              <span>{t('dashTags.simModal.finderDeviceLabel')}</span>
            </div>
            <strong className="sim-val">{t('dashTags.simModal.finderDeviceValue')}</strong>
          </div>

          <div className="simulator-row">
            <div className="sim-label-group">
              <MapPin size={16} className="sim-icon" />
              <span>{t('dashTags.simModal.gpsPinpointLabel')}</span>
            </div>
            <div className="sim-location-val">
              <strong>{tag.location || t('dashTags.simModal.defaultLocation')}</strong>
              <span className="sim-coords">40.6928° N, 73.9997° W (±4m)</span>
            </div>
          </div>

          <div className="simulator-row">
            <div className="sim-label-group">
              <Clock size={16} className="sim-icon" />
              <span>{t('dashTags.simModal.timeOfScanLabel')}</span>
            </div>
            <strong className="sim-val" style={{ color: 'var(--brand-purple)' }}>{t('dashTags.simModal.timeOfScanValue')}</strong>
          </div>

          <div className="simulator-row">
            <div className="sim-label-group">
              <ShieldCheck size={16} className="sim-icon green" />
              <span>{t('dashTags.simModal.privacyShieldLabel')}</span>
            </div>
            <strong className="sim-val green">{t('dashTags.simModal.privacyShieldValue')}</strong>
          </div>
        </div>

        {/* Child Safety Emergency Card */}
        <div className="simulator-child-safeguard">
          <div className="sim-child-avatar">{childAvatar}</div>
          <div className="sim-child-info">
            <div className="sim-child-name">{t('dashTags.simModal.safeCardTitle', { name: displayChildName })}</div>
            <div className="sim-child-notes">
              <HeartPulse size={13} style={{ color: '#e53e3e', display: 'inline', marginRight: 4 }} />
              {t('dashTags.simModal.safeCardNotes')}
            </div>
          </div>
        </div>

        {/* Automated Protocols Triggered */}
        <div className="simulator-protocol-list">
          <div className="protocol-item">
            <CheckCircle2 size={16} className="green" />
            <span>{t('dashTags.simModal.protocol1')}</span>
          </div>
          <div className="protocol-item">
            <CheckCircle2 size={16} className="green" />
            <span>{t('dashTags.simModal.protocol2')}</span>
          </div>
          <div className="protocol-item">
            <CheckCircle2 size={16} className="green" />
            <span>{t('dashTags.simModal.protocol3')}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="simulator-actions">
          <button 
            className="btn-primary simulator-call-btn" 
            onClick={handleTestProxyCall}
          >
            <PhoneCall size={16} />
            <span>{callInitiated ? t('dashTags.simModal.connectingProxy') : t('dashTags.simModal.connectProxyBtn')}</span>
          </button>

          <button 
            className="btn-secondary simulator-map-btn"
            onClick={() => {
              onClose();
              navigate('/dashboard/map');
            }}
          >
            <MapPin size={16} />
            <span>{t('dashTags.simModal.viewMapBtn')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
