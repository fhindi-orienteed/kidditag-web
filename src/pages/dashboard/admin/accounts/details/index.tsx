import React, { useState, useEffect } from 'react';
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
  Mail
} from 'lucide-react';
import api from '../../../../../services/api';
import '@styles/pages/account-details.scss';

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

interface TagItem {
  id: number;
  tagCode?: string;
  code?: string;
  isActive?: boolean;
  status?: string;
  child?: {
    id: number;
    name: string;
  };
}

interface AccountDetails {
  id: number;
  name: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  users: UserItem[];
  tags: TagItem[];
  _count: {
    users: number;
    tags: number;
  };
}

export default function AdminAccountDetailsPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [account, setAccount] = useState<AccountDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newUserFirstName, setNewUserFirstName] = useState('');
  const [newUserLastName, setNewUserLastName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [newUserMobile, setNewUserMobile] = useState('');
  const [newUserRole, setNewUserRole] = useState('account_user');
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchAccountDetails = async () => {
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
  };

  useEffect(() => {
    fetchAccountDetails();
  }, [id]);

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

      // Reset and close
      setNewUserFirstName('');
      setNewUserLastName('');
      setNewUserEmail('');
      setNewUserPhone('');
      setNewUserMobile('');
      setNewUserRole('account_user');
      setIsModalOpen(false);

      // Refresh list
      await fetchAccountDetails();
    } catch (err: any) {
      console.error('Failed to add user:', err);
      setFormError(err?.response?.data?.message || err?.message || t('dashAdmin.details.errAddUser'));
    } finally {
      setFormSubmitting(false);
    }
  };

  // Handle Toggle User Status (Disable / Enable)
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

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '—';
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="account-details-container">
      {/* Back Button */}
      <button className="account-back-btn" onClick={() => navigate('/dashboard/admin/accounts')}>
        <ArrowLeft size={16} />
        <span>{t('dashAdmin.details.backBtn')}</span>
      </button>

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
          {/* Top Account Details Card */}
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
                      {account.status ? t(`dashAdmin.status.${account.status.toLowerCase()}`, { defaultValue: account.status }) : ''}
                    </span>
                  </div>
                </div>
              </div>

              <button 
                className="admin-btn-refresh"
                onClick={fetchAccountDetails}
                disabled={loading}
              >
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                <span>{t('dashAdmin.accounts.refresh')}</span>
              </button>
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
                <span className="account-info-label">{t('dashAdmin.details.assignedTagsLabel')}</span>
                <span className="account-info-value">
                  <TagIcon size={16} color="#8b5cf6" />
                  {account.tags?.length ?? account._count?.tags ?? 0}
                </span>
              </div>

              <div className="account-info-item">
                <span className="account-info-label">{t('dashAdmin.details.createdAtLabel')}</span>
                <span className="account-info-value">
                  <Calendar size={16} color="#64748b" />
                  {formatDate(account.createdAt)}
                </span>
              </div>

              <div className="account-info-item">
                <span className="account-info-label">{t('dashAdmin.details.tenantStatusLabel')}</span>
                <span className="account-info-value" style={{ textTransform: 'capitalize' }}>
                  {account.status ? t(`dashAdmin.status.${account.status.toLowerCase()}`, { defaultValue: account.status }) : ''}
                </span>
              </div>
            </div>
          </div>

          {/* Users Table Section */}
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

          <div className="admin-table-card">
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
                              {/* Toggle Status Button (Disable / Enable) */}
                              <button
                                className={`btn-action-icon ${isDisabled ? 'enable' : 'disable'}`}
                                onClick={() => handleToggleStatus(u)}
                                title={isDisabled ? t('dashAdmin.details.enableUserTitle') : t('dashAdmin.details.disableUserTitle')}
                              >
                                {isDisabled ? <UserCheck size={16} /> : <UserX size={16} />}
                              </button>

                              {/* Delete User Button */}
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
        </>
      ) : null}

      {/* Add User Modal */}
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
                <button
                  type="submit"
                  className="btn-add-user"
                  disabled={formSubmitting}
                >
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
    </div>
  );
}
