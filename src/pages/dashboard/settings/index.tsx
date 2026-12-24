import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  User,
  Shield,
  ShieldCheck,
  KeyRound,
  QrCode,
  Bell,
  PhoneCall,
  Smartphone,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Check,
  Loader2,
  Eye,
  EyeOff,
  CreditCard,
  MessageSquare,
  MapPin,
  Siren,
  Mail,
  Sparkles,
  Users,
  ChevronRight,
  Wallet,
  Plus,
  Trash2,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { useChildren } from '../../../hooks/useChildren';
import { useTags } from '../../../hooks/useTags';
import { useContacts } from '../../../hooks/useContacts';
import { useBilling } from '../../../hooks/useBilling';
import api from '../../../services/api';
import AccountUsersTab from './AccountUsersTab';
import OtpInput from '../../../components/OtpInput';

type SettingsTab = 'profile' | 'security' | 'alerts' | 'privacy' | 'users' | 'plan' | 'payment';

const VALID_SETTINGS_TABS: SettingsTab[] = ['profile', 'security', 'alerts', 'privacy', 'users', 'plan', 'payment'];

export default function SettingsPage() {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, updateUser, logout, displayName, initials } = useAuth();
  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteAccountError, setDeleteAccountError] = useState('');
  const [deleteAccountSuccess, setDeleteAccountSuccess] = useState('');

  const handleConfirmDeleteAccount = async () => {
    try {
      setDeletingAccount(true);
      setDeleteAccountError('');
      await api.delete('/accounts/current');
      setDeleteAccountSuccess(
        isArabic
          ? 'تم حذف حسابك بنجاح. جارٍ تسجيل الخروج...'
          : 'Your account has been deleted successfully. Signing out...'
      );
      setTimeout(() => {
        logout();
        window.location.href = `/${i18n.language}/login`;
      }, 1200);
    } catch (err: any) {
      setDeleteAccountError(
        err?.message ||
          (isArabic
            ? 'تعذّر حذف الحساب حالياً. يرجى المحاولة مرة أخرى لاحقاً.'
            : 'Unable to delete your account right now. Please try again later.')
      );
    } finally {
      setDeletingAccount(false);
    }
  };
  const { children } = useChildren();
  const { tags } = useTags();
  const { contacts } = useContacts();
  const {
    billing,
    paymentMethods,
    paymentMethodsLoading,
    fetchBilling,
    fetchPaymentMethods,
    switchPlan: switchBillingPlan,
    verifyCheckout,
    openCustomerPortal,
    startAddCardSession,
    setDefaultPaymentMethod,
    removePaymentMethod,
  } = useBilling();
  const initialTabParam = searchParams.get('tab') as SettingsTab | null;
  const [activeTab, setActiveTab] = useState<SettingsTab>(
    initialTabParam && VALID_SETTINGS_TABS.includes(initialTabParam) ? initialTabParam : 'profile'
  );

  const handleSelectTab = (tab: SettingsTab) => {
    setActiveTab(tab);
    setSearchParams({ tab }, { replace: true });
  };

  // Profile Form State
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [stateRegion, setStateRegion] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Security & 2FA State
  const [is2FAEnabled, setIs2FAEnabled] = useState(Boolean(user?.isTwoFactorEnabled));
  const [show2FAModal, setShow2FAModal] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [secretCode, setSecretCode] = useState<string | null>(null);
  const [twoFACode, setTwoFACode] = useState('');
  const [twoFALoading, setTwoFALoading] = useState(false);
  const [twoFAError, setTwoFAError] = useState<string | null>(null);
  const [twoFASuccess, setTwoFASuccess] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState(false);

  // Plan Selection State (synced with backend Stripe billing status)
  const [currentPlanId, setCurrentPlanId] = useState<'free' | 'family' | 'advance'>('free');
  const [planBillingCycle, setPlanBillingCycle] = useState<'monthly' | 'yearly'>('yearly');
  const [planSwitchNotice, setPlanSwitchNotice] = useState<string | null>(null);
  const [planSwitchError, setPlanSwitchError] = useState<string | null>(null);
  const [switchingPlanId, setSwitchingPlanId] = useState<string | null>(null);
  const [openingPortal, setOpeningPortal] = useState(false);

  // Handle return from Stripe Checkout / Setup / Billing Portal query params
  useEffect(() => {
    const tabParam = searchParams.get('tab') as SettingsTab | null;
    const checkoutParam = searchParams.get('checkout');
    const setupParam = searchParams.get('setup');

    const resolvedTab: SettingsTab =
      tabParam && VALID_SETTINGS_TABS.includes(tabParam)
        ? tabParam
        : checkoutParam
          ? 'plan'
          : setupParam
            ? 'payment'
            : activeTab;

    if (resolvedTab !== activeTab) {
      setActiveTab(resolvedTab);
    }

    if (checkoutParam === 'success') {
      const sessionId = searchParams.get('session_id');
      setPlanSwitchNotice(
        isArabic
          ? 'تمت عملية الدفع عبر Stripe بنجاح! تم تحديث باقتك.'
          : 'Stripe payment succeeded! Your subscription is now active.'
      );
      verifyCheckout(sessionId).then(() => {
        fetchPaymentMethods();
      });
      setSearchParams({ tab: 'plan' }, { replace: true });
    } else if (checkoutParam === 'canceled') {
      setPlanSwitchError(
        isArabic ? 'تم إلغاء عملية الدفع.' : 'Checkout was canceled. No charge was made.'
      );
      setSearchParams({ tab: 'plan' }, { replace: true });
    } else if (setupParam === 'success') {
      setPaymentNotice(
        isArabic
          ? 'تم حفظ بطاقة الدفع بنجاح في Stripe.'
          : 'Payment method saved securely in Stripe.'
      );
      fetchBilling();
      fetchPaymentMethods();
      setSearchParams({ tab: 'payment' }, { replace: true });
    } else if (setupParam === 'canceled') {
      setPaymentError(
        isArabic ? 'تم إلغاء إضافة البطاقة.' : 'Adding payment method was canceled.'
      );
      setSearchParams({ tab: 'payment' }, { replace: true });
    }
  }, [searchParams, activeTab, fetchBilling, fetchPaymentMethods, verifyCheckout, isArabic, setSearchParams]);

  useEffect(() => {
    if (billing) {
      setCurrentPlanId(billing.plan || 'free');
      setPlanBillingCycle(billing.billingCycle || 'yearly');
    }
  }, [billing]);

  const availablePlans = [
    {
      id: 'free' as const,
      name: t('pricing.explorer.name'),
      desc: t('pricing.explorer.desc'),
      monthlyPrice: t('pricingDetails.freeLabel'),
      yearlyPrice: t('pricingDetails.freeLabel'),
      periodMonthly: t('pricing.foreverWithTag'),
      periodYearly: t('pricing.foreverWithTag'),
      isFree: true,
      limits: { children: 1 as number | null, tags: 1 as number | null, contacts: 2 as number | null },
      features: (t('pricingDetails.explorerFeatures', { returnObjects: true }) as string[]) || [],
    },
    {
      id: 'family' as const,
      name: t('pricingDetails.familyCareName'),
      desc: t('pricingDetails.familyCareDesc'),
      monthlyPrice: '$1.99',
      yearlyPrice: '$19.99',
      periodMonthly: t('pricing.perMonth'),
      periodYearly: t('dashSettings.plan.perYear'),
      isFree: false,
      recommended: true,
      limits: { children: 10 as number | null, tags: 10 as number | null, contacts: 20 as number | null },
      features: (t('pricingDetails.familyFeatures', { returnObjects: true }) as string[]) || [],
    },
    {
      id: 'advance' as const,
      name: t('pricingDetails.advanceName'),
      desc: t('pricingDetails.advanceDesc'),
      monthlyPrice: '$9.99',
      yearlyPrice: '$99.99',
      periodMonthly: t('pricing.perMonth'),
      periodYearly: t('dashSettings.plan.perYear'),
      isFree: false,
      limits: { children: null as number | null, tags: null as number | null, contacts: null as number | null },
      features: (t('pricingDetails.advanceFeatures', { returnObjects: true }) as string[]) || [],
    },
  ];

  const activePlanObj = availablePlans.find((p) => p.id === currentPlanId) || availablePlans[1];

  const handleSwitchPlan = async (planId: 'free' | 'family' | 'advance') => {
    const target = availablePlans.find((p) => p.id === planId);
    if (planId === 'free' && billing?.hasActiveSubscription) {
      const confirmed = window.confirm(
        isArabic
          ? 'هل أنت متأكد من إلغاء اشتراكك المدفوع والعودة إلى الباقة المجانية في نهاية فترة الفوترة؟'
          : 'Cancel your paid subscription and switch to Free at the end of your current billing period?'
      );
      if (!confirmed) return;
    }

    try {
      setSwitchingPlanId(planId);
      setPlanSwitchError(null);
      setPlanSwitchNotice(null);

      const res = await switchBillingPlan(planId, planBillingCycle);

      if (res?.requiresCheckout && res.checkoutUrl) {
        window.location.href = res.checkoutUrl;
        return;
      }

      if (planId === 'free' && res?.cancelAtPeriodEnd) {
        setPlanSwitchNotice(
          isArabic
            ? 'تم جدولة إلغاء اشتراكك في نهاية فترة الفوترة الحالية.'
            : 'Subscription scheduled to cancel at the end of your current billing period.'
        );
      } else {
        setPlanSwitchNotice(
          isArabic
            ? `تم التبديل إلى باقة ${target?.name || planId} بنجاح.`
            : `Switched to ${target?.name || planId} plan successfully.`
        );
      }
      setTimeout(() => setPlanSwitchNotice(null), 4500);
    } catch (err: any) {
      setPlanSwitchError(err.message || (isArabic ? 'تعذر تحديث الباقة.' : 'Failed to switch plan.'));
    } finally {
      setSwitchingPlanId(null);
    }
  };

  const handleOpenStripePortal = async () => {
    try {
      setOpeningPortal(true);
      setPaymentNotice(null);
      await openCustomerPortal();
    } catch (err: any) {
      alert(err.message || (isArabic ? 'تعذر فتح بوابة الدفع.' : 'Could not open Stripe billing portal.'));
    } finally {
      setOpeningPortal(false);
    }
  };

  // Stripe Payment Methods UI State
  const [addingCard, setAddingCard] = useState(false);
  const [busyCardId, setBusyCardId] = useState<string | null>(null);
  const [paymentNotice, setPaymentNotice] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const handleAddCardWithStripe = async () => {
    try {
      setAddingCard(true);
      setPaymentError(null);
      setPaymentNotice(null);
      await startAddCardSession();
    } catch (err: any) {
      setPaymentError(err.message || (isArabic ? 'تعذر بدء جلسة إضافة البطاقة عبر Stripe.' : 'Failed to start Stripe card setup session.'));
      setAddingCard(false);
    }
  };

  const handleSetDefaultPayment = async (id: string) => {
    try {
      setBusyCardId(id);
      setPaymentError(null);
      await setDefaultPaymentMethod(id);
      setPaymentNotice(isArabic ? 'تم تحديث طريقة الدفع الافتراضية.' : 'Default payment method updated.');
      setTimeout(() => setPaymentNotice(null), 3000);
    } catch (err: any) {
      setPaymentError(err.message || (isArabic ? 'تعذر تحديث البطاقة الافتراضية.' : 'Failed to set default payment method.'));
    } finally {
      setBusyCardId(null);
    }
  };

  const handleRemovePayment = async (id: string) => {
    if (!window.confirm(isArabic ? 'هل أنت متأكد من حذف هذه البطاقة؟' : 'Remove this payment method from Stripe?')) return;
    try {
      setBusyCardId(id);
      setPaymentError(null);
      await removePaymentMethod(id);
      setPaymentNotice(isArabic ? 'تم حذف البطاقة بنجاح.' : 'Payment method removed.');
      setTimeout(() => setPaymentNotice(null), 3000);
    } catch (err: any) {
      setPaymentError(err.message || (isArabic ? 'تعذر حذف البطاقة.' : 'Failed to remove payment method.'));
    } finally {
      setBusyCardId(null);
    }
  };

  // Change Password State
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Alert & Dispatch Preferences
  const [prefs, setPrefs] = useState(() => {
    const saved = localStorage.getItem('kidditag_user_prefs');
    return saved
      ? JSON.parse(saved)
      : {
          instantSms: true,
          whatsappPing: true,
          emailDigest: false,
          sirenSound: true,
          safeProxy: false,
          hideLastName: false,
          requireFinderConfirm: true
        };
  });

  // Fetch latest profile from API on mount
  useEffect(() => {
    let active = true;
    api.get('/users/me')
      .then((res) => {
        if (!active) return;
        const fresh = res.data?.data || res.data;
        if (fresh) {
          updateUser(fresh);
        }
      })
      .catch(() => {
        // Fallback to cached user in AuthContext
      });
    return () => {
      active = false;
    };
  }, []);

  // Sync profile fields from user
  useEffect(() => {
    if (user) {
      const nameParts = (user.name || '').trim().split(/\s+/);
      setFirstName(user.firstName ?? nameParts[0] ?? '');
      setLastName(user.lastName ?? nameParts.slice(1).join(' ') ?? '');
      setEmail(user.email || '');
      setMobileNumber(user.mobileNumber || '');
      setPhoneNumber(user.phoneNumber || '');
      setStreet(user.street || '');
      setCity(user.city || '');
      setStateRegion(user.state || '');
      setPostalCode(user.postalCode || '');
      setCountry(user.country || '');
      setIs2FAEnabled(Boolean(user.isTwoFactorEnabled));
    }
  }, [user]);

  // Save preferences to localStorage
  const handleTogglePref = (key: keyof typeof prefs) => {
    setPrefs((prev: any) => {
      const updated = { ...prev, [key]: !prev[key] };
      localStorage.setItem('kidditag_user_prefs', JSON.stringify(updated));
      return updated;
    });
  };

  // Save Profile Handler
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setProfileSaving(true);
      setProfileError(null);
      setProfileSuccess(false);

      const trimmedFirst = firstName.trim();
      const trimmedLast = lastName.trim();
      const combinedName = [trimmedFirst, trimmedLast].filter(Boolean).join(' ');

      const res = await api.put('/users/me', {
        firstName: trimmedFirst,
        lastName: trimmedLast,
        name: combinedName || undefined,
        email: email.trim() || undefined,
        mobileNumber: mobileNumber.trim(),
        phoneNumber: phoneNumber.trim(),
        street: street.trim(),
        city: city.trim(),
        state: stateRegion.trim(),
        postalCode: postalCode.trim(),
        country: country.trim(),
      });

      const updatedData = res.data?.data || res.data;
      updateUser(updatedData);

      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3500);
    } catch (err: any) {
      setProfileError(err.response?.data?.message || err.message || t('dashSettings.errors.updateProfileFailed'));
    } finally {
      setProfileSaving(false);
    }
  };

  // Generate 2FA Secret
  const handleStart2FASetup = async () => {
    try {
      setTwoFALoading(true);
      setTwoFAError(null);
      setTwoFASuccess(false);
      setTwoFACode('');
      const res = await api.post('/auth/2fa/generate');
      const payload = res.data?.data || res.data;
      setQrCodeUrl(payload.qrCodeUrl);
      setSecretCode(payload.secret);
      setShow2FAModal(true);
    } catch (err: any) {
      setTwoFAError(err.response?.data?.message || t('dashSettings.errors.init2FAFailed'));
    } finally {
      setTwoFALoading(false);
    }
  };

  // Verify and activate 2FA
  const verify2FASetupCode = async (code: string) => {
    if (twoFALoading) return;
    if (!code || code.length < 6) {
      setTwoFAError(t('dashSettings.errors.invalid2FACodeLength'));
      return;
    }
    try {
      setTwoFALoading(true);
      setTwoFAError(null);
      await api.post('/auth/2fa/verify-setup', { code: code.trim() });
      setIs2FAEnabled(true);
      updateUser({ isTwoFactorEnabled: true });
      setTwoFACode('');
      setTwoFASuccess(true);
    } catch (err: any) {
      setTwoFAError(err.response?.data?.message || t('dashSettings.errors.invalid2FACode'));
    } finally {
      setTwoFALoading(false);
    }
  };

  const handleVerify2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    await verify2FASetupCode(twoFACode);
  };

  const handleClose2FAModal = () => {
    setShow2FAModal(false);
    setTwoFASuccess(false);
    setTwoFAError(null);
    setTwoFACode('');
  };

  // Disable 2FA
  const handleDisable2FA = async () => {
    if (!window.confirm(t('dashSettings.twoFA.disableConfirm'))) {
      return;
    }
    try {
      setTwoFALoading(true);
      await api.post('/auth/2fa/disable');
      setIs2FAEnabled(false);
      updateUser({ isTwoFactorEnabled: false });
    } catch (err: any) {
      alert(err.response?.data?.message || t('dashSettings.errors.disable2FAFailed'));
    } finally {
      setTwoFALoading(false);
    }
  };

  // Change Password Handler
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setPasswordError(t('dashSettings.errors.passwordMinLength'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError(t('dashSettings.errors.passwordsMismatch'));
      return;
    }

    try {
      setPasswordLoading(true);
      setPasswordError(null);
      setPasswordSuccess(false);

      await api.post('/auth/change-password', {
        oldPassword,
        newPassword
      });

      setPasswordSuccess(true);
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPasswordSuccess(false), 4000);
    } catch (err: any) {
      setPasswordError(err.response?.data?.message || t('dashSettings.errors.changePasswordFailed'));
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleCopySecret = () => {
    if (!secretCode) return;
    navigator.clipboard.writeText(secretCode);
    setCopiedSecret(true);
    setTimeout(() => setCopiedSecret(false), 2500);
  };

  const canManageUsers =
    user?.role === 'admin' || user?.role === 'account_owner' || user?.role === 'user';

  const settingsTabs: Array<{
    id: SettingsTab;
    label: string;
    subtitle: string;
    icon: typeof User;
  }> = [
    {
      id: 'profile',
      label: t('dashSettings.tabs.profile'),
      subtitle: t('dashSettings.profile.subtitle'),
      icon: User,
    },
    {
      id: 'security',
      label: t('dashSettings.tabs.security'),
      subtitle: isArabic
        ? 'إدارة كلمة المرور والمصادقة الثنائية لحماية حسابك.'
        : 'Manage your password and two-factor authentication to protect your account.',
      icon: ShieldCheck,
    },
    {
      id: 'alerts',
      label: t('dashSettings.tabs.alerts'),
      subtitle: isArabic
        ? 'تحكم في إشعارات الرسائل النصية والواتساب وتنبيهات المسح الفوري.'
        : 'Control instant SMS, WhatsApp pings, email alerts, and scan notifications.',
      icon: Bell,
    },
    {
      id: 'privacy',
      label: t('dashSettings.tabs.privacy'),
      subtitle: isArabic
        ? 'اضبط خيارات الخصوصية وإخفاء رقم الهاتف والبيانات المعروضة عند المسح.'
        : 'Configure phone masking and privacy controls shown when a tag is scanned.',
      icon: Lock,
    },
    ...(canManageUsers
      ? [
          {
            id: 'users' as SettingsTab,
            label: isArabic ? 'المستخدمون والصلاحيات' : 'Users & Access',
            subtitle: isArabic
              ? 'إضافة وإدارة مستخدمي الحساب وصلاحيات الوصول الخاصة بهم.'
              : 'Invite and manage users in your account and control their access roles.',
            icon: Users,
          },
        ]
      : []),
    {
      id: 'plan',
      label: t('dashSettings.tabs.plan'),
      subtitle: isArabic
        ? 'استعرض باقتك الحالية أو بدّل الباقة في أي وقت.'
        : 'Manage your current subscription tier or switch plans at any time.',
      icon: CreditCard,
    },
    {
      id: 'payment',
      label: isArabic ? 'طرق الدفع' : 'Payment Methods',
      subtitle: isArabic
        ? 'أضف وأدر بطاقات الدفع وتفاصيل الفوترة الخاصة بحسابك.'
        : 'Add and manage your saved payment cards and billing information.',
      icon: Wallet,
    },
  ];

  const activeTabMeta = settingsTabs.find((tab) => tab.id === activeTab) || settingsTabs[0];

  return (
    <div className="dash-view-container" style={{ paddingBottom: '60px' }}>
      {/* Active Section Header */}
      <div>
        <h2 className="dash-section-h2" style={{ margin: '0 0 4px' }}>{activeTabMeta.label}</h2>
        <p className="dash-card-sub" style={{ margin: 0 }}>{activeTabMeta.subtitle}</p>
      </div>

      {/* ── Two-Column Settings Layout: Left Nav + Right Body ── */}
      <div className="settings-split-layout">
        {/* Left Navigation Panel */}
        <aside className="settings-nav-sidebar">
          {settingsTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                className={`settings-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleSelectTab(tab.id)}
              >
                <span className="settings-nav-item-left">
                  <span className="settings-nav-icon-wrap">
                    <Icon size={16} />
                  </span>
                  <span className="settings-nav-label">{tab.label}</span>
                </span>
                <ChevronRight size={15} className="settings-nav-chevron" />
              </button>
            );
          })}
        </aside>

        {/* Right Content Body */}
        <div className="settings-content-body">

      {/* ── TAB 1: GUARDIAN PROFILE ────────────────────────────────────────── */}
      {activeTab === 'profile' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 320px', gap: '24px' }}>
          
          {/* Main Edit Form Card */}
          <div style={{
            background: '#ffffff',
            borderRadius: '20px',
            padding: '28px',
            border: '1.5px solid #ede9fe',
            boxShadow: '0 8px 24px rgba(88, 43, 232, 0.04)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#f4f0ff', color: '#582be8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <User size={18} />
              </div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#140d3a', margin: 0 }}>
                {t('dashSettings.profile.title')}
              </h2>
            </div>
            <p style={{ fontSize: '0.84rem', color: '#64748b', margin: '0 0 22px' }}>
              {t('dashSettings.profile.subtitle')}
            </p>

            {profileSuccess && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: '#f0fdf4',
                border: '1.5px solid #bbf7d0',
                color: '#15803d',
                padding: '11px 16px',
                borderRadius: '12px',
                marginBottom: '20px',
                fontSize: '0.86rem',
                fontWeight: 600
              }}>
                <CheckCircle2 size={18} />
                <span>{t('dashSettings.profile.success')}</span>
              </div>
            )}

            {profileError && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: '#fef2f2',
                border: '1.5px solid #fecaca',
                color: '#b91c1c',
                padding: '11px 16px',
                borderRadius: '12px',
                marginBottom: '20px',
                fontSize: '0.86rem'
              }}>
                <AlertTriangle size={18} />
                <span>{profileError}</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {/* First Name & Last Name */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, color: '#1e293b', marginBottom: '7px' }}>
                    {isArabic ? 'الاسم الأول' : 'First Name'}
                  </label>
                  <div style={{ position: 'relative' }}>
                    <User size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder={isArabic ? 'مثال: فتحي' : 'e.g. Fathi'}
                      style={{
                        width: '100%',
                        padding: '11px 14px 11px 40px',
                        borderRadius: '12px',
                        border: '1.5px solid #e2e8f0',
                        background: '#fcfbfe',
                        fontSize: '0.92rem',
                        outline: 'none',
                        boxSizing: 'border-box',
                        transition: 'all 0.15s ease'
                      }}
                      onFocus={(e) => { e.currentTarget.style.borderColor = '#582be8'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(88, 43, 232, 0.1)'; }}
                      onBlur={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.boxShadow = 'none'; }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, color: '#1e293b', marginBottom: '7px' }}>
                    {isArabic ? 'اسم العائلة' : 'Last Name'}
                  </label>
                  <div style={{ position: 'relative' }}>
                    <User size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder={isArabic ? 'مثال: هندي' : 'e.g. Hindi'}
                      style={{
                        width: '100%',
                        padding: '11px 14px 11px 40px',
                        borderRadius: '12px',
                        border: '1.5px solid #e2e8f0',
                        background: '#fcfbfe',
                        fontSize: '0.92rem',
                        outline: 'none',
                        boxSizing: 'border-box',
                        transition: 'all 0.15s ease'
                      }}
                      onFocus={(e) => { e.currentTarget.style.borderColor = '#582be8'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(88, 43, 232, 0.1)'; }}
                      onBlur={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.boxShadow = 'none'; }}
                    />
                  </div>
                </div>
              </div>

              {/* Mobile & Phone */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, color: '#1e293b', marginBottom: '7px' }}>
                    {isArabic ? 'رقم الجوال' : 'Mobile Number'}
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Smartphone size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                    <input
                      type="tel"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder={isArabic ? 'مثال: \u200e+34 600 000 000' : 'e.g. +34 600 000 000'}
                      style={{
                        width: '100%',
                        padding: '11px 14px 11px 40px',
                        borderRadius: '12px',
                        border: '1.5px solid #e2e8f0',
                        background: '#fcfbfe',
                        fontSize: '0.92rem',
                        outline: 'none',
                        boxSizing: 'border-box',
                        transition: 'all 0.15s ease'
                      }}
                      onFocus={(e) => { e.currentTarget.style.borderColor = '#582be8'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(88, 43, 232, 0.1)'; }}
                      onBlur={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.boxShadow = 'none'; }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, color: '#1e293b', marginBottom: '7px' }}>
                    {isArabic ? 'رقم الهاتف' : 'Phone Number'}
                  </label>
                  <div style={{ position: 'relative' }}>
                    <PhoneCall size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder={t('dashSettings.profile.phonePlaceholder')}
                      style={{
                        width: '100%',
                        padding: '11px 14px 11px 40px',
                        borderRadius: '12px',
                        border: '1.5px solid #e2e8f0',
                        background: '#fcfbfe',
                        fontSize: '0.92rem',
                        outline: 'none',
                        boxSizing: 'border-box',
                        transition: 'all 0.15s ease'
                      }}
                      onFocus={(e) => { e.currentTarget.style.borderColor = '#582be8'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(88, 43, 232, 0.1)'; }}
                      onBlur={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.boxShadow = 'none'; }}
                    />
                  </div>
                </div>
              </div>

              {/* Email */}
              <div>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, color: '#1e293b', marginBottom: '7px' }}>
                  {t('dashSettings.profile.emailLabel')}
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    style={{
                      width: '100%',
                      padding: '11px 14px 11px 40px',
                      borderRadius: '12px',
                      border: '1.5px solid #e2e8f0',
                      background: '#fcfbfe',
                      fontSize: '0.92rem',
                      outline: 'none',
                      boxSizing: 'border-box',
                      transition: 'all 0.15s ease'
                    }}
                    onFocus={(e) => { e.currentTarget.style.borderColor = '#582be8'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(88, 43, 232, 0.1)'; }}
                    onBlur={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.boxShadow = 'none'; }}
                  />
                </div>
              </div>

              {/* Address Section */}
              <div style={{ borderTop: '1px solid #ede9fe', paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#f4f0ff', color: '#582be8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <MapPin size={18} />
                  </div>
                  <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#140d3a', margin: 0 }}>
                    {isArabic ? 'العنوان' : 'Address'}
                  </h2>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '6px' }}>
                    {isArabic ? 'الشارع' : 'Street Address'}
                  </label>
                  <input
                    type="text"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder={isArabic ? 'مثال: شارع الملك فهد، مبنى 12' : 'e.g. 123 Maple Street, Apt 4B'}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid #e2e8f0',
                      background: '#fcfbfe',
                      fontSize: '0.9rem',
                      outline: 'none',
                      boxSizing: 'border-box',
                      transition: 'all 0.15s ease'
                    }}
                    onFocus={(e) => { e.currentTarget.style.borderColor = '#582be8'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(88, 43, 232, 0.1)'; }}
                    onBlur={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.boxShadow = 'none'; }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '6px' }}>
                      {isArabic ? 'المدينة' : 'City'}
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder={isArabic ? 'مثال: الرياض' : 'e.g. A Coruña'}
                      style={{
                        width: '100%',
                        padding: '11px 14px',
                        borderRadius: '12px',
                        border: '1.5px solid #e2e8f0',
                        background: '#fcfbfe',
                        fontSize: '0.9rem',
                        outline: 'none',
                        boxSizing: 'border-box',
                        transition: 'all 0.15s ease'
                      }}
                      onFocus={(e) => { e.currentTarget.style.borderColor = '#582be8'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(88, 43, 232, 0.1)'; }}
                      onBlur={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.boxShadow = 'none'; }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '6px' }}>
                      {isArabic ? 'المنطقة / الولاية' : 'State / Province'}
                    </label>
                    <input
                      type="text"
                      value={stateRegion}
                      onChange={(e) => setStateRegion(e.target.value)}
                      placeholder={isArabic ? 'مثال: غاليسيا' : 'e.g. Galicia'}
                      style={{
                        width: '100%',
                        padding: '11px 14px',
                        borderRadius: '12px',
                        border: '1.5px solid #e2e8f0',
                        background: '#fcfbfe',
                        fontSize: '0.9rem',
                        outline: 'none',
                        boxSizing: 'border-box',
                        transition: 'all 0.15s ease'
                      }}
                      onFocus={(e) => { e.currentTarget.style.borderColor = '#582be8'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(88, 43, 232, 0.1)'; }}
                      onBlur={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.boxShadow = 'none'; }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '6px' }}>
                      {isArabic ? 'الرمز البريدي' : 'Postal / ZIP Code'}
                    </label>
                    <input
                      type="text"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder={isArabic ? 'مثال: 15008' : 'e.g. 15008'}
                      style={{
                        width: '100%',
                        padding: '11px 14px',
                        borderRadius: '12px',
                        border: '1.5px solid #e2e8f0',
                        background: '#fcfbfe',
                        fontSize: '0.9rem',
                        outline: 'none',
                        boxSizing: 'border-box',
                        transition: 'all 0.15s ease'
                      }}
                      onFocus={(e) => { e.currentTarget.style.borderColor = '#582be8'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(88, 43, 232, 0.1)'; }}
                      onBlur={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.boxShadow = 'none'; }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '6px' }}>
                      {isArabic ? 'الدولة' : 'Country'}
                    </label>
                    <input
                      type="text"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder={isArabic ? 'مثال: إسبانيا' : 'e.g. Spain'}
                      style={{
                        width: '100%',
                        padding: '11px 14px',
                        borderRadius: '12px',
                        border: '1.5px solid #e2e8f0',
                        background: '#fcfbfe',
                        fontSize: '0.9rem',
                        outline: 'none',
                        boxSizing: 'border-box',
                        transition: 'all 0.15s ease'
                      }}
                      onFocus={(e) => { e.currentTarget.style.borderColor = '#582be8'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(88, 43, 232, 0.1)'; }}
                      onBlur={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.boxShadow = 'none'; }}
                    />
                  </div>
                </div>
              </div>

              <div style={{ paddingTop: '10px', display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="submit"
                  disabled={profileSaving}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '11px 24px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #582be8 0%, #4b22ce 100%)',
                    color: '#ffffff',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    cursor: profileSaving ? 'not-allowed' : 'pointer',
                    boxShadow: '0 4px 14px rgba(88, 43, 232, 0.3)',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {profileSaving ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                  <span>{profileSaving ? t('dashSettings.profile.saving') : t('dashSettings.profile.saveButton')}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: High-Fidelity Guardian Card */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            
            <div style={{
              background: 'linear-gradient(180deg, #ffffff 0%, #faf8ff 100%)',
              border: '1.5px solid #ede9fe',
              borderRadius: '20px',
              padding: '24px 20px',
              textAlign: 'center',
              boxShadow: '0 8px 24px rgba(88, 43, 232, 0.05)'
            }}>
              {/* Avatar with Glow Ring */}
              <div style={{ position: 'relative', width: '74px', height: '74px', margin: '0 auto 14px' }}>
                <div style={{
                  position: 'absolute',
                  inset: '-4px',
                  borderRadius: '50%',
                  border: '2px dashed #c4b5fd',
                  animation: 'spin 12s linear infinite'
                }} />
                <div style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #582be8, #7c3aed)',
                  color: '#ffffff',
                  fontSize: '1.6rem',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 16px rgba(88, 43, 232, 0.35)'
                }}>
                  {initials}
                </div>
              </div>

              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#140d3a', margin: '0 0 4px' }}>
                {displayName}
              </h3>

              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: '#f4f0ff', border: '1px solid #e4d8ff', color: '#6d28d9', padding: '3px 10px', borderRadius: '999px', fontSize: '0.74rem', fontWeight: 700, marginBottom: '16px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#6d28d9' }} />
                <span>{t('dashSettings.profile.card.role')}</span>
              </div>

              {/* Stats Grid */}
              <div style={{
                background: '#ffffff',
                border: '1px solid #ede9fe',
                borderRadius: '14px',
                padding: '12px 14px',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '8px',
                textAlign: 'center'
              }}>
                <div style={{ borderRight: '1px solid #f1f5f9' }}>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#140d3a' }}>{children.length}</div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>{t('dashSettings.profile.card.childrenActive')}</div>
                </div>
                <div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0ea76b' }}>100%</div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>{t('dashSettings.profile.card.safeProxyActive')}</div>
                </div>
              </div>

              <div style={{ marginTop: '14px', borderTop: '1px solid #f1f5f9', paddingTop: '12px', fontSize: '0.76rem', color: '#64748b', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>{t('dashSettings.profile.card.accountId')}</span>
                  <strong style={{ color: '#1e293b' }}>KT-ACC-{user?.accountId || user?.id || 101}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>{t('dashSettings.profile.card.encryptedChannel')}</span>
                  <span style={{ color: '#0ea76b', fontWeight: 700 }}>{t('dashSettings.profile.card.tlsActive')}</span>
                </div>
              </div>
            </div>

            {/* Delete Account Danger Card */}
            <div style={{
              background: '#fff5f5',
              borderRadius: '20px',
              border: '1px solid #fecaca',
              padding: '20px',
              marginTop: '16px',
              textAlign: isArabic ? 'right' : 'left',
            }}>
              <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#991b1b', marginBottom: '6px' }}>
                {isArabic ? 'حذف الحساب' : 'Delete Account'}
              </div>
              <p style={{ fontSize: '0.78rem', color: '#7f1d1d', lineHeight: 1.55, margin: '0 0 12px 0' }}>
                {isArabic
                  ? 'حذف حسابك إجراء نهائي ولا يمكن التراجع عنه. إذا كنت المالك الوحيد للحساب، فسيتم حذف بيانات حسابك والبطاقات المرتبطة به.'
                  : 'Deleting your account is permanent and cannot be undone. If you are the sole member of this account, your account data and associated tags will be removed.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setDeleteAccountError('');
                  setDeleteAccountSuccess('');
                  setShowDeleteAccountModal(true);
                }}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: '1px solid #dc2626',
                  background: '#ffffff',
                  color: '#dc2626',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {isArabic ? 'حذف الحساب' : 'Delete Account'}
              </button>
            </div>

          </div>
        </div>
      )}

      {showDeleteAccountModal && (
        <div
          className="modal-overlay"
          onClick={() => !deletingAccount && setShowDeleteAccountModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1200,
            padding: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            dir={isArabic ? 'rtl' : 'ltr'}
            style={{
              background: '#ffffff',
              borderRadius: '18px',
              padding: '24px',
              width: '100%',
              maxWidth: '460px',
              boxShadow: '0 24px 60px rgba(0,0,0,0.22)',
            }}
          >
            <h3 style={{ margin: '0 0 10px 0', fontSize: '1.1rem', fontWeight: 800, color: '#991b1b' }}>
              {isArabic ? 'تأكيد حذف الحساب' : 'Confirm Account Deletion'}
            </h3>
            <p style={{ margin: '0 0 12px 0', fontSize: '0.86rem', color: '#334155', lineHeight: 1.6 }}>
              {isArabic
                ? 'سيتم حذف حسابك الحالي من النظام بشكل نهائي، وقد تتوقف البطاقات المرتبطة به عن العمل. إذا كان لديك اشتراك مدفوع، فإن هذا الإجراء لا يلغي الفوترة الخارجية تلقائياً في هذه النسخة.'
                : 'Your current account will be permanently deleted from the system, and associated tags may stop working. If you have a paid subscription, external billing is not automatically cancelled in this version.'}
            </p>
            <ul style={{ margin: '0 0 14px 0', paddingInlineStart: '20px', fontSize: '0.82rem', color: '#475569', lineHeight: 1.6 }}>
              <li>{isArabic ? 'ملفات الأطفال المشتركة: لا يتم حذفها تلقائياً عند وجود أولياء أمور آخرين.' : 'Shared child profiles are not automatically deleted if other guardians exist.'}</li>
              <li>{isArabic ? 'البطاقات الذكية المملوكة لهذا الحساب فقط: سيتم حذفها مع الحساب.' : 'Smart tags owned solely by this account will be deleted with it.'}</li>
              <li>{isArabic ? 'الاشتراك والفوترة: يرجى مراجعة حالة اشتراكك قبل الحذف.' : 'Subscription & billing: please review your subscription status before deleting.'}</li>
            </ul>

            {deleteAccountError && (
              <div role="alert" style={{ color: '#dc2626', fontSize: '0.82rem', fontWeight: 600, marginBottom: '12px' }}>
                {deleteAccountError}
              </div>
            )}
            {deleteAccountSuccess && (
              <div role="status" style={{ color: '#059669', fontSize: '0.82rem', fontWeight: 600, marginBottom: '12px' }}>
                {deleteAccountSuccess}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                disabled={deletingAccount}
                onClick={() => setShowDeleteAccountModal(false)}
                className="btn-secondary"
                style={{ padding: '9px 18px', fontSize: '0.84rem' }}
              >
                {isArabic ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={deletingAccount || Boolean(deleteAccountSuccess)}
                onClick={handleConfirmDeleteAccount}
                style={{
                  padding: '9px 18px',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  borderRadius: '10px',
                  border: 'none',
                  background: '#dc2626',
                  color: '#ffffff',
                  cursor: deletingAccount ? 'not-allowed' : 'pointer',
                  opacity: deletingAccount ? 0.7 : 1,
                }}
              >
                {deletingAccount
                  ? (isArabic ? 'جارٍ الحذف...' : 'Deleting...')
                  : (isArabic ? 'تأكيد حذف الحساب' : 'Confirm Delete Account')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 2: SECURITY & 2FA ────────────────────────────────────────── */}
      {activeTab === 'security' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          
          {/* Two-Factor Authentication Card with Light Glow */}
          <div style={{
            background: 'linear-gradient(180deg, #ffffff 0%, #fbfaff 100%)',
            border: is2FAEnabled ? '1.5px solid #bbf7d0' : '1.5px solid #ede9fe',
            borderRadius: '20px',
            padding: '28px',
            boxShadow: '0 8px 24px rgba(88, 43, 232, 0.04)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '14px',
                  background: is2FAEnabled ? '#f0fdf4' : '#fff1f2',
                  border: is2FAEnabled ? '2px solid #86efac' : '2px solid #fecdd3',
                  color: is2FAEnabled ? '#15803d' : '#e11d48',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: is2FAEnabled ? '0 4px 12px rgba(22, 163, 74, 0.15)' : 'none'
                }}>
                  <ShieldCheck size={26} />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#140d3a', margin: 0 }}>
                      {t('dashSettings.security.twoFATitle')}
                    </h3>
                    <span style={{
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      padding: '2px 8px',
                      borderRadius: '999px',
                      background: is2FAEnabled ? '#f0fdf4' : '#fff1f2',
                      color: is2FAEnabled ? '#15803d' : '#e11d48',
                      border: is2FAEnabled ? '1px solid #bbf7d0' : '1px solid #fecdd3'
                    }}>
                      {is2FAEnabled ? t('dashSettings.security.twoFAActiveBadge') : t('dashSettings.security.twoFAOffBadge')}
                    </span>
                  </div>
                  <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
                    {t('dashSettings.security.twoFASubtitle')}
                  </span>
                </div>
              </div>

              {is2FAEnabled ? (
                <button
                  onClick={handleDisable2FA}
                  disabled={twoFALoading}
                  style={{
                    padding: '9px 18px',
                    borderRadius: '12px',
                    background: '#fff1f2',
                    border: '1.5px solid #fecdd3',
                    color: '#e11d48',
                    fontSize: '0.84rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {t('dashSettings.security.disable2FAButton')}
                </button>
              ) : (
                <button
                  onClick={handleStart2FASetup}
                  disabled={twoFALoading}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 20px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #582be8 0%, #4b22ce 100%)',
                    border: 'none',
                    color: '#ffffff',
                    fontSize: '0.86rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 4px 14px rgba(88, 43, 232, 0.3)'
                  }}
                >
                  {twoFALoading ? <Loader2 size={16} className="animate-spin" /> : <QrCode size={16} />}
                  <span>{t('dashSettings.security.enable2FAButton')}</span>
                </button>
              )}
            </div>

            <p style={{ fontSize: '0.84rem', color: '#64748b', lineHeight: 1.55, margin: 0 }}>
              {t('dashSettings.security.twoFADesc')}
            </p>
          </div>

          {/* Change Password Card */}
          <div style={{
            background: '#ffffff',
            borderRadius: '20px',
            padding: '28px',
            border: '1.5px solid #ede9fe',
            boxShadow: '0 8px 24px rgba(88, 43, 232, 0.04)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#f4f0ff', color: '#582be8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <KeyRound size={18} />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#140d3a', margin: 0 }}>
                {t('dashSettings.security.passwordTitle')}
              </h3>
            </div>
            <p style={{ fontSize: '0.84rem', color: '#64748b', margin: '0 0 20px' }}>
              {t('dashSettings.security.passwordSubtitle')}
            </p>

            {passwordSuccess && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: '#f0fdf4',
                border: '1.5px solid #bbf7d0',
                color: '#15803d',
                padding: '11px 16px',
                borderRadius: '12px',
                marginBottom: '20px',
                fontSize: '0.86rem',
                fontWeight: 600
              }}>
                <CheckCircle2 size={18} />
                <span>{t('dashSettings.security.passwordSuccess')}</span>
              </div>
            )}

            {passwordError && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: '#fef2f2',
                border: '1.5px solid #fecaca',
                color: '#b91c1c',
                padding: '11px 16px',
                borderRadius: '12px',
                marginBottom: '20px',
                fontSize: '0.86rem'
              }}>
                <AlertTriangle size={18} />
                <span>{passwordError}</span>
              </div>
            )}

            <form
              onSubmit={handleChangePassword}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '28px',
                alignItems: 'start',
              }}
            >
              {/* Left Column: 3 Stacked Password Fields + Submit Button */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '7px' }}>
                    {t('dashSettings.security.currentPasswordLabel')}
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showOldPassword ? 'text' : 'password'}
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      required
                      placeholder={t('dashSettings.security.currentPasswordPlaceholder')}
                      style={{
                        width: '100%',
                        padding: '10px 38px 10px 14px',
                        borderRadius: '12px',
                        border: '1.5px solid #e2e8f0',
                        background: '#fcfbfe',
                        fontSize: '0.9rem',
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowOldPassword(!showOldPassword)}
                      style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                    >
                      {showOldPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '7px' }}>
                    {t('dashSettings.security.newPasswordLabel')}
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      placeholder={t('dashSettings.security.newPasswordPlaceholder')}
                      style={{
                        width: '100%',
                        padding: '10px 38px 10px 14px',
                        borderRadius: '12px',
                        border: '1.5px solid #e2e8f0',
                        background: '#fcfbfe',
                        fontSize: '0.9rem',
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                    >
                      {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '7px' }}>
                    {t('dashSettings.security.confirmPasswordLabel')}
                  </label>
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    placeholder={t('dashSettings.security.confirmPasswordPlaceholder')}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      border: '1.5px solid #e2e8f0',
                      background: '#fcfbfe',
                      fontSize: '0.9rem',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div style={{ paddingTop: '4px' }}>
                  <button
                    type="submit"
                    disabled={passwordLoading}
                    style={{
                      width: '100%',
                      padding: '11px 22px',
                      borderRadius: '12px',
                      background: '#1e1b4b',
                      color: '#ffffff',
                      border: 'none',
                      fontWeight: 700,
                      fontSize: '0.9rem',
                      cursor: passwordLoading ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      boxShadow: '0 4px 12px rgba(30, 27, 75, 0.25)',
                    }}
                  >
                    {passwordLoading && <Loader2 size={15} className="animate-spin" />}
                    <span>{t('dashSettings.security.updatePasswordBtn')}</span>
                  </button>
                </div>
              </div>

              {/* Right Column: Live Password Requirements Checklist */}
              <div
                style={{
                  background: '#f8f7ff',
                  border: '1.5px solid #ede9fe',
                  borderRadius: '16px',
                  padding: '20px 22px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <Shield size={16} color="#582be8" />
                  <h3 style={{ margin: 0, fontSize: '0.92rem', fontWeight: 800, color: '#140d3a' }}>
                    {isArabic ? 'متطلبات كلمة المرور' : 'Password Requirements'}
                  </h3>
                </div>
                <p style={{ margin: '0 0 14px', fontSize: '0.8rem', color: '#64748b', lineHeight: 1.45 }}>
                  {isArabic
                    ? 'لأفضل حماية لحسابك، يُنصح باستيفاء المعايير التالية:'
                    : 'Follow these guidelines to keep your caregiver account secure:'}
                </p>

                <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {[
                    {
                      met: newPassword.length >= 6,
                      label: isArabic ? '6 أحرف على الأقل (مطلوب)' : 'At least 6 characters long (required)',
                    },
                    {
                      met: /[A-Z]/.test(newPassword) && /[a-z]/.test(newPassword),
                      label: isArabic ? 'أحرف كبيرة وصغيرة (A-Z, a-z)' : 'Mix of uppercase & lowercase letters',
                    },
                    {
                      met: /\d/.test(newPassword),
                      label: isArabic ? 'رقم واحد على الأقل (0-9)' : 'At least one number (0–9)',
                    },
                    {
                      met: /[!@#$%^&*(),.?":{}|<>_\-+=]/.test(newPassword),
                      label: isArabic ? 'رمز خاص واحد على الأقل (!@#$%)' : 'At least one special character (!@#$%)',
                    },
                    {
                      met: newPassword.length > 0 && newPassword === confirmPassword,
                      label: isArabic ? 'تطابق كلمة المرور الجديدة وتأكيدها' : 'New password and confirmation match',
                    },
                  ].map((req, idx) => (
                    <li
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '9px',
                        fontSize: '0.82rem',
                        fontWeight: req.met ? 600 : 500,
                        color: req.met ? '#15803d' : '#475569',
                        transition: 'color 0.15s ease',
                      }}
                    >
                      <span
                        style={{
                          width: '18px',
                          height: '18px',
                          borderRadius: '999px',
                          background: req.met ? '#dcfce7' : '#ede9fe',
                          color: req.met ? '#16a34a' : '#8b5cf6',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Check size={11} strokeWidth={3} />
                      </span>
                      <span>{req.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── TAB 3: ALERT PREFERENCES ────────────────────────────────────── */}
      {activeTab === 'alerts' && (
        <div style={{
          background: '#ffffff',
          borderRadius: '20px',
          padding: '28px',
          border: '1.5px solid #ede9fe',
          boxShadow: '0 8px 24px rgba(88, 43, 232, 0.04)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#f4f0ff', color: '#582be8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bell size={18} />
            </div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#140d3a', margin: 0 }}>
              {t('dashSettings.alerts.title')}
            </h2>
          </div>
          <p style={{ fontSize: '0.84rem', color: '#64748b', margin: '0 0 24px' }}>
            {t('dashSettings.alerts.subtitle')}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[
              {
                id: 'instantSms',
                icon: MessageSquare,
                iconColor: '#2563eb',
                iconBg: '#eff6ff',
                title: t('dashSettings.alerts.instantSmsTitle'),
                desc: t('dashSettings.alerts.instantSmsDesc'),
                active: prefs.instantSms
              },
              {
                id: 'whatsappPing',
                icon: MapPin,
                iconColor: '#0ea76b',
                iconBg: '#eaf8f1',
                title: t('dashSettings.alerts.whatsappTitle'),
                desc: t('dashSettings.alerts.whatsappDesc'),
                active: prefs.whatsappPing
              },
              {
                id: 'sirenSound',
                icon: Siren,
                iconColor: '#dc2626',
                iconBg: '#fee2e2',
                title: t('dashSettings.alerts.sirenTitle'),
                desc: t('dashSettings.alerts.sirenDesc'),
                active: prefs.sirenSound
              },
              {
                id: 'emailDigest',
                icon: Mail,
                iconColor: '#582be8',
                iconBg: '#f4f0ff',
                title: t('dashSettings.alerts.digestTitle'),
                desc: t('dashSettings.alerts.digestDesc'),
                active: prefs.emailDigest
              }
            ].map((item) => {
              const ItemIcon = item.icon;
              return (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '16px 20px',
                    borderRadius: '16px',
                    background: item.active ? 'linear-gradient(135deg, #ffffff 0%, #faf8ff 100%)' : '#ffffff',
                    border: item.active ? '1.5px solid #ddd6fe' : '1.5px solid #f1f5f9',
                    boxShadow: item.active ? '0 4px 16px rgba(88, 43, 232, 0.05)' : 'none',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '12px',
                      background: item.iconBg,
                      color: item.iconColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      <ItemIcon size={20} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#1e293b', marginBottom: '2px' }}>
                        {item.title}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{item.desc}</div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleTogglePref(item.id as any)}
                    style={{
                      width: '46px',
                      height: '26px',
                      borderRadius: '999px',
                      background: item.active ? '#582be8' : '#cbd5e1',
                      border: 'none',
                      position: 'relative',
                      cursor: 'pointer',
                      transition: 'background 0.2s ease',
                      flexShrink: 0
                    }}
                  >
                    <span style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      background: '#ffffff',
                      position: 'absolute',
                      top: '3px',
                      left: item.active ? '23px' : '3px',
                      transition: 'left 0.2s ease',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                    }} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── TAB 4: PRIVACY & SAFE PROXY ─────────────────────────────────── */}
      {activeTab === 'privacy' && (
        <div style={{
          background: '#ffffff',
          borderRadius: '20px',
          padding: '28px',
          border: '1.5px solid #ede9fe',
          boxShadow: '0 8px 24px rgba(88, 43, 232, 0.04)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#f4f0ff', color: '#582be8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Lock size={18} />
            </div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#140d3a', margin: 0 }}>
              {t('dashSettings.privacy.title')}
            </h2>
          </div>
          <p style={{ fontSize: '0.84rem', color: '#64748b', margin: '0 0 24px' }}>
            {t('dashSettings.privacy.subtitle')}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[
              {
                id: 'safeProxy',
                icon: Shield,
                iconColor: '#94a3b8',
                iconBg: '#f1f5f9',
                title: t('dashSettings.privacy.safeProxyTitle'),
                desc: t('dashSettings.privacy.safeProxyDesc'),
                active: false,
                disabled: true,
              },
              {
                id: 'hideLastName',
                icon: User,
                iconColor: '#2563eb',
                iconBg: '#eff6ff',
                title: t('dashSettings.privacy.hideLastNameTitle'),
                desc: t('dashSettings.privacy.hideLastNameDesc'),
                active: prefs.hideLastName
              },
              {
                id: 'requireFinderConfirm',
                icon: CheckCircle2,
                iconColor: '#d97706',
                iconBg: '#fffbeb',
                title: t('dashSettings.privacy.finderConfirmTitle'),
                desc: t('dashSettings.privacy.finderConfirmDesc'),
                active: prefs.requireFinderConfirm
              }
            ].map((item) => {
              const ItemIcon = item.icon;
              return (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '16px 20px',
                    borderRadius: '16px',
                    background: item.active ? 'linear-gradient(135deg, #ffffff 0%, #faf8ff 100%)' : '#ffffff',
                    border: item.active ? '1.5px solid #bbf7d0' : '1.5px solid #f1f5f9',
                    boxShadow: item.active ? '0 4px 16px rgba(14, 167, 107, 0.05)' : 'none',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '12px',
                      background: item.iconBg,
                      color: item.iconColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      <ItemIcon size={20} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#1e293b', marginBottom: '2px' }}>
                        {item.title}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{item.desc}</div>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={Boolean((item as any).disabled)}
                    onClick={() => {
                      if ((item as any).disabled) return;
                      handleTogglePref(item.id as any);
                    }}
                    style={{
                      width: '46px',
                      height: '26px',
                      borderRadius: '999px',
                      background: (item as any).disabled ? '#e2e8f0' : item.active ? '#0ea76b' : '#cbd5e1',
                      border: 'none',
                      position: 'relative',
                      cursor: (item as any).disabled ? 'not-allowed' : 'pointer',
                      opacity: (item as any).disabled ? 0.65 : 1,
                      transition: 'background 0.2s ease',
                      flexShrink: 0
                    }}
                  >
                    <span style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      background: '#ffffff',
                      position: 'absolute',
                      top: '3px',
                      left: item.active ? '23px' : '3px',
                      transition: 'left 0.2s ease',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                    }} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── TAB 5: MEMBERSHIP & PLAN ─────────────────────────────────────── */}
      {activeTab === 'plan' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{
            background: 'linear-gradient(180deg, #ffffff 0%, #faf8ff 100%)',
            border: '1.5px solid #ede9fe',
            borderRadius: '20px',
            padding: '28px',
            boxShadow: '0 8px 24px rgba(88, 43, 232, 0.04)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', gap: '12px', flexWrap: 'wrap' }}>
              <div>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#140d3a', margin: '0 0 4px' }}>
                  {activePlanObj.name}
                </h2>
                <span style={{ fontSize: '0.84rem', color: '#64748b' }}>{activePlanObj.desc}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
                <div>
                  <span style={{ fontSize: '1.6rem', fontWeight: 800, color: '#140d3a' }}>
                    {planBillingCycle === 'monthly' ? activePlanObj.monthlyPrice : activePlanObj.yearlyPrice}
                  </span>
                  <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600, marginInlineStart: '4px' }}>
                    {planBillingCycle === 'monthly' ? activePlanObj.periodMonthly : activePlanObj.periodYearly}
                  </span>
                </div>
                <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#582be8', background: '#f4f0ff', padding: '4px 10px', borderRadius: '999px', textTransform: 'uppercase' }}>
                  {t('dashSettings.plan.activeTierBadge')}
                </span>
              </div>
            </div>

            {/* Usage Progress Section */}
            <div style={{ borderTop: '1px solid #ede9fe', paddingTop: '20px' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '14px' }}>
                {isArabic ? 'استخدام الباقة الحالية' : 'Current Plan Usage'}
              </div>

              <div className="dash-cards-grid-3" style={{ gap: '16px' }}>
                {[
                  {
                    key: 'children',
                    label: isArabic ? 'ملفات الأطفال' : 'Children Profiles',
                    used: children.length,
                    limit: activePlanObj.limits.children,
                    icon: Users,
                  },
                  {
                    key: 'tags',
                    label: isArabic ? 'البطاقات الذكية' : 'Smart Tags',
                    used: tags.length,
                    limit: activePlanObj.limits.tags,
                    icon: QrCode,
                  },
                  {
                    key: 'contacts',
                    label: isArabic ? 'جهات الاتصال' : 'Contacts',
                    used: contacts.length,
                    limit: activePlanObj.limits.contacts,
                    icon: PhoneCall,
                  },
                ].map((metric) => {
                  const Icon = metric.icon;
                  const isUnlimited = metric.limit === null;
                  const pct = isUnlimited
                    ? Math.min(100, metric.used > 0 ? 22 : 6)
                    : Math.min(100, Math.round((metric.used / Math.max(1, metric.limit!)) * 100));
                  const isOverLimit = !isUnlimited && metric.used >= metric.limit!;
                  const isWarning = !isUnlimited && !isOverLimit && pct >= 80;
                  const barColor = isUnlimited
                    ? '#0ea76b'
                    : isOverLimit
                      ? '#dc2626'
                      : isWarning
                        ? '#f59e0b'
                        : '#582be8';
                  const remaining = isUnlimited ? null : Math.max(0, metric.limit! - metric.used);

                  return (
                    <div
                      key={metric.key}
                      style={{
                        background: '#ffffff',
                        border: '1px solid #ece7fb',
                        borderRadius: '14px',
                        padding: '14px 16px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontSize: '0.84rem', fontWeight: 700, color: '#140d3a' }}>
                          <Icon size={15} style={{ color: barColor }} />
                          <span>{metric.label}</span>
                        </span>
                        <span style={{ fontSize: '0.82rem', fontWeight: 800, color: isOverLimit ? '#dc2626' : '#140d3a' }}>
                          {metric.used} / {isUnlimited ? (isArabic ? 'غير محدود' : 'Unlimited') : metric.limit}
                        </span>
                      </div>

                      <div style={{ width: '100%', height: '8px', borderRadius: '999px', background: '#f1eefb', overflow: 'hidden' }}>
                        <div
                          style={{
                            width: `${pct}%`,
                            height: '100%',
                            borderRadius: '999px',
                            background: barColor,
                            transition: 'width 0.35s ease',
                          }}
                        />
                      </div>

                      <div style={{ fontSize: '0.74rem', color: isOverLimit ? '#dc2626' : '#64748b', fontWeight: 600 }}>
                        {isUnlimited
                          ? (isArabic ? 'استخدام غير محدود ضمن باقتك' : 'Unlimited included in your plan')
                          : isOverLimit
                            ? (isArabic ? 'تم الوصول للحد الأقصى للباقة' : 'Plan limit reached')
                            : (isArabic
                              ? `${pct}% مستخدم • متبقي ${remaining}`
                              : `${pct}% used · ${remaining} remaining`)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ── All 3 Available Plans Section ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#140d3a' }}>
                  {isArabic ? 'الباقات المتاحة' : 'Available Plans'}
                </h3>
                <p style={{ margin: '2px 0 0', fontSize: '0.82rem', color: '#64748b' }}>
                  {isArabic ? 'قارن بين الباقات وبدّل باقتك في أي وقت.' : 'Compare all 3 plans and switch your subscription at any time.'}
                </p>
              </div>

              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                background: '#ffffff',
                border: '1.5px solid #ede9fe',
                borderRadius: '12px',
                padding: '4px',
              }}>
                <button
                  type="button"
                  onClick={() => setPlanBillingCycle('monthly')}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    background: planBillingCycle === 'monthly' ? '#582be8' : 'transparent',
                    color: planBillingCycle === 'monthly' ? '#ffffff' : '#64748b',
                  }}
                >
                  {t('pricing.monthly')}
                </button>
                <button
                  type="button"
                  onClick={() => setPlanBillingCycle('yearly')}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    background: planBillingCycle === 'yearly' ? '#582be8' : 'transparent',
                    color: planBillingCycle === 'yearly' ? '#ffffff' : '#64748b',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <span>{t('pricing.yearly')}</span>
                  <span style={{
                    fontSize: '0.68rem',
                    fontWeight: 800,
                    padding: '2px 6px',
                    borderRadius: '999px',
                    background: planBillingCycle === 'yearly' ? 'rgba(255,255,255,0.2)' : '#eaf8f1',
                    color: planBillingCycle === 'yearly' ? '#ffffff' : '#0a8453',
                  }}>
                    {t('pricing.savePercent')}
                  </span>
                </button>
              </div>
            </div>

            {planSwitchNotice && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: '#f0fdf4',
                border: '1.5px solid #bbf7d0',
                color: '#15803d',
                padding: '10px 14px',
                borderRadius: '12px',
                fontSize: '0.84rem',
                fontWeight: 600,
              }}>
                <CheckCircle2 size={16} />
                <span>{planSwitchNotice}</span>
              </div>
            )}

            {planSwitchError && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: '#fef2f2',
                border: '1.5px solid #fecaca',
                color: '#b91c1c',
                padding: '10px 14px',
                borderRadius: '12px',
                fontSize: '0.84rem',
                fontWeight: 600,
              }}>
                <AlertTriangle size={16} />
                <span>{planSwitchError}</span>
              </div>
            )}

            <div className="dash-cards-grid-3">
              {availablePlans.map((plan) => {
                const isActive = plan.id === currentPlanId;
                const priceDisplay = planBillingCycle === 'monthly' ? plan.monthlyPrice : plan.yearlyPrice;
                const periodDisplay = planBillingCycle === 'monthly' ? plan.periodMonthly : plan.periodYearly;

                return (
                  <div
                    key={plan.id}
                    style={{
                      background: isActive ? 'linear-gradient(180deg, #ffffff 0%, #faf8ff 100%)' : '#ffffff',
                      border: isActive ? '2px solid #582be8' : '1.5px solid #ede9fe',
                      borderRadius: '20px',
                      padding: '22px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '14px',
                      boxShadow: isActive ? '0 10px 28px rgba(88, 43, 232, 0.1)' : '0 4px 16px rgba(20, 13, 58, 0.03)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <h4 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 800, color: '#140d3a' }}>
                        {plan.name}
                      </h4>
                      {isActive ? (
                        <span style={{
                          fontSize: '0.7rem',
                          fontWeight: 800,
                          padding: '3px 9px',
                          borderRadius: '999px',
                          background: '#eaf8f1',
                          color: '#0a8453',
                          textTransform: 'uppercase',
                        }}>
                          {isArabic ? 'نشط' : 'Active'}
                        </span>
                      ) : plan.recommended ? (
                        <span style={{
                          fontSize: '0.7rem',
                          fontWeight: 800,
                          padding: '3px 9px',
                          borderRadius: '999px',
                          background: '#f4f0ff',
                          color: '#582be8',
                        }}>
                          {t('pricingDetails.bestValue')}
                        </span>
                      ) : null}
                    </div>

                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b', lineHeight: 1.45, minHeight: '36px' }}>
                      {plan.desc}
                    </p>

                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', paddingBottom: '12px', borderBottom: '1px solid #f1eefb' }}>
                      <span style={{ fontSize: '1.6rem', fontWeight: 800, color: '#140d3a' }}>
                        {priceDisplay}
                      </span>
                      <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>
                        {periodDisplay}
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '9px', flex: 1 }}>
                      {Array.isArray(plan.features) && plan.features.map((feat, idx) => (
                        <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.8rem', color: '#334155', lineHeight: 1.4 }}>
                          <Check size={15} style={{ color: '#0ea76b', flexShrink: 0, marginTop: '2px' }} />
                          <span dangerouslySetInnerHTML={{ __html: feat }} />
                        </div>
                      ))}
                    </div>

                    <div style={{ paddingTop: '8px' }}>
                      {isActive ? (
                        <button
                          type="button"
                          disabled
                          style={{
                            width: '100%',
                            padding: '10px 14px',
                            borderRadius: '12px',
                            background: '#eaf8f1',
                            border: '1.5px solid #b9eed5',
                            color: '#0a8453',
                            fontSize: '0.84rem',
                            fontWeight: 700,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                            cursor: 'default',
                          }}
                        >
                          <CheckCircle2 size={15} />
                          <span>{isArabic ? 'الباقة الحالية' : 'Current Plan'}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSwitchPlan(plan.id)}
                          disabled={switchingPlanId !== null}
                          className="btn-primary"
                          style={{
                            width: '100%',
                            padding: '10px 14px',
                            borderRadius: '12px',
                            fontSize: '0.84rem',
                            fontWeight: 700,
                            justifyContent: 'center',
                          }}
                        >
                          {switchingPlanId === plan.id && <Loader2 size={14} className="spin" />}
                          <span>{isArabic ? `التبديل إلى ${plan.name}` : `Switch to ${plan.name}`}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 6: PAYMENT METHODS ────────────────────────────────────────── */}
      {activeTab === 'payment' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 320px', gap: '24px' }}>
          {/* Saved Cards Column */}
          <div style={{
            background: '#ffffff',
            borderRadius: '20px',
            padding: '28px',
            border: '1.5px solid #ede9fe',
            boxShadow: '0 8px 24px rgba(88, 43, 232, 0.04)',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#f4f0ff', color: '#582be8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Wallet size={18} />
                </div>
                <div>
                  <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#140d3a', margin: 0 }}>
                    {isArabic ? 'البطاقات المحفوظة' : 'Saved Cards'}
                  </h2>
                  <p style={{ fontSize: '0.82rem', color: '#64748b', margin: '2px 0 0' }}>
                    {isArabic ? 'تُستخدم لتجديد باقتك تلقائياً بشكل آمن.' : 'Used for automatic subscription renewals and upgrades.'}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                {billing?.hasStripeCustomer && (
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={handleOpenStripePortal}
                    disabled={openingPortal}
                    style={{ padding: '9px 14px', fontSize: '0.82rem' }}
                  >
                    {openingPortal ? <Loader2 size={15} className="spin" /> : <ExternalLink size={15} />}
                    <span>{isArabic ? 'الفواتير (Stripe)' : 'Invoices (Stripe)'}</span>
                  </button>
                )}
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleAddCardWithStripe}
                  disabled={addingCard}
                  style={{ padding: '9px 16px', fontSize: '0.84rem' }}
                >
                  {addingCard ? <Loader2 size={15} className="spin" /> : <Plus size={15} />}
                  <span>{isArabic ? 'إضافة بطاقة عبر Stripe' : 'Add Card via Stripe'}</span>
                </button>
              </div>
            </div>

            {paymentNotice && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: '#f0fdf4',
                border: '1.5px solid #bbf7d0',
                color: '#15803d',
                padding: '10px 14px',
                borderRadius: '12px',
                fontSize: '0.84rem',
                fontWeight: 600,
              }}>
                <CheckCircle2 size={16} />
                <span>{paymentNotice}</span>
              </div>
            )}

            {paymentError && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: '#fef2f2',
                border: '1.5px solid #fecaca',
                color: '#b91c1c',
                padding: '10px 14px',
                borderRadius: '12px',
                fontSize: '0.84rem',
                fontWeight: 600,
              }}>
                <AlertTriangle size={16} />
                <span>{paymentError}</span>
              </div>
            )}

            {paymentMethodsLoading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                <Loader2 size={24} className="spin" />
              </div>
            ) : paymentMethods.length === 0 ? (
              <div style={{
                border: '1.5px dashed #dcd3f7',
                borderRadius: '16px',
                padding: '40px 20px',
                textAlign: 'center',
                background: '#fcfbfe',
              }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '14px',
                  background: '#f4f0ff',
                  color: '#582be8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 12px',
                }}>
                  <CreditCard size={22} />
                </div>
                <h4 style={{ margin: '0 0 6px', fontSize: '1rem', fontWeight: 800, color: '#140d3a' }}>
                  {isArabic ? 'لا توجد بطاقات دفع محفوظة بعد' : 'No payment methods saved yet'}
                </h4>
                <p style={{ margin: '0 0 18px', fontSize: '0.84rem', color: '#64748b', maxWidth: '340px', marginInline: 'auto' }}>
                  {isArabic
                    ? 'أضف بطاقة ائتمان أو خصم بأمان عبر Stripe لإدارة اشتراكك بسهولة.'
                    : 'Add a credit or debit card securely via Stripe to manage your family subscription.'}
                </p>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleAddCardWithStripe}
                  disabled={addingCard}
                  style={{ display: 'inline-flex', margin: '0 auto' }}
                >
                  {addingCard ? <Loader2 size={15} className="spin" /> : <Plus size={15} />}
                  <span>{isArabic ? 'إضافة طريقة دفع عبر Stripe' : 'Add Payment Method via Stripe'}</span>
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {paymentMethods.map((method) => {
                  const expiryText = method.expMonth && method.expYear
                    ? `${String(method.expMonth).padStart(2, '0')}/${String(method.expYear).slice(-2)}`
                    : '';
                  return (
                    <div
                      key={method.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '12px',
                        padding: '16px 18px',
                        borderRadius: '16px',
                        border: method.isDefault ? '1.5px solid #582be8' : '1px solid #e7e2f5',
                        background: method.isDefault ? '#faf8ff' : '#ffffff',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
                        <div style={{
                          minWidth: '52px',
                          height: '36px',
                          padding: '0 10px',
                          borderRadius: '10px',
                          background: '#140d3a',
                          color: '#ffffff',
                          fontSize: '0.74rem',
                          fontWeight: 800,
                          letterSpacing: '0.03em',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}>
                          {method.brand.toUpperCase()}
                        </div>

                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <span style={{ fontWeight: 800, fontSize: '0.94rem', color: '#140d3a', fontFamily: 'monospace' }}>
                              •••• •••• •••• {method.last4}
                            </span>
                            {method.isDefault && (
                              <span style={{
                                fontSize: '0.68rem',
                                fontWeight: 800,
                                padding: '2px 8px',
                                borderRadius: '999px',
                                background: '#eaf8f1',
                                color: '#0a8453',
                              }}>
                                {isArabic ? 'افتراضي' : 'Default'}
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '3px' }}>
                            {method.holderName ? `${method.holderName} · ` : ''}
                            {expiryText ? `${isArabic ? 'ينتهي' : 'Expires'} ${expiryText}` : ''}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        {!method.isDefault && (
                          <button
                            type="button"
                            onClick={() => handleSetDefaultPayment(method.id)}
                            disabled={busyCardId === method.id}
                            className="btn-secondary"
                            style={{ padding: '7px 12px', fontSize: '0.78rem' }}
                          >
                            {isArabic ? 'تعيين كافتراضي' : 'Set Default'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemovePayment(method.id)}
                          disabled={busyCardId === method.id}
                          className="child-icon-action delete"
                          title={isArabic ? 'حذف البطاقة' : 'Remove card'}
                          aria-label={isArabic ? 'حذف البطاقة' : 'Remove card'}
                        >
                          {busyCardId === method.id ? <Loader2 size={14} className="spin" /> : <Trash2 size={14} />}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Billing Details & Security */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div style={{
              background: '#ffffff',
              borderRadius: '20px',
              padding: '22px',
              border: '1.5px solid #ede9fe',
              boxShadow: '0 8px 24px rgba(88, 43, 232, 0.04)',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}>
              <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#140d3a' }}>
                {isArabic ? 'بيانات الفوترة' : 'Billing Information'}
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.82rem', color: '#475569' }}>
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase' }}>
                    {isArabic ? 'الاسم' : 'Account Holder'}
                  </div>
                  <div style={{ fontWeight: 700, color: '#140d3a', marginTop: '2px' }}>{displayName}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase' }}>
                    {isArabic ? 'بريد الفواتير' : 'Billing Email'}
                  </div>
                  <div style={{ fontWeight: 600, color: '#140d3a', marginTop: '2px' }}>{email || user?.email || '—'}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase' }}>
                    {isArabic ? 'عنوان الفوترة' : 'Billing Address'}
                  </div>
                  <div style={{ fontWeight: 500, color: '#475569', marginTop: '2px', lineHeight: 1.45 }}>
                    {[street, city, stateRegion, postalCode, country].filter(Boolean).join(', ') || (isArabic ? 'لم يتم تحديد عنوان بعد' : 'No address added yet')}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => handleSelectTab('profile')}
                style={{ width: '100%', justifyContent: 'center', fontSize: '0.82rem', padding: '9px 14px' }}
              >
                {isArabic ? 'تعديل في الملف الشخصي' : 'Edit in Profile'}
              </button>
            </div>

            <div style={{
              background: '#f8fafc',
              borderRadius: '18px',
              padding: '18px',
              border: '1px solid #e2e8f0',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px',
            }}>
              <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: '#eaf8f1', color: '#0ea76b', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <ShieldCheck size={18} />
              </div>
              <div style={{ fontSize: '0.78rem', color: '#475569', lineHeight: 1.5 }}>
                <strong style={{ display: 'block', color: '#140d3a', marginBottom: '2px' }}>
                  {isArabic ? 'مدفوعات مشفرة وآمنة' : 'Encrypted & Secure Payments'}
                </strong>
                {isArabic
                  ? 'لا نقوم بتخزين رقم بطاقتك الكامل أو رمز الأمان CVC أبداً.'
                  : 'We never store your full card number or CVC. Only the card brand and last 4 digits are kept for display.'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB: USERS & ACCESS (Account Owner / Admin) ──────────────────── */}
      {activeTab === 'users' && canManageUsers && <AccountUsersTab />}
        </div>
      </div>

      {/* ── 2FA QR SETUP MODAL ───────────────────────────────────────────── */}
      {show2FAModal && (
        <div className="modal-overlay" onClick={handleClose2FAModal}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{
            maxWidth: '440px',
            borderRadius: '24px',
            padding: '28px',
            border: '1.5px solid #ede9fe',
            boxShadow: '0 20px 40px rgba(20, 13, 58, 0.12)'
          }}>
            {twoFASuccess ? (
              <div style={{ textAlign: 'center', padding: '12px 4px 4px' }}>
                <div style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '20px',
                  background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
                  color: '#059669',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px',
                  boxShadow: '0 6px 18px rgba(5, 150, 105, 0.16)'
                }}>
                  <CheckCircle2 size={34} />
                </div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#140d3a', margin: '0 0 8px' }}>
                  {t('dashSettings.twoFA.enabledAlert')}
                </h2>
                <p style={{ fontSize: '0.88rem', color: '#64748b', lineHeight: 1.5, margin: '0 0 24px' }}>
                  {isArabic
                    ? 'حسابك محمي الآن بالمصادقة الثنائية في كل مرة تسجّل فيها الدخول.'
                    : 'Your account is now protected with two-factor authentication every time you sign in.'}
                </p>
                <button
                  type="button"
                  onClick={handleClose2FAModal}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #582be8 0%, #4b22ce 100%)',
                    border: 'none',
                    color: '#ffffff',
                    fontWeight: 700,
                    fontSize: '0.92rem',
                    cursor: 'pointer',
                    boxShadow: '0 4px 14px rgba(88, 43, 232, 0.3)'
                  }}
                >
                  {isArabic ? 'تم' : 'Done'}
                </button>
              </div>
            ) : (
              <>
            <div style={{ textAlign: 'center', marginBottom: '18px' }}>
              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: '16px',
                background: 'linear-gradient(135deg, #f4f0ff 0%, #ede9fe 100%)',
                color: '#582be8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 14px',
                boxShadow: '0 4px 14px rgba(88, 43, 232, 0.15)'
              }}>
                <ShieldCheck size={30} />
              </div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#140d3a', margin: '0 0 6px' }}>
                {t('dashSettings.twoFAModal.title')}
              </h2>
              <p style={{ fontSize: '0.84rem', color: '#64748b', margin: 0 }}>
                {t('dashSettings.twoFAModal.subtitle')}
              </p>
            </div>

            {/* QR Code Frame */}
            {qrCodeUrl && (
              <div style={{
                background: '#ffffff',
                border: '2px solid #ede9fe',
                borderRadius: '20px',
                padding: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 18px',
                maxWidth: '200px',
                boxShadow: '0 4px 16px rgba(88, 43, 232, 0.06)'
              }}>
                <img src={qrCodeUrl} alt={t('dashSettings.twoFAModal.qrAlt')} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: '8px' }} />
              </div>
            )}

            {/* Secret Code Manual Entry */}
            {secretCode && (
              <div style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '9px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '18px'
              }}>
                <div>
                  <span style={{ fontSize: '0.68rem', color: '#94a3b8', display: 'block', fontWeight: 700 }}>{t('dashSettings.twoFAModal.manualKeyLabel')}</span>
                  <code style={{ fontSize: '0.82rem', fontWeight: 800, color: '#334155' }}>{secretCode}</code>
                </div>
                <button
                  type="button"
                  onClick={handleCopySecret}
                  style={{
                    background: copiedSecret ? '#f0fdf4' : '#ffffff',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    color: copiedSecret ? '#16a34a' : '#582be8',
                    cursor: 'pointer',
                    padding: '6px 8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '0.74rem',
                    fontWeight: 700
                  }}
                  title={t('dashSettings.twoFAModal.copySecretTitle')}
                >
                  {copiedSecret ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copiedSecret ? t('dashSettings.twoFAModal.copied') : t('dashSettings.twoFAModal.copy')}</span>
                </button>
              </div>
            )}

            {twoFAError && (
              <div style={{ fontSize: '0.82rem', color: '#b91c1c', background: '#fef2f2', padding: '9px 14px', borderRadius: '10px', marginBottom: '16px', border: '1.5px solid #fecaca' }}>
                {twoFAError}
              </div>
            )}

            {/* Verification Form */}
            <form onSubmit={handleVerify2FA}>
              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '10px', textAlign: 'center' }}>
                  {t('dashSettings.twoFAModal.enterCodeLabel')}
                </label>
                <OtpInput
                  value={twoFACode}
                  onChange={setTwoFACode}
                  onComplete={verify2FASetupCode}
                  disabled={twoFALoading}
                  autoFocus
                />
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={handleClose2FAModal}
                  style={{
                    flex: 1,
                    padding: '11px',
                    borderRadius: '12px',
                    background: '#f1f5f9',
                    border: 'none',
                    color: '#475569',
                    fontWeight: 700,
                    fontSize: '0.88rem',
                    cursor: 'pointer'
                  }}
                >
                  {t('dashSettings.twoFAModal.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={twoFALoading || twoFACode.length < 6}
                  style={{
                    flex: 2,
                    padding: '11px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #582be8 0%, #4b22ce 100%)',
                    border: 'none',
                    color: '#ffffff',
                    fontWeight: 700,
                    fontSize: '0.88rem',
                    cursor: (twoFALoading || twoFACode.length < 6) ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    boxShadow: '0 4px 14px rgba(88, 43, 232, 0.35)'
                  }}
                >
                  {twoFALoading && <Loader2 size={16} className="animate-spin" />}
                  <span>{t('dashSettings.twoFAModal.verifyEnableBtn')}</span>
                </button>
              </div>
            </form>
              </>
            )}
          </div>
        </div>
      )}

      <style>{'@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }'}</style>

    </div>
  );
}
