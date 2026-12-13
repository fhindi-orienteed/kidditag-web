import {
  Building2,
  ExternalLink,
  HeartPulse,
  Info,
  LayoutDashboard,
  LogOut,
  PhoneCall,
  Plus,
  Settings,
  Shield,
  Tag,
  Users,
  X
} from 'lucide-react';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { useChildren } from '../hooks/useChildren';
import { getAppBaseUrl } from '../utils/tagUrl';
import { buildLocalizedPath, getLanguageOption } from '../utils/i18nRouting';

interface Props {
  onOpenActivation?: () => void;
}

export default function Sidebar({ onOpenActivation }: Props) {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const { user, displayName, initials, logout } = useAuth();
  const { children } = useChildren();
  const { t, i18n } = useTranslation();
  const currentLang = getLanguageOption(i18n.language).code;
  const appBaseUrl = getAppBaseUrl();
  const privacyUrl = `${appBaseUrl}${buildLocalizedPath('/privacy', currentLang)}`;
  const aboutUrl = `${appBaseUrl}${buildLocalizedPath('/about', currentLang)}`;

  const navItems: Array<{
    id: string;
    path: string;
    label: string;
    icon: typeof LayoutDashboard;
    count?: number;
    badge?: string;
  }> = [
    { id: 'overview', path: '/dashboard', label: t('dashboard.nav.overview'), icon: LayoutDashboard },
    { id: 'tags', path: '/dashboard/tags', label: t('dashboard.nav.tags'), icon: Tag },
    { id: 'children', path: '/dashboard/children', label: t('dashboard.nav.children'), icon: Users, count: children.length > 0 ? children.length : undefined },
    { id: 'contacts', path: '/dashboard/contacts', label: t('dashboard.nav.contacts'), icon: PhoneCall },
    { id: 'medical', path: '/dashboard/medical', label: t('dashboard.nav.medical'), icon: HeartPulse },
    { id: 'settings', path: '/dashboard/settings', label: t('dashboard.nav.settings'), icon: Settings }
  ];

  const adminNavItems = user?.role === 'admin'
    ? [
        { id: 'admin-accounts', path: '/dashboard/admin/accounts', label: t('dashboard.nav.allAccounts'), icon: Building2, badge: t('dashboard.nav.adminBadge') }
      ]
    : [];

  const renderNavItem = (item: (typeof navItems)[number]) => {
    const Icon = item.icon;
    const isActive = item.path === '/dashboard'
      ? location.pathname === '/dashboard'
      : location.pathname.startsWith(item.path);

    return (
      <button
        key={item.id}
        className={`dash-nav-btn ${isActive ? 'active' : ''}`}
        onClick={() => {
          navigate(item.path);
          setMobileSidebarOpen(false);
        }}
      >
        <div className="dash-nav-btn-left">
          <Icon size={19} className="dash-nav-icon" />
          <span className="dash-nav-label">{item.label}</span>
        </div>
        {item.count !== undefined && (
          <span className="dash-nav-count">{item.count}</span>
        )}
        {item.badge && (
          <span className="dash-nav-live-pill">{item.badge}</span>
        )}
      </button>
    );
  };

  return (
    <aside className={`dash-sidebar ${mobileSidebarOpen ? 'open' : ''}`}>
      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div
          className="dash-sidebar-overlay"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar Brand Header */}
      <div className="dash-sidebar-header">
        <div className="dash-sidebar-brand" onClick={() => navigate('/')}>
          <Logo variant="primary" height={52} />
        </div>

        <button
          className="dash-sidebar-close-btn"
          onClick={() => setMobileSidebarOpen(false)}
          aria-label="Close sidebar"
        >
          <X size={20} />
        </button>
      </div>

      {/* Sidebar Navigation Items */}
      <nav className="dash-sidebar-nav">
        {navItems.map(renderNavItem)}

        {adminNavItems.length > 0 && (
          <>
            <hr className="dash-nav-divider" />
            {adminNavItems.map(renderNavItem)}
            <hr className="dash-nav-divider" />
          </>
        )}

        <button
          className="dash-nav-btn dash-nav-btn-danger"
          onClick={() => {
            logout();
            setMobileSidebarOpen(false);
            navigate('/auth/login');
          }}
        >
          <div className="dash-nav-btn-left">
            <LogOut size={19} className="dash-nav-icon" />
            <span className="dash-nav-label">{t('dashboard.signOut')}</span>
          </div>
        </button>

        <a
          href={privacyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="dash-nav-btn dash-nav-external-link"
          onClick={() => setMobileSidebarOpen(false)}
        >
          <div className="dash-nav-btn-left">
            <Shield size={18} className="dash-nav-icon" />
            <span className="dash-nav-label">{t('footer.privacyPolicy')}</span>
          </div>
          <ExternalLink size={14} className="dash-nav-external-icon" />
        </a>

        <a
          href={aboutUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="dash-nav-btn dash-nav-external-link"
          onClick={() => setMobileSidebarOpen(false)}
        >
          <div className="dash-nav-btn-left">
            <Info size={18} className="dash-nav-icon" />
            <span className="dash-nav-label">{t('footer.aboutUs')}</span>
          </div>
          <ExternalLink size={14} className="dash-nav-external-icon" />
        </a>
      </nav>

      {/* Sidebar Bottom / Footer Actions */}
      <div className="dash-sidebar-footer">
        <button
          className="dash-activate-tag-btn"
          onClick={() => onOpenActivation?.()}
        >
          <Plus size={16} />
          <span>{t('dashboard.activateNewTag')}</span>
        </button>

        {/* User Profile Snippet */}
        <div className="dash-user-card">
          <div className="dash-user-avatar">{initials}</div>
          <div className="dash-user-info">
            <div className="dash-user-name">{displayName}</div>
            <div className="dash-user-plan">{t('dashboard.planStatus')}</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
