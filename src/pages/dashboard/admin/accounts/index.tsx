import { useNavigate } from 'react-router-dom';
import { useTranslation, Trans } from 'react-i18next';
import {
  Building2,
  Search,
  RefreshCw,
  CheckCircle2,
  UserX,
  Clock,
  AlertCircle,
  Users,
  Baby,
  Tag as TagIcon,
  Calendar,
  ChevronRight
} from 'lucide-react';
import '@styles/pages/accounts.scss';
import { useAccounts } from '@/hooks/useAccounts';

export default function AdminAccountsPage() {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const navigate = useNavigate();
  const {
    accounts,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    filteredAccounts,
    stats,
    formatDate,
    fetchAccounts,
  } = useAccounts();

  return (
    <div className="admin-accounts-container">
      {/* Header */}
      <div className="admin-header-row">
        <div className="admin-title-group">
          <h1>
            <Building2 size={26} color="#6366f1" />
            {t('dashAdmin.accounts.title')}
            <span className="admin-title-badge">{t('dashAdmin.accounts.adminBadge')}</span>
          </h1>
          <p className="admin-subtitle">
            {t('dashAdmin.accounts.subtitle')}
          </p>
        </div>

        <button
          className="admin-btn-refresh"
          onClick={fetchAccounts}
          disabled={loading}
          title={t('dashAdmin.accounts.refreshTitle')}
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          <span>{t('dashAdmin.accounts.refresh')}</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div className="admin-stat-icon purple">
            <Building2 size={24} />
          </div>
          <div>
            <div className="admin-stat-value">{stats.total}</div>
            <div className="admin-stat-label">{t('dashAdmin.accounts.totalAccounts')}</div>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon green">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <div className="admin-stat-value">{stats.active}</div>
            <div className="admin-stat-label">{t('dashAdmin.accounts.activeAccounts')}</div>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon amber">
            <Clock size={24} />
          </div>
          <div>
            <div className="admin-stat-value">{stats.pending}</div>
            <div className="admin-stat-label">{t('dashAdmin.accounts.pendingVerification')}</div>
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="admin-error-box">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Search Toolbar */}
      <div className="admin-toolbar">
        <div className="admin-search-wrapper">
          <Search size={17} className="admin-search-icon" />
          <input
            type="text"
            className="admin-search-input"
            placeholder={t('dashAdmin.accounts.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
          <Trans
            i18nKey="dashAdmin.accounts.showingCount"
            values={{ filtered: filteredAccounts.length, total: accounts.length }}
            components={{ strong: <strong /> }}
          />
        </div>
      </div>

      {/* Accounts Table Card */}
      <div className="admin-table-card">
        {loading ? (
          <div className="admin-state-box">
            <RefreshCw size={30} className="animate-spin" color="#6366f1" />
            <p>{t('dashAdmin.accounts.loading')}</p>
          </div>
        ) : filteredAccounts.length === 0 ? (
          <div className="admin-state-box">
            <Building2 size={36} color="#94a3b8" />
            <p>{t('dashAdmin.accounts.empty')}</p>
          </div>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t('dashAdmin.accounts.headers.accountId')}</th>
                  <th>{t('dashAdmin.accounts.headers.accountName')}</th>
                  <th>{t('dashAdmin.accounts.headers.status')}</th>
                  <th>{t('dashAdmin.accounts.headers.primaryCaregivers')}</th>
                  <th>{t('dashAdmin.accounts.headers.users')}</th>
                  <th>{isArabic ? 'الأطفال' : 'Children'}</th>
                  <th>{t('dashAdmin.accounts.headers.tags')}</th>
                  <th>{t('dashAdmin.accounts.headers.registeredDate')}</th>
                  <th style={{ textAlign: 'right' }}>{t('dashAdmin.accounts.headers.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {filteredAccounts.map((acc) => (
                  <tr
                    key={acc.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/dashboard/admin/accounts/${acc.id}`)}
                  >
                    <td>
                      <span className="account-id-badge">#{acc.id}</span>
                    </td>
                    <td className="account-name-cell">
                      {acc.name || t('dashAdmin.accounts.unnamedAccount')}
                    </td>
                    <td>
                      <span className={`status-badge ${acc.status?.toLowerCase()}`}>
                        {acc.status === 'active' && <CheckCircle2 size={12} />}
                        {acc.status === 'pending' && <Clock size={12} />}
                        {acc.status === 'disabled' && <UserX size={12} />}
                        {acc.status ? t(`dashAdmin.status.${acc.status.toLowerCase()}`, { defaultValue: acc.status }) : t('dashAdmin.status.unknown')}
                      </span>
                    </td>
                    <td>
                      {(() => {
                        const allUsers = acc.users || [];
                        const owners = allUsers.filter(
                          (u) => u.role === 'account_owner' || u.role === 'admin'
                        );
                        const displayedUsers =
                          owners.length > 0 ? owners : allUsers.slice(0, 1);

                        return displayedUsers.length > 0 ? (
                          displayedUsers.map((u) => (
                            <div key={u.id} className="account-user-item">
                              <span className="account-user-name">
                                {u.name || u.userName}
                                {(u.role === 'admin' || u.role === 'account_owner') && (
                                  <span
                                    style={{
                                      marginLeft: 6,
                                      fontSize: '0.7rem',
                                      background: u.role === 'admin' ? '#ede9fe' : '#dbeafe',
                                      color: u.role === 'admin' ? '#6d28d9' : '#1d4ed8',
                                      padding: '1px 5px',
                                      borderRadius: 4
                                    }}
                                  >
                                    {t(`dashAdmin.roles.${u.role}`)}
                                  </span>
                                )}
                              </span>
                              <span className="account-user-email">
                                {u.email || u.userName}
                              </span>
                            </div>
                          ))
                        ) : (
                          <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
                            {t('dashAdmin.accounts.noUsersLinked')}
                          </span>
                        );
                      })()}
                    </td>
                    <td>
                      <span className="count-pill">
                        <Users size={12} style={{ display: 'inline', marginRight: 4 }} />
                        {acc._count?.users ?? acc.users?.length ?? 0}
                      </span>
                    </td>
                    <td>
                      <span className="count-pill">
                        <Baby size={12} style={{ display: 'inline', marginRight: 4 }} />
                        {acc._count?.children ?? 0}
                      </span>
                    </td>
                    <td>
                      <span className="count-pill">
                        <TagIcon size={12} style={{ display: 'inline', marginRight: 4 }} />
                        {acc._count?.tags ?? 0}
                      </span>
                    </td>
                    <td>
                      <span style={{ color: '#64748b', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Calendar size={13} />
                        {formatDate(acc.createdAt)}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        className="admin-btn-view"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/dashboard/admin/accounts/${acc.id}`);
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          padding: '6px 12px',
                          background: '#f1f5f9',
                          color: '#4338ca',
                          border: '1px solid #e0e7ff',
                          borderRadius: 6,
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        <span>{t('dashAdmin.accounts.manageBtn')}</span>
                        <ChevronRight size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
