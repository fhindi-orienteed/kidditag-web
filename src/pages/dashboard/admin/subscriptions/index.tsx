import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  CreditCard,
  Search,
  RefreshCw,
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  Pencil,
  ChevronRight,
  Sparkles,
  Users,
  X,
  AlertCircle,
  Calendar,
} from 'lucide-react';
import api from '../../../../services/api';
import '@styles/pages/accounts.scss';

type PlanId = 'free' | 'family' | 'advance';
type BillingCycle = 'monthly' | 'yearly';
type SubStatus = 'active' | 'trialing' | 'past_due' | 'canceled';

interface SubscriptionOwner {
  id: number;
  name: string | null;
  firstName?: string | null;
  lastName?: string | null;
  email: string | null;
  userName: string;
  role: string;
}

interface AdminSubscriptionItem {
  id: number;
  name: string | null;
  status: string;
  plan: PlanId;
  billingCycle: BillingCycle;
  subscriptionStatus: SubStatus;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  stripePriceId: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  createdAt: string;
  updatedAt: string;
  owner: SubscriptionOwner | null;
  _count: {
    users: number;
    tags: number;
    children: number;
  };
}

interface SubscriptionSummary {
  totalAccounts: number;
  paidCount: number;
  freeCount: number;
  familyCount: number;
  advanceCount: number;
  pastDueCount: number;
  cancelingCount: number;
}

