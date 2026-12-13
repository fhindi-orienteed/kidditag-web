import {
  AlertTriangle,
  Bell,
  HeartPulse,
  LayoutDashboard,
  MapPin,
  Menu,
  PhoneCall,
  Radio,
  Search,
  Settings,
  Tag,
  Users
} from 'lucide-react';
import { useState } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { DashboardContextType } from '../pages/dashboard/context';
import { initialChildrenData } from '../pages/dashboard/mockData';
import type { ChildProfile } from '../types';
import Sidebar from '../components/Sidebar';
import HeaderDashboard from '../components/HeaderDashboard';
import { useAuth } from '../context/AuthContext';
import { extractLangFromPathname } from '../utils/i18nRouting';
import { useChildren } from '../hooks/useChildren';
import { useScans } from '../hooks/useScans';

interface DashboardLayoutProps {
  onOpenActivation?: () => void;
}

export default function DashboardLayout({ onOpenActivation }: DashboardLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  const [childrenData] = useState<Record<string, ChildProfile>>(initialChildrenData);
  const [selectedChild, setSelectedChild] = useState<string>('maya');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [lostModeActive, setLostModeActive] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [acknowledgedAlert, setAcknowledgedAlert] = useState(false);
  const { children } = useChildren();
  const { t } = useTranslation();
  const firstChild = children.length > 0 ? children[0] : null;
  const { scans } = useScans(firstChild?.id);
  const latestScan = scans.length > 0 ? scans[0] : null;

  const currentChild = childrenData[selectedChild] || childrenData.maya;

  const navItems = [
    { id: 'overview', path: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'tags', path: '/dashboard/tags', label: 'Smart Tags', icon: Tag, count: currentChild.tags.length },
    { id: 'children', path: '/dashboard/children', label: 'Children Profiles', icon: Users, count: children.length > 0 ? children.length : undefined },
    { id: 'map', path: '/dashboard/map', label: 'Live Scan Map', icon: MapPin, badge: 'Live' },
    { id: 'contacts', path: '/dashboard/contacts', label: 'Emergency Contacts', icon: PhoneCall },
    { id: 'medical', path: '/dashboard/medical', label: 'Medical & Allergy', icon: HeartPulse },
    { id: 'settings', path: '/dashboard/settings', label: 'Safety & Settings', icon: Settings }
  ];

  const getPageTitle = () => {
    if (location.pathname === '/dashboard/tags') return 'Smart Tags Manager';
    if (location.pathname === '/dashboard/children') return 'Child Profiles';
    if (location.pathname === '/dashboard/map') return 'Live GPS Scan Radar';
    if (location.pathname === '/dashboard/contacts') return 'Emergency Contacts';
    if (location.pathname === '/dashboard/medical') return 'Medical & Allergy Protocol';
    if (location.pathname === '/dashboard/settings') return 'Safety & Privacy Settings';
    return 'Caregiver Overview';
  };

  const contextValue: DashboardContextType = {
    selectedChild,
    setSelectedChild,
    currentChild,
    childrenData,
    searchQuery,
    setSearchQuery,
    lostModeActive,
    setLostModeActive,
    onOpenActivation
  };

  if (!isAuthenticated) {
    const urlLang = extractLangFromPathname(location.pathname);
    const loginPath = urlLang ? `/${urlLang}/auth/login` : '/auth/login';
    return <Navigate to={loginPath} replace />;
  }

  return (
    <div className="full-dashboard-app">
      {/* -----------------------------------------------------------
          LEFT SIDEBAR
          ----------------------------------------------------------- */}
      <Sidebar />

      {/* -----------------------------------------------------------
          MAIN CONTENT AREA
          ----------------------------------------------------------- */}
      <div className="dash-main-area">
        {/* Top App Bar */}
        <HeaderDashboard onOpenActivation={onOpenActivation} />

        {/* Scrollable View Content with Outlet */}
        <main className="dash-content-scroll">
          {/* Emergency Alert Banner */}
          {!acknowledgedAlert && latestScan && (
            <div className="dash-alert-strip">
              <div className="dash-alert-strip-left">
                <Radio size={20} className="dash-alert-pulse-icon" />
                <div>
                  <strong>{t('dashboard.liveTagScan')}</strong> {firstChild?.name || 'Your child'} (<code>{latestScan.tagCode}</code>) {t('dashboard.wasScannedAt')} <strong>{latestScan.locationName || 'Live GPS Coordinates'}</strong> ({new Date(latestScan.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}).
                </div>
              </div>
              <div className="dash-alert-strip-actions">
                <button
                  className="btn-primary"
                  style={{ padding: '6px 14px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 6 }}
                  onClick={() => navigate('/dashboard/map')}
                >
                  <MapPin size={14} />
                  <span>{t('dashboard.viewOnMap')}</span>
                </button>
                <button
                  className="dash-alert-dismiss"
                  onClick={() => setAcknowledgedAlert(true)}
                >
                  {t('dashboard.acknowledge')}
                </button>
              </div>
            </div>
          )}

          {/* Child Route View */}
          <Outlet context={contextValue} />
        </main>
      </div>
    </div>
  );
}
