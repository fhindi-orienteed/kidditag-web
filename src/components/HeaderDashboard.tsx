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
  Clock
} from 'lucide-react';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useChildren } from '../hooks/useChildren';
import LanguageToggle from './LanguageToggle';

interface HeaderDashboardProps {
  onOpenActivation?: () => void;
}

export default function HeaderDashboard({ onOpenActivation }: HeaderDashboardProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { children } = useChildren();
  const { t } = useTranslation();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [lostModeActive, setLostModeActive] = useState(false);
  const [showLostModal, setShowLostModal] = useState(false);
  const [lostActivatedAt, setLostActivatedAt] = useState<Date | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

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
          <div className="dash-search-box">
            <Search size={16} className="dash-search-icon" />
            <input
              type="text"
              placeholder={t('dashboard.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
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
