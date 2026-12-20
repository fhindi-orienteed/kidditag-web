import {
  ArrowRight,
  Building2,
  CreditCard,
  ExternalLink,
  Info,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  PhoneCall,
  Settings,
  Shield,
  Sparkles,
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
import { useTags } from '../hooks/useTags';
import { useContacts } from '../hooks/useContacts';
import { useBilling } from '../hooks/useBilling';
import { getAppBaseUrl } from '../utils/tagUrl';
import { buildLocalizedPath, getLanguageOption } from '../utils/i18nRouting';

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const { user, displayName, initials, logout } = useAuth();
  const { children } = useChildren();
  const { tags } = useTags();
  const { contacts } = useContacts();
  const { billing } = useBilling();
  const { t, i18n } = useTranslation();

  const activePlanKey = billing?.plan || 'free';
  const activeSubStatusKey = billing?.subscriptionStatus || 'active';
  const planLabel = t(`dashboard.planNames.${activePlanKey}`, {
    defaultValue: t('dashboard.planNames.free'),
  });
  const planStatusLabel = t(`dashboard.planStatuses.${activeSubStatusKey}`, {
    defaultValue: t('dashboard.planStatuses.active'),
  });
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
    { id: 'tags', path: '/dashboard/tags', label: t('dashboard.nav.tags'), icon: Tag, count: tags.length > 0 ? tags.length : undefined },
    { id: 'children', path: '/dashboard/children', label: t('dashboard.nav.children'), icon: Users, count: children.length > 0 ? children.length : undefined },
    { id: 'contacts', path: '/dashboard/contacts', label: t('dashboard.nav.contacts'), icon: PhoneCall, count: contacts.length > 0 ? contacts.length : undefined },
    { id: 'settings', path: '/dashboard/settings', label: t('dashboard.nav.settings'), icon: Settings },
    { id: 'support', path: '/dashboard/support', label: i18n.language === 'ar' ? 'الدعم والمساعدة' : 'Support', icon: LifeBuoy }
  ];

  const adminNavItems = user?.role === 'admin'
    ? [
        { id: 'admin-accounts', path: '/dashboard/admin/accounts', label: t('dashboard.nav.allAccounts'), icon: Building2, badge: t('dashboard.nav.adminBadge') },
        { id: 'admin-subscriptions', path: '/dashboard/admin/subscriptions', label: t('dashboard.nav.subscriptions'), icon: CreditCard, badge: t('dashboard.nav.adminBadge') }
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
        <div
          className="dash-sidebar-brand"
          onClick={() => {
            navigate('/dashboard');
            setMobileSidebarOpen(false);
          }}
        >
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

      {/* User Account Snippet */}
      <div className="dash-sidebar-account">
        <div className="dash-user-card">
          <div className="dash-user-avatar">{initials}</div>
          <div className="dash-user-info">
            <div className="dash-user-name">{displayName}</div>
            <div className="dash-user-plan">
              {planLabel} • {planStatusLabel}
            </div>
          </div>
        </div>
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

        {activePlanKey === 'free' && (
          <div
            style={{
              marginTop: 'auto',
              paddingTop: 16,
            }}
          >
            <div
              style={{
                background: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)',
                border: '1.5px solid #ddd6fe',
                borderRadius: 16,
                padding: '14px 14px 13px',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                <span
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 9,
                    background: '#582be8',
                    color: '#ffffff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Sparkles size={14} />
                </span>
                <span
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 800,
                    letterSpacing: '0.04em',
                    padding: '3px 8px',
                    borderRadius: 999,
                    background: '#dcfce7',
                    color: '#15803d',
                  }}
                >
                  {t('dashboard.upgradeCard.badge')}
                </span>
              </div>

              <div>
                <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#140d3a', marginBottom: 3 }}>
                  {t('dashboard.upgradeCard.title')}
                </div>
                <p style={{ margin: 0, fontSize: '0.76rem', color: '#595573', lineHeight: 1.45 }}>
                  {t('dashboard.upgradeCard.desc')}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  navigate('/dashboard/settings?tab=plan');
                  setMobileSidebarOpen(false);
                }}
                style={{
                  marginTop: 2,
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: 10,
                  border: 'none',
                  background: 'linear-gradient(135deg, #582be8 0%, #4b22ce 100%)',
                  color: '#ffffff',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  boxShadow: '0 4px 12px rgba(88, 43, 232, 0.25)',
                }}
              >
                <span>{t('dashboard.upgradeCard.cta')}</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}
      </nav>
    </aside>
  );
}
