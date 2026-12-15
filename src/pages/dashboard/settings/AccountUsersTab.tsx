import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Users,
  Plus,
  RefreshCw,
  Mail,
  Phone,
  Smartphone,
  Shield,
  CheckCircle2,
  Clock,
  UserCheck,
  UserX,
  Trash2,
  Pencil,
  AlertCircle,
  X,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../services/api';

interface AccountUserItem {
  id: number;
  name: string | null;
  firstName?: string | null;
  lastName?: string | null;
  email: string | null;
  phoneNumber?: string | null;
  mobileNumber?: string | null;
  userName: string;
  role: string;
  status: string;
  isVerified: boolean;
  createdAt: string;
}

export default function AccountUsersTab() {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState<AccountUserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Add / Edit User Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AccountUserItem | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [role, setRole] = useState<'account_user' | 'account_owner'>('account_user');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Per-row busy state
  const [busyUserId, setBusyUserId] = useState<number | null>(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/account/users');
      const data = res.data?.data ?? res.data;
      setUsers(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          (isArabic ? 'فشل تحميل مستخدمي الحساب.' : 'Failed to load account users.')
      );
    } finally {
      setLoading(false);
    }
  }, [isArabic]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 4500);
  };

  const openAddModal = () => {
    setEditingUser(null);
    setFirstName('');
    setLastName('');
    setEmail('');
    setPhoneNumber('');
    setMobileNumber('');
    setRole('account_user');
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (target: AccountUserItem) => {
    const fallbackParts = (target.name || '').trim().split(/\s+/);
    const derivedFirst = target.firstName ?? (fallbackParts[0] || '');
    const derivedLast = target.lastName ?? (fallbackParts.length > 1 ? fallbackParts.slice(1).join(' ') : '');

    setEditingUser(target);
    setFirstName(derivedFirst);
    setLastName(derivedLast);
    setEmail(target.email || '');
    setPhoneNumber(target.phoneNumber || '');
    setMobileNumber(target.mobileNumber || '');
    setRole(target.role === 'account_owner' ? 'account_owner' : 'account_user');
    setFormError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingUser(null);
    setFormError(null);
  };

  const handleSubmitModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) {
      setFormError(
        isArabic ? 'الاسم الأول واسم العائلة مطلوبان.' : 'First name and last name are required.'
      );
      return;
    }
    if (!email.trim()) {
      setFormError(isArabic ? 'البريد الإلكتروني مطلوب.' : 'Email address is required.');
      return;
    }

    try {
      setSubmitting(true);
      setFormError(null);

      if (editingUser) {
        const isEditingSelf = Number(currentUser?.id) === editingUser.id;
        const isEditingPlatformAdmin = editingUser.role === 'admin';

        await api.put(`/account/users/${editingUser.id}`, {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          phoneNumber: phoneNumber.trim(),
          mobileNumber: mobileNumber.trim(),
          ...(!isEditingSelf && !isEditingPlatformAdmin ? { role } : {}),
        });

        closeModal();
        showNotice(isArabic ? 'تم تحديث بيانات المستخدم بنجاح.' : 'User updated successfully.');
      } else {
        await api.post('/account/users', {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          phoneNumber: phoneNumber.trim() || undefined,
          mobileNumber: mobileNumber.trim() || undefined,
          role,
        });

        closeModal();
        showNotice(
          isArabic
            ? 'تمت إضافة المستخدم وإرسال رسالة الترحيب برابط تفعيل الحساب.'
            : 'User added and welcome activation email sent.'
        );
      }

      await fetchUsers();
    } catch (err: any) {
      setFormError(
        err?.response?.data?.message ||
          err?.message ||
          (editingUser
            ? isArabic
              ? 'فشل تحديث بيانات المستخدم.'
              : 'Failed to update user.'
            : isArabic
              ? 'فشل إضافة المستخدم.'
              : 'Failed to add user.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (target: AccountUserItem) => {
    const isDisabled = target.status === 'disabled';
    const nextStatus = isDisabled ? 'active' : 'disabled';
    const label = target.name || target.email || target.userName;
    const confirmMsg = isDisabled
      ? isArabic
        ? `إعادة تفعيل دخول المستخدم ${label}؟`
        : `Re-enable account access for ${label}?`
      : isArabic
        ? `تعطيل دخول المستخدم ${label}؟ لن يتمكن من تسجيل الدخول.`
        : `Disable account access for ${label}? They will not be able to log in.`;

    if (!window.confirm(confirmMsg)) return;

    try {
      setBusyUserId(target.id);
      setError(null);
      await api.patch(`/account/users/${target.id}/status`, { status: nextStatus });
      showNotice(
        isDisabled
          ? isArabic
            ? 'تم تفعيل المستخدم.'
            : 'User re-enabled.'
          : isArabic
            ? 'تم تعطيل المستخدم.'
            : 'User disabled.'
      );
      await fetchUsers();
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          (isArabic ? 'فشل تحديث حالة المستخدم.' : 'Failed to update user status.')
      );
    } finally {
      setBusyUserId(null);
    }
  };

  const handleDeleteUser = async (target: AccountUserItem) => {
    const label = target.name || target.email || target.userName;
    const confirmMsg = isArabic
      ? `هل أنت متأكد من إزالة المستخدم "${label}" من الحساب؟ لا يمكن التراجع عن هذا الإجراء.`
      : `Are you sure you want to remove "${label}" from this account? This cannot be undone.`;

    if (!window.confirm(confirmMsg)) return;

    try {
      setBusyUserId(target.id);
      setError(null);
      await api.delete(`/account/users/${target.id}`);
      showNotice(isArabic ? 'تمت إزالة المستخدم من الحساب.' : 'User removed from account.');
      await fetchUsers();
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          (isArabic ? 'فشل حذف المستخدم.' : 'Failed to remove user.')
      );
    } finally {
      setBusyUserId(null);
    }
  };

  const getInitials = (u: AccountUserItem) => {
    const display = u.name || `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email || 'U';
    const parts = display.trim().split(/\s+/);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return display.slice(0, 2).toUpperCase();
  };

  const getRoleBadgeStyle = (roleValue: string): React.CSSProperties => {
    if (roleValue === 'admin') {
      return { background: '#ede9fe', color: '#6d28d9' };
    }
    if (roleValue === 'account_owner') {
      return { background: '#dbeafe', color: '#1d4ed8' };
    }
    return { background: '#f1f5f9', color: '#475569' };
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '10px 13px',
    borderRadius: '11px',
    border: '1.5px solid #e2e8f0',
    background: '#fcfbfe',
    fontSize: '0.9rem',
    outline: 'none',
    boxSizing: 'border-box',
  };

  const canEditRoleInModal =
    !editingUser ||
    (Number(currentUser?.id) !== editingUser.id && editingUser.role !== 'admin');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Main Users Card */}
      <div
        style={{
          background: '#ffffff',
          borderRadius: '20px',
          padding: '26px',
          border: '1.5px solid #ede9fe',
          boxShadow: '0 4px 20px rgba(88, 43, 232, 0.04)',
        }}
      >
        {/* Card Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '14px',
            marginBottom: '20px',
            paddingBottom: '18px',
            borderBottom: '1px solid #f1f5f9',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #f4f0ff 0%, #ede9fe 100%)',
                color: '#582be8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Users size={20} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 800, color: '#140d3a' }}>
                {isArabic ? 'أعضاء الحساب والصلاحيات' : 'Account Members & Roles'}
              </h3>
              <p style={{ margin: '3px 0 0', fontSize: '0.84rem', color: '#64748b' }}>
                {isArabic
                  ? 'أضف مستخدمين جدد لإدارة الأطفال والبطاقات وجهات الاتصال داخل حسابك.'
                  : 'Invite and manage users who can access and help manage your account.'}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              onClick={fetchUsers}
              disabled={loading}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '9px 13px',
                borderRadius: '11px',
                border: '1.5px solid #e2e8f0',
                background: '#ffffff',
                color: '#475569',
                fontSize: '0.84rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              <span>{isArabic ? 'تحديث' : 'Refresh'}</span>
            </button>

            <button
              type="button"
              onClick={openAddModal}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                padding: '9px 16px',
                borderRadius: '11px',
                border: 'none',
                background: 'linear-gradient(135deg, #582be8 0%, #4b22ce 100%)',
                color: '#ffffff',
                fontSize: '0.86rem',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(88, 43, 232, 0.25)',
              }}
            >
              <Plus size={16} />
              <span>{isArabic ? 'إضافة مستخدم' : 'Add User'}</span>
            </button>
          </div>
        </div>

        {/* Feedback banners */}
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
              padding: '11px 14px',
              fontSize: '0.86rem',
              fontWeight: 600,
              marginBottom: '16px',
            }}
          >
            <CheckCircle2 size={16} />
            <span>{notice}</span>
          </div>
        )}

        {error && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#991b1b',
              borderRadius: '12px',
              padding: '11px 14px',
              fontSize: '0.86rem',
              fontWeight: 600,
              marginBottom: '16px',
            }}
          >
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Users List */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '44px 16px', color: '#64748b' }}>
            <RefreshCw size={26} className="animate-spin" color="#582be8" />
            <p style={{ margin: '10px 0 0', fontSize: '0.88rem' }}>
              {isArabic ? 'جارٍ تحميل مستخدمي الحساب...' : 'Loading account users...'}
            </p>
          </div>
        ) : users.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '44px 16px', color: '#64748b' }}>
            <Users size={34} color="#94a3b8" />
            <p style={{ margin: '10px 0 0', fontSize: '0.9rem' }}>
              {isArabic ? 'لا يوجد مستخدمون في هذا الحساب بعد.' : 'No users in this account yet.'}
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
              <thead>
                <tr
                  style={{
                    borderBottom: '1px solid #f1f5f9',
                    color: '#64748b',
                    fontSize: '0.76rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    textAlign: isArabic ? 'right' : 'left',
                  }}
                >
                  <th style={{ padding: '10px 12px', fontWeight: 700 }}>
                    {isArabic ? 'المستخدم' : 'User'}
                  </th>
                  <th style={{ padding: '10px 12px', fontWeight: 700 }}>
                    {isArabic ? 'الهاتف / الجوال' : 'Phone / Mobile'}
                  </th>
                  <th style={{ padding: '10px 12px', fontWeight: 700 }}>
                    {isArabic ? 'الصلاحية' : 'Role'}
                  </th>
                  <th style={{ padding: '10px 12px', fontWeight: 700 }}>
                    {isArabic ? 'الحالة' : 'Status'}
                  </th>
                  <th
                    style={{
                      padding: '10px 12px',
                      fontWeight: 700,
                      textAlign: isArabic ? 'left' : 'right',
                    }}
                  >
                    {isArabic ? 'الإجراءات' : 'Actions'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isSelf = Number(currentUser?.id) === u.id;
                  const isPlatformAdmin = u.role === 'admin';
                  const isDisabled = u.status === 'disabled';
                  const isPending = u.status === 'pending' || !u.isVerified;
                  const isBusy = busyUserId === u.id;
                  const displayName =
                    u.name ||
                    `${u.firstName || ''} ${u.lastName || ''}`.trim() ||
                    u.email ||
                    u.userName;
                  const canEditRow = isSelf || !isPlatformAdmin;

                  return (
                    <tr
                      key={u.id}
                      style={{
                        borderBottom: '1px solid #f8fafc',
                        opacity: isDisabled ? 0.65 : 1,
                      }}
                    >
                      {/* User Info */}
                      <td style={{ padding: '14px 12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
                          <div
                            style={{
                              width: '36px',
                              height: '36px',
                              borderRadius: '10px',
                              ...getRoleBadgeStyle(u.role),
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 800,
                              fontSize: '0.78rem',
                              flexShrink: 0,
                            }}
                          >
                            {getInitials(u)}
                          </div>
                          <div>
                            <div
                              style={{
                                fontWeight: 700,
                                color: '#0f172a',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                              }}
                            >
                              <span>{displayName}</span>
                              {isSelf && (
                                <span
                                  style={{
                                    fontSize: '0.68rem',
                                    fontWeight: 700,
                                    padding: '1px 7px',
                                    borderRadius: '999px',
                                    background: '#f4f0ff',
                                    color: '#582be8',
                                  }}
                                >
                                  {isArabic ? 'أنت' : 'You'}
                                </span>
                              )}
                            </div>
                            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                              {u.email || u.userName}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Phone / Mobile */}
                      <td style={{ padding: '14px 12px', color: '#475569', fontSize: '0.82rem' }}>
                        {u.mobileNumber || u.phoneNumber ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                            {u.mobileNumber && (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                <Smartphone size={12} color="#94a3b8" />
                                {u.mobileNumber}
                              </span>
                            )}
                            {u.phoneNumber && (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                <Phone size={12} color="#94a3b8" />
                                {u.phoneNumber}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span style={{ color: '#94a3b8' }}>—</span>
                        )}
                      </td>

                      {/* Role Badge */}
                      <td style={{ padding: '14px 12px' }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '4px 10px',
                            borderRadius: '8px',
                            fontSize: '0.76rem',
                            fontWeight: 700,
                            ...getRoleBadgeStyle(u.role),
                          }}
                        >
                          {isPlatformAdmin && <Shield size={12} />}
                          {t(`dashAdmin.roles.${u.role}`, { defaultValue: u.role })}
                        </span>
                      </td>

                      {/* Status */}
                      <td style={{ padding: '14px 12px' }}>
                        {isDisabled ? (
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                              padding: '4px 10px',
                              borderRadius: '999px',
                              fontSize: '0.76rem',
                              fontWeight: 700,
                              background: '#fef2f2',
                              color: '#dc2626',
                            }}
                          >
                            <UserX size={12} />
                            {t('dashAdmin.status.disabled')}
                          </span>
                        ) : isPending ? (
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                              padding: '4px 10px',
                              borderRadius: '999px',
                              fontSize: '0.76rem',
                              fontWeight: 700,
                              background: '#fffbeb',
                              color: '#d97706',
                            }}
                          >
                            <Clock size={12} />
                            {t('dashAdmin.status.pending')}
                          </span>
                        ) : (
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                              padding: '4px 10px',
                              borderRadius: '999px',
                              fontSize: '0.76rem',
                              fontWeight: 700,
                              background: '#ecfdf5',
                              color: '#059669',
                            }}
                          >
                            <UserCheck size={12} />
                            {t('dashAdmin.status.active')}
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td
                        style={{
                          padding: '14px 12px',
                          textAlign: isArabic ? 'left' : 'right',
                        }}
                      >
                        <div style={{ display: 'inline-flex', gap: '8px' }}>
                          {canEditRow && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => openEditModal(u)}
                              title={isArabic ? 'تعديل المستخدم' : 'Edit User'}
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
                                cursor: isBusy ? 'not-allowed' : 'pointer',
                              }}
                            >
                              <Pencil size={14} />
                            </button>
                          )}

                          {!isSelf && !isPlatformAdmin && (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleToggleStatus(u)}
                                title={
                                  isDisabled
                                    ? isArabic
                                      ? 'إعادة تفعيل المستخدم'
                                      : 'Re-enable User'
                                    : isArabic
                                      ? 'تعطيل المستخدم'
                                      : 'Disable User'
                                }
                                style={{
                                  width: '32px',
                                  height: '32px',
                                  borderRadius: '8px',
                                  border: '1px solid #e2e8f0',
                                  background: '#ffffff',
                                  color: isDisabled ? '#059669' : '#d97706',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: isBusy ? 'not-allowed' : 'pointer',
                                }}
                              >
                                {isDisabled ? <UserCheck size={15} /> : <UserX size={15} />}
                              </button>

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleDeleteUser(u)}
                                title={isArabic ? 'حذف المستخدم' : 'Remove User'}
                                style={{
                                  width: '32px',
                                  height: '32px',
                                  borderRadius: '8px',
                                  border: '1px solid #fee2e2',
                                  background: '#fff5f5',
                                  color: '#dc2626',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: isBusy ? 'not-allowed' : 'pointer',
                                }}
                              >
                                <Trash2 size={15} />
                              </button>
                            </>
                          )}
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

      {/* Add / Edit User Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '480px',
              borderRadius: '22px',
              border: '1.5px solid #ede9fe',
              boxShadow: '0 20px 44px rgba(20, 13, 58, 0.14)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '20px 24px 16px',
                borderBottom: '1px solid #f1f5f9',
              }}
            >
              <h3 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 800, color: '#140d3a' }}>
                {editingUser
                  ? isArabic
                    ? 'تعديل بيانات المستخدم'
                    : 'Edit User'
                  : isArabic
                    ? 'إضافة مستخدم جديد للحساب'
                    : 'Add User to Account'}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748b',
                  cursor: 'pointer',
                  padding: '4px',
                  display: 'flex',
                }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitModal}>
              <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {formError && (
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
                    <span>{formError}</span>
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '6px' }}>
                      {t('dashAdmin.details.firstNameLabel')}
                    </label>
                    <input
                      type="text"
                      style={inputStyle}
                      placeholder={t('dashAdmin.details.firstNamePlaceholder')}
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '6px' }}>
                      {t('dashAdmin.details.lastNameLabel')}
                    </label>
                    <input
                      type="text"
                      style={inputStyle}
                      placeholder={t('dashAdmin.details.lastNamePlaceholder')}
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '6px' }}>
                    {t('dashAdmin.details.emailLabel')}
                  </label>
                  <input
                    type="email"
                    style={inputStyle}
                    placeholder="name@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '6px' }}>
                      {t('dashAdmin.details.phoneLabel')}
                    </label>
                    <input
                      type="tel"
                      style={inputStyle}
                      placeholder={t('dashAdmin.details.phonePlaceholder')}
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '6px' }}>
                      {t('dashAdmin.details.mobileLabel')}
                    </label>
                    <input
                      type="tel"
                      style={inputStyle}
                      placeholder={t('dashAdmin.details.mobilePlaceholder')}
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                    />
                  </div>
                </div>

                {canEditRoleInModal && (
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '6px' }}>
                      {t('dashAdmin.details.roleLabel')}
                    </label>
                    <select
                      style={inputStyle}
                      value={role}
                      onChange={(e) => setRole(e.target.value as 'account_user' | 'account_owner')}
                    >
                      <option value="account_user">{t('dashAdmin.roles.account_user')}</option>
                      <option value="account_owner">{t('dashAdmin.roles.account_owner')}</option>
                    </select>
                  </div>
                )}

                {!editingUser && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '10px',
                      background: '#f5f3ff',
                      border: '1px solid #ddd6fe',
                      borderRadius: '10px',
                      padding: '10px 12px',
                      fontSize: '0.82rem',
                      color: '#4c1d95',
                      lineHeight: 1.45,
                    }}
                  >
                    <Mail size={16} style={{ flexShrink: 0, marginTop: 2, color: '#6366f1' }} />
                    <span>{t('dashAdmin.details.activationEmailHint')}</span>
                  </div>
                )}
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '10px',
                  padding: '14px 24px 20px',
                  borderTop: '1px solid #f1f5f9',
                }}
              >
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={submitting}
                  style={{
                    padding: '10px 18px',
                    borderRadius: '11px',
                    border: '1.5px solid #e2e8f0',
                    background: '#ffffff',
                    color: '#475569',
                    fontSize: '0.86rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {t('dashAdmin.details.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    padding: '10px 20px',
                    borderRadius: '11px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #582be8 0%, #4b22ce 100%)',
                    color: '#ffffff',
                    fontSize: '0.86rem',
                    fontWeight: 700,
                    cursor: submitting ? 'not-allowed' : 'pointer',
                    boxShadow: '0 4px 12px rgba(88, 43, 232, 0.25)',
                  }}
                >
                  {submitting && <RefreshCw size={14} className="animate-spin" />}
                  <span>
                    {submitting
                      ? editingUser
                        ? isArabic
                          ? 'جارٍ الحفظ...'
                          : 'Saving...'
                        : t('dashAdmin.details.adding')
                      : editingUser
                        ? isArabic
                          ? 'حفظ التغييرات'
                          : 'Save Changes'
                        : t('dashAdmin.details.createUserBtn')}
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