export default function AdminSubscriptionsPage() {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const navigate = useNavigate();

  const [items, setItems] = useState<AdminSubscriptionItem[]>([]);
  const [summary, setSummary] = useState<SubscriptionSummary>({
    totalAccounts: 0,
    paidCount: 0,
    freeCount: 0,
    familyCount: 0,
    advanceCount: 0,
    pastDueCount: 0,
    cancelingCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [planFilter, setPlanFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Syncing per-row
  const [syncingId, setSyncingId] = useState<number | null>(null);

  // Edit Subscription Modal
  const [editingItem, setEditingItem] = useState<AdminSubscriptionItem | null>(null);
  const [editPlan, setEditPlan] = useState<PlanId>('free');
  const [editCycle, setEditCycle] = useState<BillingCycle>('yearly');
  const [editStatus, setEditStatus] = useState<SubStatus>('active');
  const [editPeriodEnd, setEditPeriodEnd] = useState('');
  const [editCancelAtEnd, setEditCancelAtEnd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const fetchSubscriptions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/admin/subscriptions');
      const payload = res.data?.data ?? res.data;
      setItems(Array.isArray(payload?.items) ? payload.items : []);
      if (payload?.summary) {
        setSummary(payload.summary);
      }
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          t('dashAdmin.subscriptions.errLoad')
      );
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchSubscriptions();
  }, [fetchSubscriptions]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 4000);
  };

  const openEditModal = (item: AdminSubscriptionItem) => {
    setEditingItem(item);
    setEditPlan(item.plan || 'free');
    setEditCycle(item.billingCycle || 'yearly');
    setEditStatus(item.subscriptionStatus || 'active');
    setEditPeriodEnd(
      item.currentPeriodEnd ? new Date(item.currentPeriodEnd).toISOString().slice(0, 10) : ''
    );
    setEditCancelAtEnd(Boolean(item.cancelAtPeriodEnd));
    setModalError(null);
  };

  const closeEditModal = () => {
    setEditingItem(null);
    setModalError(null);
  };

  const handleSaveSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    try {
      setSaving(true);
      setModalError(null);

      await api.patch(`/admin/subscriptions/${editingItem.id}`, {
        plan: editPlan,
        billingCycle: editCycle,
        subscriptionStatus: editStatus,
        currentPeriodEnd:
          editPlan === 'free'
            ? null
            : editPeriodEnd
              ? new Date(editPeriodEnd).toISOString()
              : null,
        cancelAtPeriodEnd: editPlan === 'free' ? false : editCancelAtEnd,
      });

      const updatedId = editingItem.id;
      closeEditModal();
      showNotice(t('dashAdmin.subscriptions.updatedNotice', { id: updatedId }));
      await fetchSubscriptions();
    } catch (err: any) {
      setModalError(
        err?.response?.data?.message ||
          err?.message ||
          t('dashAdmin.subscriptions.errUpdate')
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSyncFromStripe = async (item: AdminSubscriptionItem) => {
    try {
      setSyncingId(item.id);
      setError(null);
      await api.post(`/admin/subscriptions/${item.id}/sync`);
      showNotice(t('dashAdmin.subscriptions.syncedNotice', { id: item.id }));
      await fetchSubscriptions();
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          t('dashAdmin.subscriptions.errSync')
      );
    } finally {
      setSyncingId(null);
    }
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (planFilter !== 'all' && item.plan !== planFilter) return false;
      if (statusFilter !== 'all' && item.subscriptionStatus !== statusFilter) return false;
      if (!q) return true;
      const inName = (item.name || '').toLowerCase().includes(q);
      const inId = String(item.id).includes(q);
      const inOwner =
        (item.owner?.name || '').toLowerCase().includes(q) ||
        (item.owner?.email || '').toLowerCase().includes(q);
      const inStripe =
        (item.stripeCustomerId || '').toLowerCase().includes(q) ||
        (item.stripeSubscriptionId || '').toLowerCase().includes(q);
      return inName || inId || inOwner || inStripe;
    });
  }, [items, searchQuery, planFilter, statusFilter]);

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '—';
    try {
      return new Date(dateStr).toLocaleDateString(isArabic ? 'ar-EG' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const renderPlanBadge = (plan: PlanId) => {
    const map: Record<PlanId, { bg: string; color: string }> = {
      free: { bg: '#f1f5f9', color: '#475569' },
      family: { bg: '#ede9fe', color: '#582be8' },
      advance: { bg: '#fef3c7', color: '#b45309' },
    };
    const cfg = map[plan] || map.free;
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '5px',
          padding: '4px 10px',
          borderRadius: '999px',
          fontSize: '0.76rem',
          fontWeight: 700,
          background: cfg.bg,
          color: cfg.color,
        }}
      >
        {plan !== 'free' && <Sparkles size={11} />}
        {t(`dashAdmin.subscriptions.plans.${plan}`, { defaultValue: plan })}
      </span>
    );
  };

  const renderStatusBadge = (status: SubStatus, cancelAtPeriodEnd: boolean) => {
    const map: Record<SubStatus, { bg: string; color: string; icon: React.ReactNode }> = {
      active: { bg: '#ecfdf5', color: '#059669', icon: <CheckCircle2 size={12} /> },
      trialing: { bg: '#eff6ff', color: '#2563eb', icon: <Clock size={12} /> },
      past_due: { bg: '#fffbeb', color: '#d97706', icon: <AlertTriangle size={12} /> },
      canceled: { bg: '#fef2f2', color: '#dc2626', icon: <XCircle size={12} /> },
    };
    const cfg = map[status] || map.active;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', alignItems: 'flex-start' }}>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '4px 10px',
            borderRadius: '999px',
            fontSize: '0.76rem',
            fontWeight: 700,
            background: cfg.bg,
            color: cfg.color,
          }}
        >
          {cfg.icon}
          {t(`dashAdmin.subscriptions.statuses.${status}`, { defaultValue: status })}
        </span>
        {cancelAtPeriodEnd && (
          <span style={{ fontSize: '0.7rem', color: '#d97706', fontWeight: 600 }}>
            {t('dashAdmin.subscriptions.statuses.cancelsAtPeriodEnd')}
          </span>
        )}
      </div>
    );
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '10px',
    border: '1.5px solid #e2e8f0',
    background: '#fcfbfe',
    fontSize: '0.9rem',
    outline: 'none',
    boxSizing: 'border-box',
  };

  return (
    <div className="admin-accounts-container">
      {/* Header */}
      <div className="admin-header-row">
        <div className="admin-title-group">
          <h1>
            <CreditCard size={26} color="#6366f1" />
            {t('dashAdmin.subscriptions.title')}
            <span className="admin-badge">{t('dashAdmin.subscriptions.adminBadge')}</span>
          </h1>
          <p>{t('dashAdmin.subscriptions.subtitle')}</p>
        </div>

        <button
          className="admin-btn-refresh"
          onClick={fetchSubscriptions}
          disabled={loading}
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          <span>{t('dashAdmin.subscriptions.refresh')}</span>
        </button>
      </div>

      {/* Summary Stats */}
      <div className="admin-stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))' }}>
        <div className="admin-stat-card">
          <div className="admin-stat-icon purple">
            <Users size={22} />
          </div>
          <div>
            <div className="admin-stat-value">{summary.totalAccounts}</div>
            <div className="admin-stat-label">{t('dashAdmin.subscriptions.stats.totalAccounts')}</div>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon green">
            <Sparkles size={22} />
          </div>
          <div>
            <div className="admin-stat-value">{summary.paidCount}</div>
            <div className="admin-stat-label">
              {t('dashAdmin.subscriptions.stats.paidPlans', {
                family: summary.familyCount,
                advance: summary.advanceCount,
              })}
            </div>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon" style={{ background: '#f1f5f9', color: '#475569' }}>
            <CreditCard size={22} />
          </div>
          <div>
            <div className="admin-stat-value">{summary.freeCount}</div>
            <div className="admin-stat-label">{t('dashAdmin.subscriptions.stats.freePlan')}</div>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon amber">
            <AlertTriangle size={22} />
          </div>
          <div>
            <div className="admin-stat-value">{summary.pastDueCount + summary.cancelingCount}</div>
            <div className="admin-stat-label">{t('dashAdmin.subscriptions.stats.pastDueCanceling')}</div>
          </div>
        </div>
      </div>

      {/* Notices */}
      {notice && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            background: '#f0fdf4',
            border: '1px solid #bbf7d0',
            color: '#166534',
            borderRadius: '12px',
            padding: '12px 16px',
            fontSize: '0.88rem',
            fontWeight: 600,
            marginBottom: '16px',
          }}
        >
          <CheckCircle2 size={18} />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div className="admin-error-box">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Search & Filters */}
      <div className="admin-toolbar" style={{ flexWrap: 'wrap', gap: '12px' }}>
        <div className="admin-search-wrapper" style={{ flex: '1 1 260px' }}>
          <Search size={17} className="admin-search-icon" />
          <input
            type="text"
            className="admin-search-input"
            placeholder={t('dashAdmin.subscriptions.filters.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <select
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius: '10px',
              border: '1px solid #e2e8f0',
              background: '#ffffff',
              fontSize: '0.84rem',
              fontWeight: 600,
              color: '#334155',
            }}
          >
            <option value="all">{t('dashAdmin.subscriptions.filters.allPlans')}</option>
            <option value="free">{t('dashAdmin.subscriptions.plans.free')}</option>
            <option value="family">{t('dashAdmin.subscriptions.plans.family')}</option>
            <option value="advance">{t('dashAdmin.subscriptions.plans.advance')}</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius: '10px',
              border: '1px solid #e2e8f0',
              background: '#ffffff',
              fontSize: '0.84rem',
              fontWeight: 600,
              color: '#334155',
            }}
          >
            <option value="all">{t('dashAdmin.subscriptions.filters.allStatuses')}</option>
            <option value="active">{t('dashAdmin.subscriptions.statuses.active')}</option>
            <option value="trialing">{t('dashAdmin.subscriptions.statuses.trialing')}</option>
            <option value="past_due">{t('dashAdmin.subscriptions.statuses.past_due')}</option>
            <option value="canceled">{t('dashAdmin.subscriptions.statuses.canceled')}</option>
          </select>

          <div style={{ fontSize: '0.84rem', color: '#64748b' }}>
            {t('dashAdmin.subscriptions.filters.showingCount', {
              filtered: filteredItems.length,
              total: items.length,
            })}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="admin-table-card">
        {loading ? (
          <div className="admin-state-box">
            <RefreshCw size={32} className="animate-spin" color="#6366f1" />
            <p>{t('dashAdmin.subscriptions.loading')}</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="admin-state-box">
            <CreditCard size={36} color="#94a3b8" />
            <p>{t('dashAdmin.subscriptions.empty')}</p>
          </div>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t('dashAdmin.subscriptions.headers.account')}</th>
                  <th>{t('dashAdmin.subscriptions.headers.plan')}</th>
                  <th>{t('dashAdmin.subscriptions.headers.billingCycle')}</th>
                  <th>{t('dashAdmin.subscriptions.headers.status')}</th>
                  <th>{t('dashAdmin.subscriptions.headers.periodEnd')}</th>
                  <th>{t('dashAdmin.subscriptions.headers.stripe')}</th>
                  <th style={{ textAlign: 'right' }}>{t('dashAdmin.subscriptions.headers.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => {
                  const hasStripe = Boolean(item.stripeCustomerId || item.stripeSubscriptionId);
                  const isSyncing = syncingId === item.id;

                  return (
                    <tr key={item.id}>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span className="account-id-badge">#{item.id}</span>
                            <span style={{ fontWeight: 700, color: '#0f172a' }}>
                              {item.name || t('dashAdmin.subscriptions.unnamedAccount')}
                            </span>
                          </div>
                          {item.owner && (
                            <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                              {item.owner.email || item.owner.userName}
                            </span>
                          )}
                        </div>
                      </td>

                      <td>{renderPlanBadge(item.plan)}</td>

                      <td style={{ color: '#475569', fontSize: '0.84rem' }}>
                        {item.plan === 'free'
                          ? '—'
                          : t(`dashAdmin.subscriptions.cycles.${item.billingCycle}`, {
                              defaultValue: item.billingCycle,
                            })}
                      </td>

                      <td>{renderStatusBadge(item.subscriptionStatus, item.cancelAtPeriodEnd)}</td>

                      <td style={{ color: '#64748b', fontSize: '0.84rem' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                          <Calendar size={13} />
                          {formatDate(item.currentPeriodEnd)}
                        </span>
                      </td>

                      <td>
                        {hasStripe ? (
                          <span
                            title={`Customer: ${item.stripeCustomerId || '—'}\nSubscription: ${item.stripeSubscriptionId || '—'}`}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '3px 8px',
                              borderRadius: '6px',
                              fontSize: '0.74rem',
                              fontWeight: 700,
                              background: '#eef2ff',
                              color: '#4338ca',
                            }}
                          >
                            {t('dashAdmin.subscriptions.stripeLinked')}
                          </span>
                        ) : (
                          <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                            {t('dashAdmin.subscriptions.stripeManual')}
                          </span>
                        )}
                      </td>

                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            title={t('dashAdmin.subscriptions.editTitle')}
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '8px',
                              border: '1px solid #e2e8f0',
                              background: '#ffffff',
                              color: '#582be8',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                            }}
                          >
                            <Pencil size={14} />
                          </button>

                          {hasStripe && (
                            <button
                              type="button"
                              disabled={isSyncing}
                              onClick={() => handleSyncFromStripe(item)}
                              title={t('dashAdmin.subscriptions.syncTitle')}
                              style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '8px',
                                border: '1px solid #e2e8f0',
                                background: '#ffffff',
                                color: '#475569',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: isSyncing ? 'not-allowed' : 'pointer',
                              }}
                            >
                              <RefreshCw size={14} className={isSyncing ? 'animate-spin' : ''} />
                            </button>
                          )}

                          <button
                            type="button"
                            className="btn-manage"
                            onClick={() => navigate(`/dashboard/admin/accounts/${item.id}`)}
                          >
                            <span>{t('dashAdmin.subscriptions.accountBtn')}</span>
                            <ChevronRight size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Subscription Modal */}
      {editingItem && (
        <div className="modal-overlay" onClick={closeEditModal}>
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '460px',
              borderRadius: '20px',
              border: '1.5px solid #ede9fe',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '18px 22px 14px',
                borderBottom: '1px solid #f1f5f9',
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 800, color: '#140d3a' }}>
                  {t('dashAdmin.subscriptions.modal.title')}
                </h3>
                <p style={{ margin: '3px 0 0', fontSize: '0.8rem', color: '#64748b' }}>
                  #{editingItem.id} · {editingItem.name || t('dashAdmin.subscriptions.unnamedAccount')}
                </p>
              </div>
              <button
                type="button"
                onClick={closeEditModal}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748b',
                  cursor: 'pointer',
                  padding: '4px',
                }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveSubscription}>
              <div style={{ padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {modalError && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      background: '#fef2f2',
                      border: '1px solid #fecaca',
                      color: '#991b1b',
                      borderRadius: '10px',
                      padding: '10px 12px',
                      fontSize: '0.84rem',
                    }}
                  >
                    <AlertCircle size={15} />
                    <span>{modalError}</span>
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#1e293b', marginBottom: '6px' }}>
                      {t('dashAdmin.subscriptions.modal.planLabel')}
                    </label>
                    <select
                      style={inputStyle}
                      value={editPlan}
                      onChange={(e) => setEditPlan(e.target.value as PlanId)}
                    >
                      <option value="free">{t('dashAdmin.subscriptions.plans.free')}</option>
                      <option value="family">{t('dashAdmin.subscriptions.plans.family')}</option>
                      <option value="advance">{t('dashAdmin.subscriptions.plans.advance')}</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#1e293b', marginBottom: '6px' }}>
                      {t('dashAdmin.subscriptions.modal.billingCycleLabel')}
                    </label>
                    <select
                      style={inputStyle}
                      value={editCycle}
                      disabled={editPlan === 'free'}
                      onChange={(e) => setEditCycle(e.target.value as BillingCycle)}
                    >
                      <option value="monthly">{t('dashAdmin.subscriptions.cycles.monthly')}</option>
                      <option value="yearly">{t('dashAdmin.subscriptions.cycles.yearly')}</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#1e293b', marginBottom: '6px' }}>
                      {t('dashAdmin.subscriptions.modal.statusLabel')}
                    </label>
                    <select
                      style={inputStyle}
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as SubStatus)}
                    >
                      <option value="active">{t('dashAdmin.subscriptions.statuses.active')}</option>
                      <option value="trialing">{t('dashAdmin.subscriptions.statuses.trialing')}</option>
                      <option value="past_due">{t('dashAdmin.subscriptions.statuses.past_due')}</option>
                      <option value="canceled">{t('dashAdmin.subscriptions.statuses.canceled')}</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#1e293b', marginBottom: '6px' }}>
                      {t('dashAdmin.subscriptions.modal.periodEndLabel')}
                    </label>
                    <input
                      type="date"
                      style={inputStyle}
                      value={editPeriodEnd}
                      disabled={editPlan === 'free'}
                      onChange={(e) => setEditPeriodEnd(e.target.value)}
                    />
                  </div>
                </div>

                {editPlan !== 'free' && (
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '9px',
                      fontSize: '0.84rem',
                      color: '#334155',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={editCancelAtEnd}
                      onChange={(e) => setEditCancelAtEnd(e.target.checked)}
                    />
                    <span>{t('dashAdmin.subscriptions.modal.cancelAtPeriodEnd')}</span>
                  </label>
                )}
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '10px',
                  padding: '14px 22px 18px',
                  borderTop: '1px solid #f1f5f9',
                }}
              >
                <button
                  type="button"
                  onClick={closeEditModal}
                  disabled={saving}
                  style={{
                    padding: '9px 16px',
                    borderRadius: '10px',
                    border: '1.5px solid #e2e8f0',
                    background: '#ffffff',
                    color: '#475569',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {t('dashAdmin.subscriptions.modal.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    padding: '9px 18px',
                    borderRadius: '10px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #582be8 0%, #4b22ce 100%)',
                    color: '#ffffff',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    cursor: saving ? 'not-allowed' : 'pointer',
                  }}
                >
                  {saving && <RefreshCw size={14} className="animate-spin" />}
                  <span>
                    {saving
                      ? t('dashAdmin.subscriptions.modal.saving')
                      : t('dashAdmin.subscriptions.modal.saveChanges')}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
