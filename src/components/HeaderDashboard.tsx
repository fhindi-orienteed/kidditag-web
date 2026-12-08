import {
  AlertTriangle,
  Bell,
  Menu,
  Search,
  X,
  PhoneCall,
  MapPin,
  MessageSquare,
  Shield,
  Siren,
  CheckCircle2,
  Clock,
  Tag,
  Users
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useChildren } from '../hooks/useChildren';
import { useTags } from '../hooks/useTags';
import { useContacts } from '../hooks/useContacts';
import LanguageToggle from './LanguageToggle';

interface HeaderDashboardProps {
  onOpenActivation?: () => void;
}

export default function HeaderDashboard({ onOpenActivation }: HeaderDashboardProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { children } = useChildren();
  const { tags } = useTags();
  const firstChildId = children.length > 0 ? children[0].id : undefined;
  const { contacts, fetchContacts } = useContacts(firstChildId);
  const { t, i18n } = useTranslation();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [lostModeActive, setLostModeActive] = useState(false);
  const [showLostModal, setShowLostModal] = useState(false);
  const [lostActivatedAt, setLostActivatedAt] = useState<Date | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (firstChildId) {
      fetchContacts(firstChildId);
    }
  }, [firstChildId, fetchContacts]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{ id: string; type: 'child' | 'tag' | 'contact'; title: string; subtitle: string; path: string }> = [];

    children.forEach((c) => {
      if (
        c.name.toLowerCase().includes(q) ||
        (c.allergies && c.allergies.toLowerCase().includes(q)) ||
        (c.medicalInfo && c.medicalInfo.toLowerCase().includes(q))
      ) {
        results.push({
          id: `child-${c.id}`,
          type: 'child',
          title: c.name,
          subtitle: i18n.language === 'ar' ? 'ملف طفل' : 'Child Profile',
          path: '/dashboard/children',
        });
      }
    });

    tags.forEach((tag) => {
      const childName = tag.child?.name || '';
      if (tag.tagCode.toLowerCase().includes(q) || childName.toLowerCase().includes(q)) {
        results.push({
          id: `tag-${tag.id}`,
          type: 'tag',
          title: tag.tagCode,
          subtitle: childName
            ? `${i18n.language === 'ar' ? 'بطاقة' : 'Smart Tag'} · ${childName}`
            : (i18n.language === 'ar' ? 'بطاقة ذكية' : 'Smart Tag'),
          path: '/dashboard/tags',
        });
      }
    });

    contacts.forEach((ct) => {
      if (
        ct.name.toLowerCase().includes(q) ||
        ct.phoneNumber.toLowerCase().includes(q) ||
        ct.relationship.toLowerCase().includes(q)
      ) {
        results.push({
          id: `contact-${ct.id}`,
          type: 'contact',
          title: ct.name,
          subtitle: `${ct.relationship} · ${ct.phoneNumber}`,
          path: '/dashboard/contacts',
        });
      }
    });

    return results.slice(0, 6);
  }, [searchQuery, children, tags, contacts, i18n.language]);

  const getPageTitle = () => {
    if (location.pathname === '/dashboard/tags') return t('dashboard.titles.tags');
    if (location.pathname === '/dashboard/children') return t('dashboard.titles.children');
    if (location.pathname === '/dashboard/map') return t('dashboard.titles.map');
    if (location.pathname === '/dashboard/contacts') return t('dashboard.titles.contacts');
    if (location.pathname === '/dashboard/medical') return t('dashboard.titles.medical');
    if (location.pathname === '/dashboard/settings') return t('dashboard.titles.settings');
    return t('dashboard.titles.overview');
  };

  const handleActivateLostMode = () => {
    setLostModeActive(true);
    setLostActivatedAt(new Date());
    setShowLostModal(false);
  };

  const handleDeactivateLostMode = () => {
    setLostModeActive(false);
    setLostActivatedAt(null);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <>
      <header className="dash-topbar">
        <div className="dash-topbar-left">
          <button
            className="dash-hamburger-btn"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label="Open mobile menu"
          >
            <Menu size={22} />
          </button>

          <div>
            <h1 className="dash-topbar-title">{getPageTitle()}</h1>
            <div className="dash-topbar-status">
              <span className="dash-pulse-dot"></span>
            </div>
          </div>
        </div>

        <div className="dash-topbar-right">
          {/* Search Input */}
          <div className="dash-search-box" ref={searchBoxRef} style={{ position: 'relative' }}>
            <Search size={16} className="dash-search-icon" />
            <input
              type="text"
              placeholder={t('dashboard.searchPlaceholder')}
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchFocused(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setSearchFocused(false);
                } else if (e.key === 'Enter' && searchResults.length > 0) {
                  navigate(searchResults[0].path);
                  setSearchFocused(false);
                }
              }}
            />
            {searchFocused && searchQuery.trim().length > 0 && (
              <div
                className="dash-search-dropdown"
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 6px)',
                  insetInlineStart: 0,
                  width: '100%',
                  minWidth: '260px',
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px rgba(15, 23, 42, 0.12)',
                  zIndex: 60,
                  overflow: 'hidden',
                }}
              >
                {searchResults.length > 0 ? (
                  searchResults.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        navigate(item.path);
                        setSearchFocused(false);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        width: '100%',
                        padding: '10px 12px',
                        border: 'none',
                        borderBottom: '1px solid #f1f5f9',
                        background: 'transparent',
                        textAlign: 'start',
                        cursor: 'pointer',
                      }}
                    >
                      {item.type === 'tag' && <Tag size={15} color="#6366f1" />}
                      {item.type === 'child' && <Users size={15} color="#10b981" />}
                      {item.type === 'contact' && <PhoneCall size={15} color="#f59e0b" />}
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>{item.title}</div>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>{item.subtitle}</div>
                      </div>
                    </button>
                  ))
                ) : (
                  <div style={{ padding: '12px', fontSize: '12.5px', color: '#64748b', textAlign: 'center' }}>
                    {i18n.language === 'ar' ? 'لا توجد نتائج مطابقة' : 'No matching results'}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Lost Child Mode Button */}
          {lostModeActive ? (
            <button
              className="dash-lost-mode-btn active"
              onClick={handleDeactivateLostMode}
              title={t('dashboard.childFoundDeactivate')}
            >
              <span className="lost-pulse-ring" />
              <Siren size={16} />
              <span>{t('dashboard.lostModeActive')}</span>
            </button>
          ) : (
            <button
              className="dash-lost-mode-btn"
              onClick={() => setShowLostModal(true)}
              title={t('dashboard.lostMode')}
            >
              <AlertTriangle size={16} />
              <span>{t('dashboard.lostMode')}</span>
            </button>
          )}

          {/* Language Toggle */}
          <LanguageToggle />

          {/* Notification Bell */}
          <button
            className="dash-bell-btn"
            onClick={() => navigate('/dashboard/map')}
            title="View Scan Alerts"
          >
            <Bell size={18} />
            <span className="dash-bell-count">1</span>
          </button>
        </div>
      </header>

      {/* ── Lost Child Mode Active Banner ── */}
      {lostModeActive && (
        <div className="lost-mode-banner">
          <div className="lost-mode-banner-left">
            <Siren size={18} className="lost-banner-siren" />
            <div>
              <strong>{t('dashboard.lostModeActive')}</strong>
              <span>
                {t('dashboard.lostBannerMsg')}
                {lostActivatedAt ? ` · ${t('dashboard.activatedAt')} ${formatTime(lostActivatedAt)}` : ''}
              </span>
            </div>
          </div>
          <div className="lost-mode-banner-actions">
            <button
              className="lost-banner-map-btn"
              onClick={() => navigate('/dashboard/map')}
            >
              <MapPin size={13} />
              <span>{t('dashboard.liveMap')}</span>
            </button>
            <button
              className="lost-banner-deactivate-btn"
              onClick={handleDeactivateLostMode}
            >
              <CheckCircle2 size={13} />
              <span>{t('dashboard.childFoundDeactivate')}</span>
            </button>
          </div>
        </div>
      )}

      {/* ── Lost Child Mode Confirmation Modal ── */}
      {showLostModal && (
        <div className="modal-overlay" onClick={() => setShowLostModal(false)}>
          <div className="modal-card lost-mode-modal" onClick={(e) => e.stopPropagation()}>

            {/* Modal Header */}
            <div className="lost-modal-header">
              <div className="lost-modal-header-icon">
                <Siren size={28} />
              </div>
              <button className="modal-close-btn lost-close" onClick={() => setShowLostModal(false)}>
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="lost-modal-body">
              <h2>{t('dashboard.lostModalTitle')}</h2>
              <p className="lost-modal-subtitle">
                {t('dashboard.lostModalSubtitle')}
              </p>

              {/* What happens section */}
              <div className="lost-modal-actions-list">
                <div className="lost-action-item">
                  <div className="lost-action-icon phone">
                    <PhoneCall size={16} />
                  </div>
                  <div>
                    <strong>{t('dashboard.lostAction1Title')}</strong>
                    <span>{t('dashboard.lostAction1Desc')}</span>
                  </div>
                </div>
                <div className="lost-action-item">
                  <div className="lost-action-icon map">
                    <MapPin size={16} />
                  </div>
                  <div>
                    <strong>{t('dashboard.lostAction2Title')}</strong>
                    <span>{t('dashboard.lostAction2Desc')}</span>
                  </div>
                </div>
                <div className="lost-action-item">
                  <div className="lost-action-icon msg">
                    <MessageSquare size={16} />
                  </div>
                  <div>
                    <strong>{t('dashboard.lostAction3Title')}</strong>
                    <span>{t('dashboard.lostAction3Desc')}</span>
                  </div>
                </div>
                <div className="lost-action-item">
                  <div className="lost-action-icon shield">
                    <Shield size={16} />
                  </div>
                  <div>
                    <strong>{t('dashboard.lostAction4Title')}</strong>
                    <span>{t('dashboard.lostAction4Desc')}</span>
                  </div>
                </div>
              </div>

              {/* Child list */}
              {children.length > 0 && (
                <div className="lost-modal-children">
                  <span className="lost-modal-children-label">
                    <Clock size={13} />
                    {t('dashboard.affectedChildren')}
                  </span>
                  <div className="lost-modal-children-list">
                    {children.map((child) => (
                      <div key={child.id} className="lost-child-pill">
                        <div className="lost-child-avatar">
                          {child.photoUrl ? (
                            <img src={child.photoUrl} alt={child.name} />
                          ) : (
                            <span>{child.name.charAt(0).toUpperCase()}</span>
                          )}
                        </div>
                        <span>{child.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="lost-modal-footer">
              <button className="lost-cancel-btn" onClick={() => setShowLostModal(false)}>
                {t('dashboard.cancel')}
              </button>
              <button className="lost-activate-btn" onClick={handleActivateLostMode}>
                <Siren size={16} />
                <span>{t('dashboard.activateLostBtn')}</span>
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
