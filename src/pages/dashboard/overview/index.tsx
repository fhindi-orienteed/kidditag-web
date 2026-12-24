import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Tag,
  Clock,
  MapPin,
  Plus,
  QrCode,
  ExternalLink,
  PhoneCall,
  Loader2,
  Users,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { useChildren } from '../../../hooks/useChildren';
import { useTags } from '../../../hooks/useTags';
import { useContacts } from '../../../hooks/useContacts';

interface OverviewPageProps {
  onOpenActivation?: () => void;
}

export default function OverviewPage(_props: OverviewPageProps) {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const navigate = useNavigate();

  const { children, loading: childrenLoading } = useChildren();
  const { tags, loading: tagsLoading } = useTags();
  const { contacts } = useContacts();

  // Global family metrics across all children & tags
  const activeTagsCount = useMemo(
    () => tags.filter((tag) => tag.isActive).length,
    [tags]
  );

  const totalScansCount = useMemo(
    () => tags.reduce((sum, tag) => sum + (tag.scansCount ?? tag._count?.scans ?? 0), 0),
    [tags]
  );

  // Most recent GPS scan across all family tags
  const latestScanInfo = useMemo(() => {
    let latest: {
      latitude: number;
      longitude: number;
      locationName?: string | null;
      createdAt: string;
      childName?: string;
      tagCode: string;
    } | null = null;

    for (const tag of tags) {
      const scan = tag.lastScan || tag.scans?.[0];
      if (!scan) continue;
      if (!latest || new Date(scan.createdAt).getTime() > new Date(latest.createdAt).getTime()) {
        latest = {
          latitude: scan.latitude,
          longitude: scan.longitude,
          locationName: scan.locationName,
          createdAt: scan.createdAt,
          childName: tag.child?.name,
          tagCode: tag.tagCode,
        };
      }
    }
    return latest;
  }, [tags]);

  const kpiCards = [
    {
      label: isArabic ? 'الأطفال المسجّلون' : 'Total Children',
      count: children.length,
      icon: Users,
      tone: 'violet',
      path: '/dashboard/children',
    },
    {
      label: t('dashOverview.activeLinkedTags'),
      count: activeTagsCount,
      icon: Tag,
      tone: 'purple',
      path: '/dashboard/tags',
    },
    {
      label: t('dashOverview.totalScansLogged'),
      count: totalScansCount,
      icon: Clock,
      tone: 'blue',
      path: '/dashboard/tags',
    },
    {
      label: t('dashOverview.emergencyContacts'),
      count: contacts.length,
      icon: PhoneCall,
      tone: 'green',
      path: '/dashboard/contacts',
    },
  ];

  if (childrenLoading && tagsLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 350, gap: 10, color: 'var(--text-muted)' }}>
        <Loader2 size={24} className="spin" />
        <span>{t('dashOverview.loading')}</span>
      </div>
    );
  }

  return (
    <div className="dash-view-container">
      {/* 4 Clean Global KPI Cards (Icon + Count + Title) */}
      <div className="dash-stat-grid">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              className="overview-kpi-card"
              onClick={() => navigate(card.path)}
            >
              <div className={`overview-kpi-icon ${card.tone}`}>
                <Icon size={22} />
              </div>
              <div className="overview-kpi-body">
                <span className="overview-kpi-count">{card.count}</span>
                <span className="overview-kpi-title">{card.label}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* 2-Column Split: Global Map & All Tags (Left) | Children Overview & Contacts (Right) */}
      <div className="dash-split-grid">
        {/* Left Column */}
        <div className="dash-split-col">
          {/* Global Latest Scan Location Map */}
          <div className="dash-card">
            <div className="dash-card-header">
              <div>
                <h2 className="dash-card-title">{t('dashOverview.liveScanLocation')}</h2>
                <p className="dash-card-sub">{t('dashOverview.liveScanSub')}</p>
              </div>
              <button
                className="btn-secondary"
                style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                onClick={() => navigate('/dashboard/tags')}
              >
                {isArabic ? 'عرض البطاقات' : 'View All Tags'}
              </button>
            </div>

            {latestScanInfo ? (
              <div style={{ position: 'relative', borderRadius: 10, overflow: 'hidden', height: 210, background: '#f8fafc', border: '1px solid var(--border-light)' }}>
                <iframe
                  title={t('dashOverview.mapPreviewTitle')}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  loading="lazy"
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${latestScanInfo.longitude - 0.006}%2C${latestScanInfo.latitude - 0.004}%2C${latestScanInfo.longitude + 0.006}%2C${latestScanInfo.latitude + 0.004}&layer=mapnik&marker=${latestScanInfo.latitude}%2C${latestScanInfo.longitude}`}
                />
                <div style={{ position: 'absolute', bottom: 8, left: 8, background: 'rgba(255,255,255,0.94)', backdropFilter: 'blur(4px)', padding: '5px 10px', borderRadius: 8, fontSize: '0.75rem', fontWeight: 600 }}>
                  {latestScanInfo.childName ? `${latestScanInfo.childName} · ` : ''}
                  {latestScanInfo.locationName || t('dashOverview.gpsLocation')}
                </div>
              </div>
            ) : (
              <div className="simulated-map-box" style={{ height: 185 }}>
                <div className="map-grid-bg"></div>
                <div className="map-pin-pulse">
                  <div className="map-pin-marker">
                    <MapPin size={18} />
                  </div>
                  <span className="map-label-tag">
                    {t('dashOverview.radarWaiting')}
                  </span>
                </div>
              </div>
            )}

            <div className="dash-map-footer">
              <div className="dash-map-meta">
                <span>
                  {t('dashOverview.locationLabel')}{' '}
                  <strong>{latestScanInfo?.locationName || t('dashOverview.noRecentScans')}</strong>
                </span>
                {latestScanInfo && (
                  <span>
                    {' • '}
                    {t('dashOverview.timeLabel')}{' '}
                    {new Date(latestScanInfo.createdAt).toLocaleString([], {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* All Registered Physical Tags */}
          <div className="dash-card">
            <div className="dash-card-header">
              <div>
                <h2 className="dash-card-title">{t('dashOverview.registeredTagsTitle')}</h2>
                <p className="dash-card-sub">
                  {isArabic ? 'جميع بطاقات الأمان المرتبطة بعائلتك.' : 'All smart NFC & QR safety tags across your family.'}
                </p>
              </div>
              <button
                className="btn-primary"
                style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                onClick={() => navigate('/dashboard/tags')}
              >
                <Plus size={14} />
                <span>{t('dashOverview.addTag')}</span>
              </button>
            </div>

            <div className="dash-tag-list">
              {tags.length === 0 ? (
                <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  {isArabic ? 'لا توجد بطاقات مسجّلة بعد.' : 'No smart tags registered yet.'}
                </div>
              ) : (
                tags.slice(0, 5).map((tag) => (
                  <div key={tag.id} className="dash-tag-item">
                    <div className="dash-tag-item-left">
                      <div className="dash-tag-icon-box">
                        <QrCode size={20} />
                      </div>
                      <div>
                        <div className="dash-tag-name-row">
                          <strong>{t('dashOverview.tagLabel', { code: tag.tagCode })}</strong>
                          <span className="badge-save" style={{ fontSize: '0.68rem', padding: '2px 8px' }}>
                            {tag.isActive ? t('dashOverview.tagActive') : t('dashOverview.tagInactive')}
                          </span>
                        </div>
                        <div className="dash-tag-id-sub">
                          {t('dashOverview.codeLabel')} <code>{tag.tagCode}</code>
                          {tag.child?.name ? ` · ${t('dashOverview.linkedTo', { name: tag.child.name })}` : ''}
                        </div>
                      </div>
                    </div>

                    <div className="dash-tag-actions">
                      <a
                        href={`/tag/${tag.tagCode}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary"
                        style={{ padding: '6px 12px', fontSize: '0.78rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6 }}
                      >
                        <ExternalLink size={13} />
                        <span>{t('dashOverview.viewScan')}</span>
                      </a>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="dash-split-col">
          {/* Family Children Safety Overview */}
          <div className="dash-card">
            <div className="dash-card-header">
              <div>
                <h2 className="dash-card-title">{isArabic ? 'ملخص أمان الأطفال' : 'Children Safety Overview'}</h2>
                <p className="dash-card-sub">
                  {isArabic ? 'حالة البطاقات والتنبيهات الطبية لكل طفل.' : 'Tag protection and medical status for every child.'}
                </p>
              </div>
              <button
                className="btn-secondary"
                style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                onClick={() => navigate('/dashboard/children')}
              >
                {t('dashOverview.manage')}
              </button>
            </div>

            <div className="dash-contact-list">
              {children.length === 0 ? (
                <div style={{ padding: '16px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                  {isArabic ? 'لم يتم إضافة أي طفل بعد.' : 'No children profiles added yet.'}
                </div>
              ) : (
                children.map((child) => {
                  const hasMedicalAlert = Boolean(child.allergies?.trim() || child.medicalInfo?.trim());
                  const childTagCount = child.tags?.length || 0;
                  return (
                    <div key={child.id} className="dash-contact-item" style={{ padding: '12px 14px', gap: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, flex: 1 }}>
                        {child.photoUrl ? (
                          <img
                            src={child.photoUrl}
                            alt={child.name}
                            style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', border: '2px solid #e4d8ff', flexShrink: 0 }}
                          />
                        ) : (
                          <div
                            style={{
                              width: 40,
                              height: 40,
                              borderRadius: '50%',
                              background: '#f4f0ff',
                              color: '#582be8',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 800,
                              fontSize: '0.92rem',
                              flexShrink: 0,
                            }}
                          >
                            {child.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div style={{ minWidth: 0 }}>
                          <div className="dash-contact-name-row">
                            <strong>{child.name}</strong>
                            <span
                              className="dash-priority-pill"
                              style={
                                hasMedicalAlert
                                  ? { background: '#fee2e2', color: '#dc2626' }
                                  : { background: '#eaf8f1', color: '#0a8453' }
                              }
                            >
                              {hasMedicalAlert ? (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                                  <AlertTriangle size={10} />
                                  {isArabic ? 'تنبيه طبي' : 'Medical Note'}
                                </span>
                              ) : (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                                  <ShieldCheck size={10} />
                                  {isArabic ? 'قياسي' : 'Standard'}
                                </span>
                              )}
                            </span>
                          </div>
                          <div className="dash-contact-phone">
                            {isArabic
                              ? `${childTagCount} بطاقة · ${child.contacts?.length || 0} جهة اتصال`
                              : `${childTagCount} ${childTagCount === 1 ? 'tag' : 'tags'} · ${child.contacts?.length || 0} contacts`}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Global Emergency Contacts Card */}
          <div className="dash-card">
            <div className="dash-card-header">
              <div>
                <h2 className="dash-card-title">{t('dashOverview.emergencyContacts')}</h2>
                <p className="dash-card-sub">{t('dashOverview.emergencyContactsSub')}</p>
              </div>
              <button
                className="btn-secondary"
                style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                onClick={() => navigate('/dashboard/contacts')}
              >
                {t('dashOverview.manage')}
              </button>
            </div>

            <div className="dash-contact-list">
              {contacts.length === 0 ? (
                <div style={{ padding: '16px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                  {t('dashOverview.noContactsYet')}
                </div>
              ) : (
                contacts.slice(0, 4).map((contact) => (
                  <div key={contact.id} className="dash-contact-item">
                    <div>
                      <div className="dash-contact-name-row">
                        <strong>{contact.name}</strong>
                        <span className="dash-priority-pill">
                          {i18n.language === 'ar'
                            ? ({ Primary: 'أساسي', Secondary: 'ثانوي', Doctor: 'طبيب', Other: 'أخرى' } as Record<string, string>)[contact.priority || ''] || contact.priority
                            : contact.priority}
                        </span>
                      </div>
                      <div className="dash-contact-phone" dir="ltr" style={{ display: 'inline-block' }}>
                        {contact.phoneNumber}
                      </div>
                    </div>
                    <a
                      href={`tel:${contact.phoneNumber}`}
                      className="dash-call-test-btn"
                      style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      title={t('dashOverview.directCallTitle')}
                    >
                      <PhoneCall size={14} />
                    </a>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
