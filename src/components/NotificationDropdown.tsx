import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Bell,
  MapPin,
  QrCode,
  Shield,
  CreditCard,
  Users,
  Baby,
  CheckCheck,
  RefreshCw,
  Trash2,
  Clock,
} from 'lucide-react';
import { useNotifications, type AccountNotification } from '../hooks/useNotifications';

function getNotificationIconMeta(type: string) {
  switch (type) {
    case 'gps':
      return { Icon: MapPin, color: '#dc2626', bg: '#fef2f2', border: '#fecaca' };
    case 'scan':
      return { Icon: QrCode, color: '#5832e5', bg: '#f5f3ff', border: '#ddd6fe' };
    case 'billing':
      return { Icon: CreditCard, color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' };
    case 'user':
      return { Icon: Users, color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' };
    case 'security':
      return { Icon: Shield, color: '#d97706', bg: '#fffbeb', border: '#fde68a' };
    case 'child':
      return { Icon: Baby, color: '#db2777', bg: '#fdf2f8', border: '#fbcfe8' };
    default:
      return { Icon: Bell, color: '#5832e5', bg: '#f5f3ff', border: '#e9d5ff' };
  }
}

export default function NotificationDropdown() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const isRtl = i18n.language === 'ar' || i18n.language === 'he';

  const {
    notifications,
    unreadCount,
    loading,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications();

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) {
      fetchNotifications(true);
    }
  };

  const handleItemClick = async (item: AccountNotification) => {
    if (!item.isRead) {
      await markAsRead(item.id);
    }
    if (item.link) {
      setOpen(false);
      navigate(item.link);
    }
  };

  const formatDate = (iso: string) => {
    try {
      const date = new Date(iso);
      const locale =
        i18n.language === 'ar'
          ? 'ar'
          : i18n.language === 'he'
            ? 'he-IL'
            : i18n.language === 'es'
              ? 'es'
              : i18n.language === 'fr'
                ? 'fr-FR'
                : 'en-US';
      return date.toLocaleString(locale, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      <button
        type="button"
        className="dash-bell-btn"
        onClick={handleToggle}
        aria-label={t('dashboard.notifications.title', 'Notifications')}
        aria-expanded={open}
        title={t('dashboard.notifications.title', 'Notifications')}
        style={open ? { borderColor: 'var(--brand-purple)', color: 'var(--brand-purple)' } : undefined}
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="dash-bell-count">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 10px)',
            ...(isRtl ? { left: 0 } : { right: 0 }),
            width: 'min(400px, calc(100vw - 24px))',
            background: '#ffffff',
            borderRadius: '16px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 20px 45px rgba(15, 23, 42, 0.14)',
            zIndex: 1000,
            overflow: 'hidden',
          }}
        >
          {/* Dropdown Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              padding: '14px 16px',
              borderBottom: '1px solid #f1f5f9',
              background: '#fcfcfd',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f172a' }}>
                {t('dashboard.notifications.title', 'Notifications')}
              </span>
              {unreadCount > 0 && (
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '999px',
                    background: '#f5f3ff',
                    color: '#5832e5',
                    border: '1px solid #ddd6fe',
                  }}
                >
                  {unreadCount} {t('dashboard.notifications.unread', 'Unread')}
                </span>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => markAllAsRead()}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    color: '#5832e5',
                    background: 'transparent',
                    border: 'none',
                    padding: '4px 8px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                  }}
                >
                  <CheckCheck size={14} />
                  <span>{t('dashboard.notifications.markAllRead', 'Mark all read')}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => fetchNotifications(false)}
                aria-label={t('dashboard.notifications.refreshAria', 'Refresh notifications')}
                title={t('dashboard.notifications.refreshAria', 'Refresh notifications')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '28px',
                  height: '28px',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  background: '#ffffff',
                  color: '#64748b',
                  cursor: 'pointer',
                }}
              >
                <RefreshCw size={13} className={loading ? 'spin' : undefined} />
              </button>
            </div>
          </div>

          {/* Notification List */}
          <div style={{ maxHeight: '420px', overflowY: 'auto' }}>
            {loading && notifications.length === 0 ? (
              <div style={{ padding: '36px 20px', textAlign: 'center', color: '#64748b', fontSize: '0.86rem' }}>
                {t('dashboard.notifications.loading', 'Loading notifications...')}
              </div>
            ) : notifications.length === 0 ? (
              <div style={{ padding: '40px 24px', textAlign: 'center' }}>
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '12px',
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    color: '#94a3b8',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '10px',
                  }}
                >
                  <Bell size={20} />
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a', marginBottom: '4px' }}>
                  {t('dashboard.notifications.emptyTitle', 'No notifications yet')}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#64748b', lineHeight: 1.5 }}>
                  {t('dashboard.notifications.emptyDesc', 'Tag scan alerts, account updates, and billing activity will appear here.')}
                </div>
              </div>
            ) : (
              notifications.map((item) => {
                const { Icon, color, bg, border } = getNotificationIconMeta(item.type);
                return (
                  <div
                    key={item.id}
                    onClick={() => handleItemClick(item)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleItemClick(item);
                      }
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px',
                      padding: '13px 16px',
                      borderBottom: '1px solid #f1f5f9',
                      background: item.isRead ? '#ffffff' : '#faf8ff',
                      cursor: 'pointer',
                      transition: 'background 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = item.isRead ? '#f8fafc' : '#f3eeff';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = item.isRead ? '#ffffff' : '#faf8ff';
                    }}
                  >
                    {/* Icon */}
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '10px',
                        background: bg,
                        border: `1px solid ${border}`,
                        color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        marginTop: '2px',
                      }}
                    >
                      <Icon size={17} />
                    </div>

                    {/* Content */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          justifyContent: 'space-between',
                          gap: '8px',
                          marginBottom: '3px',
                        }}
                      >
                        <div
                          style={{
                            fontWeight: item.isRead ? 600 : 700,
                            fontSize: '0.86rem',
                            color: item.isRead ? '#334155' : '#0f172a',
                            lineHeight: 1.35,
                          }}
                        >
                          {item.title}
                        </div>

                        {/* Status Badge */}
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            padding: '2px 7px',
                            borderRadius: '999px',
                            flexShrink: 0,
                            background: item.isRead ? '#f1f5f9' : '#ede9fe',
                            color: item.isRead ? '#64748b' : '#5832e5',
                          }}
                        >
                          {!item.isRead && (
                            <span
                              style={{
                                width: '6px',
                                height: '6px',
                                borderRadius: '50%',
                                background: '#5832e5',
                              }}
                            />
                          )}
                          {item.isRead
                            ? t('dashboard.notifications.read', 'Read')
                            : t('dashboard.notifications.unread', 'Unread')}
                        </span>
                      </div>

                      <div
                        style={{
                          fontSize: '0.8rem',
                          color: '#475569',
                          lineHeight: 1.45,
                          marginBottom: '6px',
                          wordBreak: 'break-word',
                        }}
                      >
                        {item.message}
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                        }}
                      >
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '0.72rem',
                            color: '#94a3b8',
                          }}
                        >
                          <Clock size={11} />
                          {formatDate(item.createdAt)}
                        </span>

                        <button
                          type="button"
                          aria-label={t('dashboard.notifications.deleteAria', 'Delete notification')}
                          title={t('dashboard.notifications.deleteAria', 'Delete notification')}
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteNotification(item.id);
                          }}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '24px',
                            height: '24px',
                            borderRadius: '6px',
                            border: 'none',
                            background: 'transparent',
                            color: '#94a3b8',
                            cursor: 'pointer',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.color = '#dc2626';
                            e.currentTarget.style.background = '#fef2f2';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.color = '#94a3b8';
                            e.currentTarget.style.background = 'transparent';
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
