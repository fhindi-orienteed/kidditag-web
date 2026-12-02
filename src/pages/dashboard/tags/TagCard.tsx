import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  QrCode, 
  Radio, 
  MapPin, 
  Clock, 
  ExternalLink, 
  Copy, 
  Check, 
  Droplets, 
  Zap, 
  Search,
  Trash2,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';
import type { Tag } from '../../../types';
import { getTagColorTheme, getTagFormFactorMeta } from './tagUtils';

interface TagsCardProps {
  tag: Tag & { apiId?: number };
  childName?: string;
  childAvatar?: string;
  onSimulateScan?: (tag: Tag) => void;
  onInspectQr?: (tag: Tag) => void;
  onDelete?: (id: number | string) => void;
  onToggleActive?: (id: number | string, isActive: boolean) => void;
}

export default function TagsCard({ 
  tag, 
  childName, 
  childAvatar = '👧',
  onSimulateScan,
  onInspectQr,
  onDelete,
  onToggleActive
}: TagsCardProps) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  const displayChildName = childName || t('dashTags.card.defaultChild');

  const colorTheme = getTagColorTheme(tag.color || 'purple');
  const meta = getTagFormFactorMeta(tag.type || 'wristband');

  const handleCopyCode = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(tag.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isRecentScan = (tag.lastScan || '').includes('min') || (tag.lastScan || '').includes('hour') || (tag.lastScan || '').includes('Today');
  const isActive = tag.status === 'Active';

  return (
    <div 
      className="dash-tag-card-full upgraded-tag-card"
      style={{
        '--tag-accent': colorTheme.accent,
        '--tag-glow': colorTheme.glow,
        '--tag-border-light': colorTheme.borderLight,
      } as React.CSSProperties}
    >
      {/* Top Accent Strip */}
      <div 
        className="tag-card-accent-strip" 
        style={{ background: colorTheme.gradient }} 
      />

      {/* Card Header Row */}
      <div className="dash-tag-card-top upgraded-card-header">
        {/* Interactive QR Mini Preview */}
        <div 
          className="upgraded-qr-box"
          onClick={() => onInspectQr?.(tag)}
          title={t('dashTags.card.inspectQrTitle')}
        >
          <div className="qr-mini-inner">
            <QrCode size={34} style={{ color: colorTheme.accent }} />
          </div>
          <div className="qr-hover-peek">
            <Search size={14} />
            <span>{t('dashTags.card.qrBadge')}</span>
          </div>
        </div>

        {/* Right Badges: Status + Child Assignment */}
        <div className="tag-card-top-right">
          <div className="tag-child-chip" title={t('dashTags.card.assignedTo', { name: displayChildName })}>
            <span className="tag-child-avatar">{childAvatar}</span>
            <span className="tag-child-name">{displayChildName.split(' ')[0]}</span>
          </div>

          <div className={`tag-status-pill ${tag.status.toLowerCase()}`}>
            <span className={`status-pulse-dot ${isActive ? 'active-pulse' : ''}`} />
            <span>{t(`dashTags.card.status.${tag.status.toLowerCase()}`, { defaultValue: tag.status })}</span>
          </div>
        </div>
      </div>

      {/* Card Title & Hardware Spec */}
      <div className="tag-card-title-section">
        <div className="tag-type-row">
          <h3 className="dash-tag-card-name tag-main-title">{tag.type || t('dashTags.card.smartTagFallback')}</h3>
          <span className="tag-category-pill" style={{ background: colorTheme.bgLight, color: colorTheme.text, borderColor: colorTheme.borderLight }}>
            {meta.category}
          </span>
        </div>

        {/* Tag ID with 1-Click Copy */}
        <div className="tag-id-code-row">
          <span className="tag-code-prefix">{t('dashTags.card.idPrefix')}</span>
          <code className="tag-code-chip">{tag.id}</code>
          <button 
            type="button"
            className={`tag-code-copy-btn ${copied ? 'copied' : ''}`}
            onClick={handleCopyCode}
            title={t('dashTags.card.copyCodeTitle')}
            aria-label={t('dashTags.card.copyCodeAria', { id: tag.id })}
          >
            {copied ? <Check size={13} className="green" /> : <Copy size={13} />}
            <span className="copy-tooltip">{copied ? t('dashTags.card.copied') : t('dashTags.card.copy')}</span>
          </button>
        </div>

        {/* Color Swatch & Durability */}
        <div className="tag-hardware-specs">
          <span className="tag-color-swatch-badge">
            <span className="color-swatch-dot" style={{ background: colorTheme.dotColor }} />
            <span className="color-name">{tag.color || t('dashTags.card.standardColor')}</span>
          </span>
          <span className="tag-spec-dot">•</span>
          <span className="tag-material-text">{meta.material}</span>
        </div>
      </div>

      {/* Feature Pills */}
      <div className="tag-feature-pills-row">
        <span className="feature-pill" title={t('dashTags.card.features.nfcTitle')}>
          <Radio size={12} className="feature-pill-icon purple" />
          <span>{t('dashTags.card.features.nfc')}</span>
        </span>
        <span className="feature-pill" title={t('dashTags.card.features.qrTitle')}>
          <QrCode size={12} className="feature-pill-icon blue" />
          <span>{t('dashTags.card.features.qr')}</span>
        </span>
        <span className="feature-pill" title={t('dashTags.card.features.ip68Title')}>
          <Droplets size={12} className="feature-pill-icon teal" />
          <span>{t('dashTags.card.features.ip68')}</span>
        </span>
        <span className="feature-pill" title={t('dashTags.card.features.batteryTitle')}>
          <Zap size={12} className="feature-pill-icon amber" />
          <span>{t('dashTags.card.features.battery')}</span>
        </span>
      </div>

      {/* Live Telemetry & Activity Stats */}
      <div className="dash-tag-card-stats upgraded-stats-box">
        <div className="tag-stat-col">
          <div className="stat-label-row">
            <span className="stat-label">{t('dashTags.card.totalScans')}</span>
          </div>
          <div className="stat-value-row">
            <span className="stat-scans-number">{tag.scans || 0}</span>
            <span className="stat-scans-unit">{(tag.scans || 0) === 1 ? t('dashTags.card.scanSingular') : t('dashTags.card.scanPlural')}</span>
          </div>
        </div>

        <div className="tag-stat-divider" />

        <div className="tag-stat-col tag-stat-location-col">
          <div className="stat-label-row">
            <Clock size={11} className="stat-icon-muted" />
            <span className="stat-label">{t('dashTags.card.lastActivity')}</span>
          </div>
          <div className={`stat-last-time ${isRecentScan ? 'recent-highlight' : ''}`}>
            {tag.lastScan || t('dashTags.card.neverScanned')}
          </div>
          <div className="stat-location-row" title={tag.location || t('dashTags.card.locationReady')}>
            <MapPin size={11} className="stat-pin-icon" />
            <span className="stat-location-text">{tag.location || t('dashTags.card.locationReady')}</span>
          </div>
        </div>
      </div>

      {/* Card Action Buttons */}
      <div className="tag-card-actions-grid">
        <button 
          type="button"
          className="btn-primary tag-action-simulate-btn"
          onClick={() => onSimulateScan?.(tag)}
          title={t('dashTags.card.simulateTitle')}
        >
          <ExternalLink size={14} />
          <span>{t('dashTags.card.simulateScan')}</span>
        </button>

        <button 
          type="button"
          className="btn-secondary tag-action-qr-btn"
          onClick={() => onInspectQr?.(tag)}
          title={t('dashTags.card.viewQrTitle')}
        >
          <QrCode size={14} />
          <span>{t('dashTags.card.viewQr')}</span>
        </button>

        {onToggleActive && (
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onToggleActive(tag.apiId || tag.id, !isActive)}
            title={isActive ? t('dashTags.card.deactivateTitle') : t('dashTags.card.activateTitle')}
            style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '0 10px' }}
          >
            {isActive ? <ToggleRight size={18} color="#059669" /> : <ToggleLeft size={18} color="#94a3b8" />}
            <span style={{ fontSize: 12 }}>{isActive ? t('dashTags.card.active') : t('dashTags.card.paused')}</span>
          </button>
        )}

        {onDelete && (
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onDelete(tag.apiId || tag.id)}
            title={t('dashTags.card.deleteTitle')}
            style={{ color: '#ef4444', borderColor: '#fecaca', padding: '0 10px' }}
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </div>
  );
}
