import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Plus,
  RefreshCw,
  Shield,
  Tag as TagIcon,
  Trash2,
  UserCheck,
  UserX,
  Users,
  X,
  AlertCircle,
  Mail,
  Pencil,
  CreditCard,
  Sparkles,
  Baby,
  Power,
  Activity,
} from 'lucide-react';
import api from '../../../../../services/api';
import '@styles/pages/account-details.scss';

type PlanId = 'free' | 'family' | 'advance';
type BillingCycle = 'monthly' | 'yearly';
type SubStatus = 'active' | 'trialing' | 'past_due' | 'canceled';

interface UserItem {
  id: number;
  name: string | null;
  firstName?: string | null;
  lastName?: string | null;
  userName: string;
  email: string | null;
  phoneNumber?: string | null;
  mobileNumber?: string | null;
  role: string;
  status: string;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ChildItem {
  id: number;
  name: string;
  firstName?: string | null;
  lastName?: string | null;
  dateOfBirth: string;
  gender?: string | null;
  bloodType?: string | null;
  allergies?: string | null;
  allergySeverity?: string | null;
  photoUrl?: string | null;
  createdAt: string;
  _count?: {
    tags: number;
    contactLinks: number;
    scans: number;
  };
}

interface TagItem {
  id: number;
  tagCode?: string;
  code?: string;
  isActive?: boolean;
  status?: string;
  technologies?: string | null;
  createdAt?: string;
  child?: {
    id: number;
    name: string;
    firstName?: string | null;
    lastName?: string | null;
  } | null;
  scans?: Array<{
    createdAt: string;
    locationName?: string | null;
  }>;
  _count?: {
    scans: number;
  };
}

interface SubscriptionHistoryItem {
  id: number;
  plan: PlanId;
  billingCycle: BillingCycle;
  status: string;
  isCurrent: boolean;
  startedAt: string;
  endedAt?: string | null;
  currentPeriodEnd?: string | null;
  changeReason?: string | null;
}

interface AccountDetails {
  id: number;
  name: string | null;
  status: string;
  plan?: PlanId;
  billingCycle?: BillingCycle;
  subscriptionStatus?: SubStatus;
  stripeCustomerId?: string | null;
  stripeSubscriptionId?: string | null;
  currentPeriodEnd?: string | null;
  cancelAtPeriodEnd?: boolean;
  subscriptionHistory?: SubscriptionHistoryItem[];
  createdAt: string;
  updatedAt: string;
  users: UserItem[];
  children?: ChildItem[];
  tags: TagItem[];
  _count: {
    users: number;
    tags: number;
    children?: number;
    contacts?: number;
  };
}

const PLAN_LIMITS: Record<PlanId, { children: number | null; tags: number | null; contacts: number | null }> = {
  free: { children: 1, tags: 1, contacts: 2 },
  family: { children: 4, tags: 8, contacts: 10 },
  advance: { children: null, tags: null, contacts: null },
};

export default function AdminAccountDetailsPage() {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [account, setAccount] = useState<AccountDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Add User Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newUserFirstName, setNewUserFirstName] = useState('');
  const [newUserLastName, setNewUserLastName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [newUserMobile, setNewUserMobile] = useState('');
  const [newUserRole, setNewUserRole] = useState('account_user');
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Edit Account Modal State
  const [isEditAccountOpen, setIsEditAccountOpen] = useState(false);
  const [editAccountName, setEditAccountName] = useState('');
  const [editAccountStatus, setEditAccountStatus] = useState('active');
  const [accountActionLoading, setAccountActionLoading] = useState(false);

  // Manage Subscription Modal State
  const [isSubModalOpen, setIsSubModalOpen] = useState(false);
  const [editPlan, setEditPlan] = useState<PlanId>('free');
  const [editCycle, setEditCycle] = useState<BillingCycle>('yearly');
  const [editSubStatus, setEditSubStatus] = useState<SubStatus>('active');
  const [editPeriodEnd, setEditPeriodEnd] = useState('');
  const [editCancelAtEnd, setEditCancelAtEnd] = useState(false);
  const [subSaving, setSubSaving] = useState(false);
  const [subSyncing, setSubSyncing] = useState(false);
  const [subError, setSubError] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 4000);
  };

  const fetchAccountDetails = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const response = await api.get(`/admin/accounts/${id}`);
      const data = response.data?.data || response.data;
      setAccount(data);
    } catch (err: any) {
      console.error('Failed to load account details:', err);
      setError(err?.response?.data?.message || err?.message || t('dashAdmin.details.errLoad'));
    } finally {
      setLoading(false);
    }
  }, [id, t]);

  useEffect(() => {
    fetchAccountDetails();
  }, [fetchAccountDetails]);

  // Account Management Actions
  const openEditAccountModal = () => {
    if (!account) return;
    setEditAccountName(account.name || '');
    setEditAccountStatus(account.status || 'active');
    setIsEditAccountOpen(true);
  };

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!account || !editAccountName.trim()) return;
    try {
      setAccountActionLoading(true);
      setError(null);
      await api.patch(`/admin/accounts/${account.id}`, {
        name: editAccountName.trim(),
        status: editAccountStatus,
      });
      setIsEditAccountOpen(false);
      showNotice(t('dashAdmin.details.accountUpdatedNotice'));
      await fetchAccountDetails();
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || t('dashAdmin.details.errUpdateAccount'));
    } finally {
      setAccountActionLoading(false);
    }
  };

  const handleToggleAccountStatus = async () => {
    if (!account) return;
    const isDisabled = account.status === 'disabled';
    const nextStatus = isDisabled ? 'active' : 'disabled';
    const msg = isDisabled
      ? t('dashAdmin.details.confirmEnableAccount', { name: account.name || `#${account.id}` })
      : t('dashAdmin.details.confirmDisableAccount', { name: account.name || `#${account.id}` });
    if (!window.confirm(msg)) return;

    try {
      setAccountActionLoading(true);
      await api.patch(`/admin/accounts/${account.id}`, { status: nextStatus });
      showNotice(t('dashAdmin.details.accountUpdatedNotice'));
      await fetchAccountDetails();
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || t('dashAdmin.details.errUpdateAccount'));
    } finally {
      setAccountActionLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!account) return;
    const msg = t('dashAdmin.details.confirmDeleteAccount', { name: account.name || `#${account.id}` });
    if (!window.confirm(msg)) return;

    try {
      setAccountActionLoading(true);
      await api.delete(`/admin/accounts/${account.id}`);
      navigate('/dashboard/admin/accounts');
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || t('dashAdmin.details.errDeleteAccount'));
      setAccountActionLoading(false);
    }
  };

  // Subscription Actions
  const openSubModal = () => {
    if (!account) return;
    setEditPlan((account.plan || 'free') as PlanId);
    setEditCycle((account.billingCycle || 'yearly') as BillingCycle);
    setEditSubStatus((account.subscriptionStatus || 'active') as SubStatus);
    setEditPeriodEnd(
      account.currentPeriodEnd ? new Date(account.currentPeriodEnd).toISOString().slice(0, 10) : ''
    );
    setEditCancelAtEnd(Boolean(account.cancelAtPeriodEnd));
    setSubError(null);
    setIsSubModalOpen(true);
  };

  const handleSaveSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!account) return;
    try {
      setSubSaving(true);
      setSubError(null);
      await api.patch(`/admin/subscriptions/${account.id}`, {
        plan: editPlan,
        billingCycle: editCycle,
        subscriptionStatus: editSubStatus,
        currentPeriodEnd:
          editPlan === 'free'
            ? null
            : editPeriodEnd
              ? new Date(editPeriodEnd).toISOString()
              : null,
        cancelAtPeriodEnd: editPlan === 'free' ? false : editCancelAtEnd,
      });
      setIsSubModalOpen(false);
      showNotice(t('dashAdmin.subscriptions.updatedNotice', { id: account.id }));
      await fetchAccountDetails();
    } catch (err: any) {
      setSubError(err?.response?.data?.message || err?.message || t('dashAdmin.subscriptions.errUpdate'));
    } finally {
      setSubSaving(false);
    }
  };

  const handleSyncStripe = async () => {
    if (!account) return;
    try {
      setSubSyncing(true);
      setError(null);
      await api.post(`/admin/subscriptions/${account.id}/sync`);
      showNotice(t('dashAdmin.subscriptions.syncedNotice', { id: account.id }));
      await fetchAccountDetails();
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || t('dashAdmin.subscriptions.errSync'));
    } finally {
      setSubSyncing(false);
    }
  };

  // Handle Add New User
  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserFirstName.trim() || !newUserLastName.trim()) {
      setFormError(t('dashAdmin.details.errNameRequired'));
      return;
    }
    if (!newUserEmail.trim()) {
      setFormError(t('dashAdmin.details.errEmailRequired'));
      return;
    }

    try {
      setFormSubmitting(true);
      setFormError(null);

      await api.post(`/admin/accounts/${id}/users`, {
        firstName: newUserFirstName.trim(),
        lastName: newUserLastName.trim(),
        email: newUserEmail.trim(),
        phoneNumber: newUserPhone.trim() || undefined,
        mobileNumber: newUserMobile.trim() || undefined,
        role: newUserRole,
      });

      setNewUserFirstName('');
      setNewUserLastName('');
      setNewUserEmail('');
      setNewUserPhone('');
      setNewUserMobile('');
      setNewUserRole('account_user');
      setIsModalOpen(false);

      await fetchAccountDetails();
    } catch (err: any) {
      console.error('Failed to add user:', err);
      setFormError(err?.response?.data?.message || err?.message || t('dashAdmin.details.errAddUser'));
    } finally {
      setFormSubmitting(false);
    }
  };

  // Handle Toggle User Status
  const handleToggleStatus = async (user: UserItem) => {
    const newStatus = user.status === 'disabled' ? 'active' : 'disabled';
    const userLabel = user.name || user.email;
    const confirmMsg = user.status === 'disabled'
      ? t('dashAdmin.details.confirmEnableUser', { user: userLabel })
      : t('dashAdmin.details.confirmDisableUser', { user: userLabel });

    if (!window.confirm(confirmMsg)) return;

    try {
      await api.patch(`/admin/accounts/${id}/users/${user.id}/status`, {
        status: newStatus,
      });
      await fetchAccountDetails();
    } catch (err: any) {
      console.error('Failed to update user status:', err);
      alert(err?.response?.data?.message || t('dashAdmin.details.errUpdateStatus'));
    }
  };

  // Handle Delete User
  const handleDeleteUser = async (user: UserItem) => {
    if (!window.confirm(t('dashAdmin.details.confirmDeleteUser', { user: user.name || user.email }))) {
      return;
    }

    try {
      await api.delete(`/admin/accounts/${id}/users/${user.id}`);
      await fetchAccountDetails();
    } catch (err: any) {
      console.error('Failed to delete user:', err);
      alert(err?.response?.data?.message || t('dashAdmin.details.errDeleteUser'));
    }
  };

  const formatDate = (dateStr?: string | null) => {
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

  const getAge = (dob?: string | null) => {
    if (!dob) return null;
    const birth = new Date(dob);
    if (Number.isNaN(birth.getTime())) return null;
    const diff = Date.now() - birth.getTime();
    return Math.max(0, Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000)));
  };

  const planId = (account?.plan || 'free') as PlanId;
  const planLimits = PLAN_LIMITS[planId] || PLAN_LIMITS.free;
  const childrenList = account?.children || [];
  const tagsList = account?.tags || [];
  const contactsCount = account?._count?.contacts ?? 0;
  const hasStripe = Boolean(account?.stripeCustomerId || account?.stripeSubscriptionId);

  const renderUsageRow = (label: string, used: number, limit: number | null) => {
    const pct = limit ? Math.min(100, Math.round((used / limit) * 100)) : 100;
    const isNearLimit = limit !== null && used >= limit;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 600 }}>
          <span style={{ color: '#334155' }}>{label}</span>
          <span style={{ color: isNearLimit ? '#d97706' : '#0f172a', fontWeight: 700 }}>
            {used} / {limit === null ? t('dashAdmin.details.unlimited') : limit}
          </span>
        </div>
        <div style={{ height: 7, borderRadius: 999, background: '#f1f5f9', overflow: 'hidden' }}>
          <div
            style={{
              height: '100%',
              width: `${limit === null ? Math.min(100, Math.max(15, used * 10)) : pct}%`,
              borderRadius: 999,
              background: isNearLimit
                ? '#f59e0b'
                : 'linear-gradient(90deg, #6366f1 0%, #8b5cf6 100%)',
              transition: 'width 0.25s ease',
            }}
          />
        </div>
      </div>
    );
  };

  const planBadgeColors: Record<PlanId, { bg: string; color: string }> = {
    free: { bg: '#f1f5f9', color: '#475569' },
    family: { bg: '#ede9fe', color: '#582be8' },
    advance: { bg: '#fef3c7', color: '#b45309' },
  };

  return (
    <div className="account-details-container">
      {/* Back Button */}
      <button className="account-back-btn" onClick={() => navigate('/dashboard/admin/accounts')}>
        <ArrowLeft size={16} />
        <span>{t('dashAdmin.details.backBtn')}</span>
      </button>

      {/* Notice Alert */}
      {notice && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: '#f0fdf4',
            border: '1px solid #bbf7d0',
            color: '#166534',
            borderRadius: 12,
            padding: '12px 16px',
            fontSize: '0.88rem',
            fontWeight: 600,
            marginBottom: 16,
          }}
        >
          <CheckCircle2 size={18} />
          <span>{notice}</span>
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <div className="admin-error-box">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="admin-state-box" style={{ background: '#fff', borderRadius: 16, padding: 48 }}>
          <RefreshCw size={32} className="animate-spin" color="#6366f1" />
          <p>{t('dashAdmin.details.loading')}</p>
        </div>
      ) : account ? (
        <>
          {/* ── 1. TOP ACCOUNT HEADER CARD + ACCOUNT MANAGEMENT ACTIONS ── */}
          <div className="account-header-card">
            <div className="account-header-top">
              <div className="account-title-box">
                <div className="account-avatar-icon">
                  <Building2 size={28} />
                </div>
                <div>
                  <h1>{account.name || t('dashAdmin.accounts.unnamedAccount')}</h1>
                  <div className="account-meta-line">
                    <span className="account-id-badge">{t('dashAdmin.details.accountBadge', { id: account.id })}</span>
                    <span>•</span>
                    <span className={`status-badge ${account.status?.toLowerCase()}`}>
                      {account.status === 'active' && <CheckCircle2 size={12} />}
                      {account.status === 'pending' && <Clock size={12} />}
                      {account.status === 'disabled' && <UserX size={12} />}
                      {account.status ? t(`dashAdmin.status.${account.status.toLowerCase()}`, { defaultValue: account.status }) : ''}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  className="admin-btn-refresh"
                  onClick={openEditAccountModal}
                  disabled={accountActionLoading}
                >
                  <Pencil size={14} />
                  <span>{t('dashAdmin.details.editAccountBtn')}</span>
                </button>

                <button
                  type="button"
                  className="admin-btn-refresh"
                  onClick={handleToggleAccountStatus}
                  disabled={accountActionLoading}
                  style={{
                    color: account.status === 'disabled' ? '#059669' : '#d97706',
                    borderColor: account.status === 'disabled' ? '#bbf7d0' : '#fde68a',
                  }}
                >
                  <Power size={14} />
                  <span>
                    {account.status === 'disabled'
                      ? t('dashAdmin.details.enableAccountBtn')
                      : t('dashAdmin.details.disableAccountBtn')}
                  </span>
                </button>

                <button
                  type="button"
                  className="admin-btn-refresh"
                  onClick={handleDeleteAccount}
                  disabled={accountActionLoading}
                  style={{ color: '#dc2626', borderColor: '#fecaca', background: '#fff5f5' }}
                >
                  <Trash2 size={14} />
                  <span>{t('dashAdmin.details.deleteAccountBtn')}</span>
                </button>

                <button
                  type="button"
                  className="admin-btn-refresh"
                  onClick={fetchAccountDetails}
                  disabled={loading}
                >
                  <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                  <span>{t('dashAdmin.accounts.refresh')}</span>
                </button>
              </div>
            </div>

            {/* Info Grid */}
            <div className="account-info-grid">
              <div className="account-info-item">
                <span className="account-info-label">{t('dashAdmin.details.caregiversUsersLabel')}</span>
                <span className="account-info-value">
                  <Users size={16} color="#6366f1" />
                  {account.users?.length ?? 0}
                </span>
              </div>

              <div className="account-info-item">
                <span className="account-info-label">{t('dashAdmin.details.childrenCountLabel')}</span>
                <span className="account-info-value">
                  <Baby size={16} color="#10b981" />
                  {childrenList.length}
                </span>
              </div>

              <div className="account-info-item">
                <span className="account-info-label">{t('dashAdmin.details.assignedTagsLabel')}</span>
                <span className="account-info-value">
                  <TagIcon size={16} color="#8b5cf6" />
                  {tagsList.length}
                </span>
              </div>

              <div className="account-info-item">
                <span className="account-info-label">{t('dashAdmin.details.createdAtLabel')}</span>
                <span className="account-info-value">
                  <Calendar size={16} color="#64748b" />
                  {formatDate(account.createdAt)}
                </span>
              </div>
            </div>
          </div>

          {/* ── 2. SUBSCRIPTION & USAGE SECTION ── */}
          <div className="section-header-row">
            <h2>
              <CreditCard size={20} color="#6366f1" />
              {t('dashAdmin.details.subscriptionSectionTitle')}
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {hasStripe && (
                <button
                  type="button"
                  className="admin-btn-refresh"
                  onClick={handleSyncStripe}
                  disabled={subSyncing}
                >
                  <RefreshCw size={14} className={subSyncing ? 'animate-spin' : ''} />
                  <span>{t('dashAdmin.details.syncStripeBtn')}</span>
                </button>
              )}
              <button type="button" className="btn-add-user" onClick={openSubModal}>
                <Pencil size={14} />
                <span>{t('dashAdmin.details.manageSubscriptionBtn')}</span>
              </button>
            </div>
          </div>

          <div
            className="account-header-card"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 24,
              marginBottom: 28,
            }}
          >
            {/* Left: Subscription Info */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '5px 12px',
                    borderRadius: 999,
                    fontSize: '0.84rem',
                    fontWeight: 800,
                    background: planBadgeColors[planId].bg,
                    color: planBadgeColors[planId].color,
                  }}
                >
                  {planId !== 'free' && <Sparkles size={13} />}
                  {t(`dashAdmin.subscriptions.plans.${planId}`, { defaultValue: planId })}
                </span>

                <span
                  className={`status-badge ${(account.subscriptionStatus || 'active').toLowerCase()}`}
                >
                  {t(`dashAdmin.subscriptions.statuses.${account.subscriptionStatus || 'active'}`, {
                    defaultValue: account.subscriptionStatus || 'active',
                  })}
                </span>

                {account.cancelAtPeriodEnd && (
                  <span style={{ fontSize: '0.76rem', color: '#d97706', fontWeight: 700 }}>
                    · {t('dashAdmin.subscriptions.statuses.cancelsAtPeriodEnd')}
                  </span>
                )}
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
                  gap: 14,
                  paddingTop: 8,
                  borderTop: '1px solid #f1f5f9',
                }}
              >
                <div className="account-info-item">
                  <span className="account-info-label">{t('dashAdmin.details.billingCycleLabel')}</span>
                  <span className="account-info-value" style={{ fontSize: '0.92rem' }}>
                    {planId === 'free'
                      ? '—'
                      : t(`dashAdmin.subscriptions.cycles.${account.billingCycle || 'yearly'}`, {
                          defaultValue: account.billingCycle || 'yearly',
                        })}
                  </span>
                </div>

                <div className="account-info-item">
                  <span className="account-info-label">{t('dashAdmin.details.periodEndLabel')}</span>
                  <span className="account-info-value" style={{ fontSize: '0.92rem' }}>
                    {formatDate(account.currentPeriodEnd)}
                  </span>
                </div>

                <div className="account-info-item">
                  <span className="account-info-label">{t('dashAdmin.details.stripeLabel')}</span>
                  <span className="account-info-value" style={{ fontSize: '0.92rem' }}>
                    {hasStripe
                      ? t('dashAdmin.subscriptions.stripeLinked')
                      : t('dashAdmin.subscriptions.stripeManual')}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Plan Usage Bars */}
            <div
              style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: 14,
                padding: '16px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.84rem', fontWeight: 800, color: '#0f172a' }}>
                <Activity size={15} color="#6366f1" />
                <span>{t('dashAdmin.details.usageTitle')}</span>
              </div>
              {renderUsageRow(t('dashAdmin.details.usageChildren'), childrenList.length, planLimits.children)}
              {renderUsageRow(t('dashAdmin.details.usageTags'), tagsList.length, planLimits.tags)}
              {renderUsageRow(t('dashAdmin.details.usageContacts'), contactsCount, planLimits.contacts)}
            </div>
          </div>

          {/* Subscription History Table */}
          {account.subscriptionHistory && account.subscriptionHistory.length > 0 && (
            <div className="admin-table-card" style={{ marginBottom: 28 }}>
              <div style={{ padding: '14px 20px', borderBottom: '1px solid #f1f5f9', fontWeight: 700, fontSize: '0.9rem', color: '#0f172a' }}>
                {t('dashAdmin.details.subscriptionHistoryTitle')}
              </div>
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>{t('dashAdmin.details.historyHeaders.plan')}</th>
                      <th>{t('dashAdmin.details.historyHeaders.cycle')}</th>
                      <th>{t('dashAdmin.details.historyHeaders.status')}</th>
                      <th>{t('dashAdmin.details.historyHeaders.started')}</th>
                      <th>{t('dashAdmin.details.historyHeaders.ended')}</th>
                      <th>{t('dashAdmin.details.historyHeaders.reason')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {account.subscriptionHistory.map((h) => {
                      const hp = (h.plan || 'free') as PlanId;
                      return (
                        <tr key={h.id} style={{ opacity: h.isCurrent ? 1 : 0.72 }}>
                          <td>
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 5,
                                padding: '3px 9px',
                                borderRadius: 999,
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                background: planBadgeColors[hp]?.bg || '#f1f5f9',
                                color: planBadgeColors[hp]?.color || '#475569',
                              }}
                            >
                              {t(`dashAdmin.subscriptions.plans.${hp}`, { defaultValue: hp })}
                              {h.isCurrent && ` (${t('dashAdmin.details.currentLabel')})`}
                            </span>
                          </td>
                          <td style={{ color: '#475569', fontSize: '0.84rem' }}>
                            {hp === 'free'
                              ? '—'
                              : t(`dashAdmin.subscriptions.cycles.${h.billingCycle}`, {
                                  defaultValue: h.billingCycle,
                                })}
                          </td>
                          <td>
                            <span className={`status-badge ${h.status?.toLowerCase()}`}>
                              {t(`dashAdmin.subscriptions.statuses.${h.status}`, { defaultValue: h.status })}
                            </span>
                          </td>
                          <td style={{ color: '#64748b', fontSize: '0.84rem' }}>{formatDate(h.startedAt)}</td>
                          <td style={{ color: '#64748b', fontSize: '0.84rem' }}>{formatDate(h.endedAt)}</td>
                          <td style={{ color: '#64748b', fontSize: '0.8rem', textTransform: 'capitalize' }}>
                            {(h.changeReason || '—').replace(/_/g, ' ')}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── 3. USERS TABLE SECTION ── */}
          <div className="section-header-row">
            <h2>
              <Users size={20} color="#6366f1" />
              {t('dashAdmin.details.usersSectionTitle')}
            </h2>
            <button className="btn-add-user" onClick={() => setIsModalOpen(true)}>
              <Plus size={16} />
              <span>{t('dashAdmin.details.addNewUserBtn')}</span>
            </button>
          </div>

          <div className="admin-table-card" style={{ marginBottom: 28 }}>
            {account.users && account.users.length > 0 ? (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>{t('dashAdmin.details.headers.userId')}</th>
                      <th>{t('dashAdmin.details.headers.caregiverName')}</th>
                      <th>{t('dashAdmin.details.headers.email')}</th>
                      <th>{t('dashAdmin.details.headers.role')}</th>
                      <th>{t('dashAdmin.details.headers.accountStatus')}</th>
                      <th>{t('dashAdmin.details.headers.emailVerified')}</th>
                      <th>{t('dashAdmin.details.headers.joinedDate')}</th>
                      <th style={{ textAlign: 'right' }}>{t('dashAdmin.details.headers.actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {account.users.map((u) => {
                      const isDisabled = u.status === 'disabled';
                      return (
                        <tr key={u.id} style={{ opacity: isDisabled ? 0.7 : 1 }}>
                          <td>
                            <span className="account-id-badge">#{u.id}</span>
                          </td>
                          <td className="account-name-cell">
                            {[u.firstName, u.lastName].filter(Boolean).join(' ').trim() || u.name || u.userName}
                          </td>
                          <td style={{ color: '#475569' }}>
                            {u.email || u.userName}
                          </td>
                          <td>
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                padding: '2px 8px',
                                borderRadius: 6,
                                fontSize: '0.75rem',
                                fontWeight: 600,
                                background:
                                  u.role === 'admin'
                                    ? '#ede9fe'
                                    : u.role === 'account_owner'
                                      ? '#dbeafe'
                                      : '#f1f5f9',
                                color:
                                  u.role === 'admin'
                                    ? '#6d28d9'
                                    : u.role === 'account_owner'
                                      ? '#1d4ed8'
                                      : '#475569',
                              }}
                            >
                              {u.role === 'admin' && <Shield size={11} style={{ marginRight: 4 }} />}
                              {t(`dashAdmin.roles.${u.role}`, { defaultValue: u.role })}
                            </span>
                          </td>
                          <td>
                            <span
                              className={`user-status-pill ${
                                isDisabled ? 'disabled' : u.status === 'pending' ? 'pending' : 'active'
                              }`}
                            >
                              {isDisabled ? (
                                <UserX size={12} />
                              ) : u.status === 'pending' ? (
                                <Clock size={12} />
                              ) : (
                                <UserCheck size={12} />
                              )}
                              {isDisabled
                                ? t('dashAdmin.status.disabled')
                                : u.status === 'pending'
                                  ? t('dashAdmin.status.pending')
                                  : t('dashAdmin.status.active')}
                            </span>
                          </td>
                          <td>
                            {u.isVerified ? (
                              <span style={{ color: '#059669', display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.82rem', fontWeight: 600 }}>
                                <CheckCircle2 size={13} />
                                {t('dashAdmin.details.verified')}
                              </span>
                            ) : (
                              <span style={{ color: '#d97706', display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.82rem', fontWeight: 600 }}>
                                <Clock size={13} />
                                {t('dashAdmin.details.pending')}
                              </span>
                            )}
                          </td>
                          <td style={{ color: '#64748b', fontSize: '0.85rem' }}>
                            {formatDate(u.createdAt)}
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: 8 }}>
                              <button
                                className={`btn-action-icon ${isDisabled ? 'enable' : 'disable'}`}
                                onClick={() => handleToggleStatus(u)}
                                title={isDisabled ? t('dashAdmin.details.enableUserTitle') : t('dashAdmin.details.disableUserTitle')}
                              >
                                {isDisabled ? <UserCheck size={16} /> : <UserX size={16} />}
                              </button>

                              <button
                                className="btn-action-icon delete"
                                onClick={() => handleDeleteUser(u)}
                                title={t('dashAdmin.details.deleteUserTitle')}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="admin-state-box">
                <Users size={32} color="#94a3b8" />
                <p>{t('dashAdmin.details.emptyUsers')}</p>
              </div>
            )}
          </div>

          {/* ── 4. CHILDREN TABLE SECTION ── */}
          <div className="section-header-row">
            <h2>
              <Baby size={20} color="#10b981" />
              {t('dashAdmin.details.childrenSectionTitle')}
            </h2>
          </div>

          <div className="admin-table-card" style={{ marginBottom: 28 }}>
            {childrenList.length > 0 ? (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>{t('dashAdmin.details.childrenHeaders.id')}</th>
                      <th>{t('dashAdmin.details.childrenHeaders.name')}</th>
                      <th>{t('dashAdmin.details.childrenHeaders.ageGender')}</th>
                      <th>{t('dashAdmin.details.childrenHeaders.medical')}</th>
                      <th>{t('dashAdmin.details.childrenHeaders.tags')}</th>
                      <th>{t('dashAdmin.details.childrenHeaders.contacts')}</th>
                      <th>{t('dashAdmin.details.childrenHeaders.scans')}</th>
                      <th>{t('dashAdmin.details.childrenHeaders.created')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {childrenList.map((child) => {
                      const fullName =
                        [child.firstName, child.lastName].filter(Boolean).join(' ').trim() || child.name;
                      const age = getAge(child.dateOfBirth);
                      return (
                        <tr key={child.id}>
                          <td>
                            <span className="account-id-badge">#{child.id}</span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              {child.photoUrl ? (
                                <img
                                  src={child.photoUrl}
                                  alt={fullName}
                                  style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover' }}
                                />
                              ) : (
                                <div
                                  style={{
                                    width: 32,
                                    height: 32,
                                    borderRadius: '50%',
                                    background: '#ede9fe',
                                    color: '#582be8',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: 700,
                                    fontSize: '0.78rem',
                                  }}
                                >
                                  {fullName.slice(0, 2).toUpperCase()}
                                </div>
                              )}
                              <span style={{ fontWeight: 700, color: '#0f172a' }}>{fullName}</span>
                            </div>
                          </td>
                          <td style={{ color: '#475569', fontSize: '0.85rem' }}>
                            {[
                              age !== null ? t('dashAdmin.details.yearsOld', { age }) : null,
                              child.gender || null,
                            ]
                              .filter(Boolean)
                              .join(' · ') || '—'}
                          </td>
                          <td style={{ color: '#475569', fontSize: '0.82rem' }}>
                            {child.bloodType && (
                              <span
                                style={{
                                  display: 'inline-block',
                                  padding: '2px 7px',
                                  borderRadius: 6,
                                  background: '#fef2f2',
                                  color: '#dc2626',
                                  fontWeight: 700,
                                  fontSize: '0.74rem',
                                  marginRight: 6,
                                }}
                              >
                                {child.bloodType}
                              </span>
                            )}
                            <span>{child.allergies || t('dashAdmin.details.noAllergies')}</span>
                          </td>
                          <td>
                            <span className="count-pill">{child._count?.tags ?? 0}</span>
                          </td>
                          <td>
                            <span className="count-pill">{child._count?.contactLinks ?? 0}</span>
                          </td>
                          <td>
                            <span className="count-pill">{child._count?.scans ?? 0}</span>
                          </td>
                          <td style={{ color: '#64748b', fontSize: '0.85rem' }}>
                            {formatDate(child.createdAt)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="admin-state-box">
                <Baby size={32} color="#94a3b8" />
                <p>{t('dashAdmin.details.emptyChildren')}</p>
              </div>
            )}
          </div>

          {/* ── 5. SMART TAGS TABLE SECTION ── */}
          <div className="section-header-row">
            <h2>
              <TagIcon size={20} color="#8b5cf6" />
              {t('dashAdmin.details.tagsSectionTitle')}
            </h2>
          </div>

          <div className="admin-table-card">
            {tagsList.length > 0 ? (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>{t('dashAdmin.details.tagsHeaders.code')}</th>
                      <th>{t('dashAdmin.details.tagsHeaders.child')}</th>
                      <th>{t('dashAdmin.details.tagsHeaders.technology')}</th>
                      <th>{t('dashAdmin.details.tagsHeaders.status')}</th>
                      <th>{t('dashAdmin.details.tagsHeaders.scans')}</th>
                      <th>{t('dashAdmin.details.tagsHeaders.lastScan')}</th>
                      <th>{t('dashAdmin.details.tagsHeaders.created')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tagsList.map((tag) => {
                      const code = tag.tagCode || tag.code || `#${tag.id}`;
                      const childName = tag.child
                        ? [tag.child.firstName, tag.child.lastName].filter(Boolean).join(' ').trim() ||
                          tag.child.name
                        : null;
                      const techs = (tag.technologies || 'QR,NFC')
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean);
                      const lastScan = tag.scans?.[0];
                      const active = tag.isActive !== false;

                      return (
                        <tr key={tag.id}>
                          <td>
                            <code
                              style={{
                                fontWeight: 700,
                                color: '#4338ca',
                                background: '#eef2ff',
                                padding: '3px 8px',
                                borderRadius: 6,
                                fontSize: '0.8rem',
                              }}
                            >
                              {code}
                            </code>
                          </td>
                          <td style={{ fontWeight: 600, color: childName ? '#0f172a' : '#94a3b8' }}>
                            {childName || t('dashAdmin.details.unassigned')}
                          </td>
                          <td>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                              {techs.map((tech) => (
                                <span
                                  key={tech}
                                  style={{
                                    fontSize: '0.7rem',
                                    fontWeight: 700,
                                    padding: '2px 6px',
                                    borderRadius: 5,
                                    background: '#f1f5f9',
                                    color: '#475569',
                                  }}
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td>
                            <span className={`user-status-pill ${active ? 'active' : 'disabled'}`}>
                              {active ? <CheckCircle2 size={12} /> : <UserX size={12} />}
                              {active ? t('dashAdmin.details.tagActive') : t('dashAdmin.details.tagInactive')}
                            </span>
                          </td>
                          <td>
                            <span className="count-pill">{tag._count?.scans ?? 0}</span>
                          </td>
                          <td style={{ color: '#64748b', fontSize: '0.82rem' }}>
                            {lastScan ? (
                              <span title={lastScan.locationName || undefined}>
                                {formatDate(lastScan.createdAt)}
                              </span>
                            ) : (
                              t('dashAdmin.details.neverScanned')
                            )}
                          </td>
                          <td style={{ color: '#64748b', fontSize: '0.85rem' }}>
                            {formatDate(tag.createdAt)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="admin-state-box">
                <TagIcon size={32} color="#94a3b8" />
                <p>{t('dashAdmin.details.emptyTags')}</p>
              </div>
            )}
          </div>
        </>
      ) : null}

      {/* ── ADD USER MODAL ── */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{t('dashAdmin.details.modalTitle')}</h3>
              <button className="modal-close-btn" onClick={() => setIsModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddUser}>
              <div className="modal-body">
                {formError && (
                  <div className="admin-error-box" style={{ marginBottom: 16 }}>
                    <AlertCircle size={16} />
                    <span>{formError}</span>
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="modal-field">
                    <label>{t('dashAdmin.details.firstNameLabel')}</label>
                    <input
                      type="text"
                      className="modal-input"
                      placeholder={t('dashAdmin.details.firstNamePlaceholder')}
                      required
                      value={newUserFirstName}
                      onChange={(e) => setNewUserFirstName(e.target.value)}
                    />
                  </div>

                  <div className="modal-field">
                    <label>{t('dashAdmin.details.lastNameLabel')}</label>
                    <input
                      type="text"
                      className="modal-input"
                      placeholder={t('dashAdmin.details.lastNamePlaceholder')}
                      required
                      value={newUserLastName}
                      onChange={(e) => setNewUserLastName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="modal-field">
                  <label>{t('dashAdmin.details.emailLabel')}</label>
                  <input
                    type="email"
                    className="modal-input"
                    placeholder="name@example.com"
                    required
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="modal-field">
                    <label>{t('dashAdmin.details.phoneLabel')}</label>
                    <input
                      type="tel"
                      className="modal-input"
                      placeholder={t('dashAdmin.details.phonePlaceholder')}
                      value={newUserPhone}
                      onChange={(e) => setNewUserPhone(e.target.value)}
                    />
                  </div>

                  <div className="modal-field">
                    <label>{t('dashAdmin.details.mobileLabel')}</label>
                    <input
                      type="tel"
                      className="modal-input"
                      placeholder={t('dashAdmin.details.mobilePlaceholder')}
                      value={newUserMobile}
                      onChange={(e) => setNewUserMobile(e.target.value)}
                    />
                  </div>
                </div>

                <div className="modal-field">
                  <label>{t('dashAdmin.details.roleLabel')}</label>
                  <select
                    className="modal-input"
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value)}
                  >
                    <option value="account_user">{t('dashAdmin.roles.account_user')}</option>
                    <option value="account_owner">{t('dashAdmin.roles.account_owner')}</option>
                    <option value="admin">{t('dashAdmin.roles.admin')}</option>
                  </select>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 10,
                    background: '#f5f3ff',
                    border: '1px solid #ddd6fe',
                    borderRadius: 10,
                    padding: '10px 12px',
                    fontSize: '0.82rem',
                    color: '#4c1d95',
                    lineHeight: 1.45,
                  }}
                >
                  <Mail size={16} style={{ flexShrink: 0, marginTop: 2, color: '#6366f1' }} />
                  <span>{t('dashAdmin.details.activationEmailHint')}</span>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setIsModalOpen(false)}
                  disabled={formSubmitting}
                >
                  {t('dashAdmin.details.cancel')}
                </button>
                <button type="submit" className="btn-add-user" disabled={formSubmitting}>
                  {formSubmitting ? (
                    <>
                      <RefreshCw size={14} className="animate-spin" />
                      <span>{t('dashAdmin.details.adding')}</span>
                    </>
                  ) : (
                    <span>{t('dashAdmin.details.createUserBtn')}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── EDIT ACCOUNT MODAL ── */}
      {isEditAccountOpen && (
        <div className="modal-overlay" onClick={() => setIsEditAccountOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{t('dashAdmin.details.editAccountModalTitle')}</h3>
              <button className="modal-close-btn" onClick={() => setIsEditAccountOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveAccount}>
              <div className="modal-body">
                <div className="modal-field">
                  <label>{t('dashAdmin.details.accountNameLabel')}</label>
                  <input
                    type="text"
                    className="modal-input"
                    required
                    value={editAccountName}
                    onChange={(e) => setEditAccountName(e.target.value)}
                  />
                </div>
                <div className="modal-field">
                  <label>{t('dashAdmin.details.accountStatusLabel')}</label>
                  <select
                    className="modal-input"
                    value={editAccountStatus}
                    onChange={(e) => setEditAccountStatus(e.target.value)}
                  >
                    <option value="active">{t('dashAdmin.status.active')}</option>
                    <option value="pending">{t('dashAdmin.status.pending')}</option>
                    <option value="disabled">{t('dashAdmin.status.disabled')}</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setIsEditAccountOpen(false)}
                  disabled={accountActionLoading}
                >
                  {t('dashAdmin.details.cancel')}
                </button>
                <button type="submit" className="btn-add-user" disabled={accountActionLoading}>
                  {accountActionLoading ? t('dashAdmin.details.saving') : t('dashAdmin.details.saveChanges')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MANAGE SUBSCRIPTION MODAL ── */}
      {isSubModalOpen && (
        <div className="modal-overlay" onClick={() => setIsSubModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{t('dashAdmin.subscriptions.modal.title')}</h3>
              <button className="modal-close-btn" onClick={() => setIsSubModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveSubscription}>
              <div className="modal-body">
                {subError && (
                  <div className="admin-error-box" style={{ marginBottom: 16 }}>
                    <AlertCircle size={16} />
                    <span>{subError}</span>
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="modal-field">
                    <label>{t('dashAdmin.subscriptions.modal.planLabel')}</label>
                    <select
                      className="modal-input"
                      value={editPlan}
                      onChange={(e) => setEditPlan(e.target.value as PlanId)}
                    >
                      <option value="free">{t('dashAdmin.subscriptions.plans.free')}</option>
                      <option value="family">{t('dashAdmin.subscriptions.plans.family')}</option>
                      <option value="advance">{t('dashAdmin.subscriptions.plans.advance')}</option>
                    </select>
                  </div>

                  <div className="modal-field">
                    <label>{t('dashAdmin.subscriptions.modal.billingCycleLabel')}</label>
                    <select
                      className="modal-input"
                      value={editCycle}
                      disabled={editPlan === 'free'}
                      onChange={(e) => setEditCycle(e.target.value as BillingCycle)}
                    >
                      <option value="monthly">{t('dashAdmin.subscriptions.cycles.monthly')}</option>
                      <option value="yearly">{t('dashAdmin.subscriptions.cycles.yearly')}</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="modal-field">
                    <label>{t('dashAdmin.subscriptions.modal.statusLabel')}</label>
                    <select
                      className="modal-input"
                      value={editSubStatus}
                      onChange={(e) => setEditSubStatus(e.target.value as SubStatus)}
                    >
                      <option value="active">{t('dashAdmin.subscriptions.statuses.active')}</option>
                      <option value="trialing">{t('dashAdmin.subscriptions.statuses.trialing')}</option>
                      <option value="past_due">{t('dashAdmin.subscriptions.statuses.past_due')}</option>
                      <option value="canceled">{t('dashAdmin.subscriptions.statuses.canceled')}</option>
                    </select>
                  </div>

                  <div className="modal-field">
                    <label>{t('dashAdmin.subscriptions.modal.periodEndLabel')}</label>
                    <input
                      type="date"
                      className="modal-input"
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
                      gap: 8,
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

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setIsSubModalOpen(false)}
                  disabled={subSaving}
                >
                  {t('dashAdmin.subscriptions.modal.cancel')}
                </button>
                <button type="submit" className="btn-add-user" disabled={subSaving}>
                  {subSaving
                    ? t('dashAdmin.subscriptions.modal.saving')
                    : t('dashAdmin.subscriptions.modal.saveChanges')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
