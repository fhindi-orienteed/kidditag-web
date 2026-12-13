import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  QrCode, 
  Copy, 
  Check, 
  Radio, 
  Droplets, 
  Zap, 
  Activity
} from 'lucide-react';
import type { Tag } from '../../../types';
import { getTagColorTheme, getTagFormFactorMeta, type TagWithChild } from './tagUtils';

interface TagTableProps {
  tags: TagWithChild[];
  onInspectQr: (tag: Tag) => void;
}

export default function TagTable({
  tags,
  onInspectQr
}: TagTableProps) {
  const { t } = useTranslation();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="dash-tags-table-wrapper">
      <div className="dash-tags-table-scroll">
        <table className="dash-tags-table">
          <thead>
            <tr>
              <th className="th-tag-info">{t('dashTags.table.headers.hardware')}</th>
              <th className="th-tag-id">{t('dashTags.table.headers.tagId')}</th>
              <th className="th-child">{t('dashTags.table.headers.assignedChild')}</th>
              <th className="th-status">{t('dashTags.table.headers.status')}</th>
              <th className="th-scans">{t('dashTags.table.headers.activity')}</th>
              <th className="th-location">{t('dashTags.table.headers.location')}</th>
              <th className="th-specs">{t('dashTags.table.headers.technology')}</th>
              <th className="th-actions text-right">{t('dashTags.table.headers.actions')}</th>
            </tr>
          </thead>
          <tbody>
            {tags.map((tag) => {
              const colorTheme = getTagColorTheme(tag.color);
              const meta = getTagFormFactorMeta(tag.type);
              const isRecent = tag.lastScan.includes('min') || tag.lastScan.includes('hour') || tag.lastScan.includes('Today');

              return (
                <tr key={tag.id} className="dash-tag-table-row">
                  {/* Hardware & Model */}
                  <td className="td-tag-info">
                    <div className="table-hardware-cell">
                      <div 
                        className="table-qr-mini-btn"
                        onClick={() => onInspectQr(tag)}
                        title={t('dashTags.table.inspectQrTitle')}
                        style={{ borderColor: colorTheme.borderLight, background: colorTheme.bgLight }}
                      >
                        <QrCode size={22} style={{ color: colorTheme.accent }} />
                      </div>
                      <div className="table-hardware-meta">
                        <span className="table-tag-name">{tag.type}</span>
                        <div className="table-tag-sub">
                          <span 
                            className="table-color-dot" 
                            style={{ background: colorTheme.dotColor }} 
                          />
                          <span className="table-color-name">{tag.color}</span>
                          <span className="table-divider">•</span>
                          <span className="table-category-label">{meta.category}</span>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Tag ID with 1-click copy */}
                  <td className="td-tag-id">
                    <div className="table-code-cell">
                      <code className="tag-code-chip">{tag.id}</code>
                      <button 
                        type="button"
                        className={`table-copy-icon-btn ${copiedId === tag.id ? 'copied' : ''}`}
                        onClick={(e) => handleCopy(tag.id, e)}
                        title={t('dashTags.table.copyCodeTitle')}
                      >
                        {copiedId === tag.id ? (
                          <Check size={12} className="green" />
                        ) : (
                          <Copy size={12} />
                        )}
                        <span className="copy-tooltip">{copiedId === tag.id ? t('dashTags.table.copied') : t('dashTags.table.copy')}</span>
                      </button>
                    </div>
                  </td>

                  {/* Assigned Child */}
                  <td className="td-child">
                    <div className="table-child-cell">
                      <span className="table-child-avatar">{tag.childAvatar}</span>
                      <span className="table-child-name">{tag.childName}</span>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="td-status">
                    <div className={`tag-status-pill ${tag.status.toLowerCase()}`}>
                      <span className={`status-pulse-dot ${tag.status === 'Active' ? 'active-pulse' : ''}`} />
                      <span>{t(`dashTags.table.status.${tag.status.toLowerCase()}`, { defaultValue: tag.status })}</span>
                    </div>
                  </td>

                  {/* Activity & Scans */}
                  <td className="td-scans">
                    <div className="table-scans-cell">
                      <div className="table-scans-counter">
                        <Activity size={13} className="scans-icon-activity" />
                        <strong>{tag.scans}</strong>
                        <span className="scans-label">{tag.scans === 1 ? t('dashTags.table.scanSingular') : t('dashTags.table.scanPlural')}</span>
                      </div>
                      {tag.scans > 0 && (
                        <div className="table-scans-meter">
                          <div 
                            className="table-scans-meter-bar" 
                            style={{ 
                              width: `${Math.min(100, Math.max(20, tag.scans * 25))}%`,
                              background: colorTheme.accent 
                            }} 
                          />
                        </div>
                      )}
                    </div>
                  </td>

                  {/* Last Known Location (2-line full address, date on hover) */}
                  <td className="td-location">
                    {(() => {
                      const rawLocation = tag.location || t('dashTags.table.locationReady');
                      const parts = rawLocation.split(',').map((p) => p.trim()).filter(Boolean);
                      const line1 = parts.length >= 3
                        ? parts.slice(0, parts.length - 2).join(', ')
                        : parts[0] || rawLocation;
                      const line2 = parts.length >= 3
                        ? parts.slice(-2).join(', ')
                        : parts.length === 2
                          ? parts[1]
                          : '';
                      const hoverTitle = tag.lastScan ? `${rawLocation} (${tag.lastScan})` : rawLocation;

                      const content = (
                        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.35 }}>
                          <span style={{ fontWeight: 600, whiteSpace: 'normal', wordBreak: 'break-word' }}>
                            {line1}
                          </span>
                          {line2 && (
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'normal' }}>
                              {line2}
                            </span>
                          )}
                        </div>
                      );

                      return (
                        <div className="table-location-cell" title={hoverTitle}>
                          {tag.latitude != null && tag.longitude != null ? (
                            <a
                              href={`https://www.google.com/maps?q=${tag.latitude},${tag.longitude}`}
                              target="_blank"
                              rel="noreferrer"
                              title={hoverTitle}
                              style={{ color: '#582be8', textDecoration: 'none' }}
                            >
                              {content}
                            </a>
                          ) : (
                            <div title={hoverTitle} style={{ color: 'var(--text-main)' }}>
                              {content}
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </td>

                  {/* Technology */}
                  <td className="td-specs">
                    <div className="table-tech-badges">
                      {(() => {
                        const techs = tag.technologies && tag.technologies.length > 0
                          ? tag.technologies
                          : ['NFC', 'IP68', '0-BATT'];
                        return (
                          <>
                            {techs.includes('QR') && (
                              <span className="table-tech-pill" title="QR Code">
                                <QrCode size={11} style={{ color: '#582be8' }} />
                                <span>QR</span>
                              </span>
                            )}
                            {techs.includes('NFC') && (
                              <span className="table-tech-pill" title={t('dashTags.table.tech.nfcTitle')}>
                                <Radio size={11} style={{ color: '#7c3aed' }} />
                                <span>{t('dashTags.table.tech.nfc')}</span>
                              </span>
                            )}
                            {techs.includes('IP68') && (
                              <span className="table-tech-pill" title={t('dashTags.table.tech.ip68Title')}>
                                <Droplets size={11} style={{ color: '#0d9488' }} />
                                <span>{t('dashTags.table.tech.ip68')}</span>
                              </span>
                            )}
                            {techs.includes('0-BATT') && (
                              <span className="table-tech-pill" title={t('dashTags.table.tech.batteryTitle')}>
                                <Zap size={11} style={{ color: '#d97706' }} />
                                <span>{t('dashTags.table.tech.battery')}</span>
                              </span>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="td-actions text-right">
                    <div className="table-actions-cell">
                      <button 
                        type="button"
                        className="btn-secondary table-btn-qr"
                        onClick={() => onInspectQr(tag)}
                        title={t('dashTags.table.viewQrTitle')}
                      >
                        <QrCode size={13} />
                        <span>{t('dashTags.table.qr')}</span>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
