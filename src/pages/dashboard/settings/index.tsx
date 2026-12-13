import React, { useState, useEffect } from 'react';
import { useTranslation, Trans } from 'react-i18next';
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
  Tag,
  ChevronRight,
  ShoppingBag,
  PackageCheck,
  Truck,
  X,
  Minus,
  Plus
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { useChildren } from '../../../hooks/useChildren';
import api from '../../../services/api';

type SettingsTab = 'profile' | 'security' | 'alerts' | 'privacy' | 'plan';

export default function SettingsPage() {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const { user, updateUser, displayName, initials } = useAuth();
  const { children } = useChildren();
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');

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
  const [copiedSecret, setCopiedSecret] = useState(false);

  // Plan Selection State
  const [currentPlanId, setCurrentPlanId] = useState<'free' | 'family' | 'advance'>(() => {
    const saved = localStorage.getItem('kidditag_active_plan');
    if (saved === 'free' || saved === 'family' || saved === 'advance') return saved;
    return 'family';
  });
  const [planBillingCycle, setPlanBillingCycle] = useState<'monthly' | 'yearly'>('yearly');
  const [planSwitchNotice, setPlanSwitchNotice] = useState<string | null>(null);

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
      features: (t('pricingDetails.advanceFeatures', { returnObjects: true }) as string[]) || [],
    },
  ];

  const activePlanObj = availablePlans.find((p) => p.id === currentPlanId) || availablePlans[1];

  const handleSwitchPlan = (planId: 'free' | 'family' | 'advance') => {
    setCurrentPlanId(planId);
    localStorage.setItem('kidditag_active_plan', planId);
    const target = availablePlans.find((p) => p.id === planId);
    setPlanSwitchNotice(
      isArabic
        ? `تم التبديل إلى باقة ${target?.name || planId} بنجاح.`
        : `Switched to ${target?.name || planId} plan successfully.`
    );
    setTimeout(() => setPlanSwitchNotice(null), 3500);
  };

  // Hardware Store Modal States
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [selectedHardware, setSelectedHardware] = useState<'wristband' | 'backpack' | 'shoe'>('wristband');
  const [selectedColor, setSelectedColor] = useState('Lavender Purple');
  const [quantity, setQuantity] = useState(1);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderLoading, setOrderLoading] = useState(false);
  const [trackingId, setTrackingId] = useState('');
  const [orderToast, setOrderToast] = useState(false);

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
          safeProxy: true,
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
      const res = await api.post('/auth/2fa/generate');
      const payload = res.data?.data || res.data;
      setQrCodeUrl(payload.qrCodeUrl);
      setSecretCode(payload.secret);
      setShow2FAModal(true);
    } catch (err: any) {
      alert(err.response?.data?.message || t('dashSettings.errors.init2FAFailed'));
    } finally {
      setTwoFALoading(false);
    }
  };

  // Verify and activate 2FA
  const handleVerify2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!twoFACode || twoFACode.length < 6) {
      setTwoFAError(t('dashSettings.errors.invalid2FACodeLength'));
      return;
    }
    try {
      setTwoFALoading(true);
      setTwoFAError(null);
      await api.post('/auth/2fa/verify-setup', { code: twoFACode.trim() });
      setIs2FAEnabled(true);
      updateUser({ isTwoFactorEnabled: true });
      setShow2FAModal(false);
      setTwoFACode('');
      alert(t('dashSettings.twoFA.enabledAlert'));
    } catch (err: any) {
      setTwoFAError(err.response?.data?.message || t('dashSettings.errors.invalid2FACode'));
    } finally {
      setTwoFALoading(false);
    }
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

  return (
    <div className="dash-view-container" style={{ paddingBottom: '60px' }}>
      
      {/* ── Page Header Row ── */}
      <div className="dash-section-headline-row">
        <div>
          <h2 className="dash-section-h2">{t('dashSettings.header.title')}</h2>
          <p className="dash-card-sub">{t('dashSettings.header.subtitle')}</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: is2FAEnabled ? '#f0fdf4' : '#fffbeb',
            border: is2FAEnabled ? '1.5px solid #bbf7d0' : '1.5px solid #fde68a',
            padding: '8px 14px',
            borderRadius: '12px',
            fontSize: '0.8rem',
            fontWeight: 700,
            color: is2FAEnabled ? '#15803d' : '#b45309'
          }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: is2FAEnabled ? '#16a34a' : '#d97706',
              boxShadow: is2FAEnabled ? '0 0 0 3px rgba(34, 197, 94, 0.2)' : '0 0 0 3px rgba(217, 119, 6, 0.2)'
            }} />
            <span>{is2FAEnabled ? t('dashSettings.header.twoFAActive') : t('dashSettings.header.basicSecurity')}</span>
          </div>
        </div>
      </div>

      {/* ── Two-Column Settings Layout: Left Nav + Right Body ── */}
      <div className="settings-split-layout">
        {/* Left Navigation Panel */}
        <aside className="settings-nav-sidebar">
          {[
            { id: 'profile', label: t('dashSettings.tabs.profile'), icon: User },
            { id: 'security', label: t('dashSettings.tabs.security'), icon: ShieldCheck },
            { id: 'alerts', label: t('dashSettings.tabs.alerts'), icon: Bell },
            { id: 'privacy', label: t('dashSettings.tabs.privacy'), icon: Lock },
            { id: 'plan', label: t('dashSettings.tabs.plan'), icon: CreditCard }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                className={`settings-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id as SettingsTab)}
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
                      placeholder={isArabic ? 'مثال: +34 600 000 000' : 'e.g. +34 600 000 000'}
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
              <div style={{ borderTop: '1px solid #ede9fe', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#140d3a', fontWeight: 700, fontSize: '0.9rem' }}>
                  <MapPin size={16} style={{ color: '#582be8' }} />
                  <span>{isArabic ? 'العنوان' : 'Address'}</span>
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
                      placeholder="e.g. 15008"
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

            <form onSubmit={handleChangePassword} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '18px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '8px' }}>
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
                      boxSizing: 'border-box'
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
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '8px' }}>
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
                      boxSizing: 'border-box'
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
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '8px' }}>
                  {t('dashSettings.security.confirmPasswordLabel')}
                </label>
                <input
                  type="password"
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
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', paddingTop: '6px' }}>
                <button
                  type="submit"
                  disabled={passwordLoading}
                  style={{
                    padding: '10px 22px',
                    borderRadius: '12px',
                    background: '#1e1b4b',
                    color: '#ffffff',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: '0.88rem',
                    cursor: passwordLoading ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    boxShadow: '0 4px 12px rgba(30, 27, 75, 0.25)'
                  }}
                >
                  {passwordLoading && <Loader2 size={15} className="animate-spin" />}
                  <span>{t('dashSettings.security.updatePasswordBtn')}</span>
                </button>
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
                iconColor: '#0ea76b',
                iconBg: '#eaf8f1',
                title: t('dashSettings.privacy.safeProxyTitle'),
                desc: t('dashSettings.privacy.safeProxyDesc'),
                active: prefs.safeProxy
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
                    onClick={() => handleTogglePref(item.id as any)}
                    style={{
                      width: '46px',
                      height: '26px',
                      borderRadius: '999px',
                      background: item.active ? '#0ea76b' : '#cbd5e1',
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

      {/* ── TAB 5: MEMBERSHIP & PLAN ─────────────────────────────────────── */}
      {activeTab === 'plan' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 300px', gap: '24px' }}>
            <div style={{
              background: 'linear-gradient(180deg, #ffffff 0%, #faf8ff 100%)',
              border: '1.5px solid #ede9fe',
              borderRadius: '20px',
              padding: '28px',
              boxShadow: '0 8px 24px rgba(88, 43, 232, 0.04)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', gap: '12px', flexWrap: 'wrap' }}>
                <div>
                  <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#582be8', background: '#f4f0ff', padding: '4px 10px', borderRadius: '999px', textTransform: 'uppercase' }}>
                    {t('dashSettings.plan.activeTierBadge')}
                  </span>
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#140d3a', margin: '10px 0 3px' }}>
                    {activePlanObj.name}
                  </h2>
                  <span style={{ fontSize: '0.84rem', color: '#64748b' }}>{activePlanObj.desc}</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '1.6rem', fontWeight: 800, color: '#140d3a' }}>
                    {planBillingCycle === 'monthly' ? activePlanObj.monthlyPrice : activePlanObj.yearlyPrice}
                  </span>
                  <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600, marginInlineStart: '4px' }}>
                    {planBillingCycle === 'monthly' ? activePlanObj.periodMonthly : activePlanObj.periodYearly}
                  </span>
                </div>
              </div>

              <div style={{ borderTop: '1px solid #ede9fe', paddingTop: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {Array.isArray(activePlanObj.features) && activePlanObj.features.map((feat, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.86rem', color: '#334155' }}>
                    <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#eaf8f1', color: '#0ea76b', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <CheckCircle2 size={14} />
                    </div>
                    <span dangerouslySetInnerHTML={{ __html: feat }} />
                  </div>
                ))}
              </div>
            </div>

            <div style={{
              background: '#ffffff',
              border: '1.5px solid #ede9fe',
              borderRadius: '20px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '0 8px 24px rgba(88, 43, 232, 0.04)'
            }}>
              <div>
                <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: '#f4f0ff', color: '#582be8', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                  <Tag size={20} />
                </div>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#140d3a', margin: '0 0 6px' }}>{t('dashSettings.plan.needExtraTitle')}</h4>
                <p style={{ fontSize: '0.82rem', color: '#64748b', margin: 0, lineHeight: 1.5 }}>
                  {t('dashSettings.plan.needExtraDesc')}
                </p>
              </div>
              
              <button
                type="button"
                onClick={() => { setShowOrderModal(true); setOrderSuccess(false); }}
                style={{
                  marginTop: '20px',
                  width: '100%',
                  padding: '11px 16px',
                  borderRadius: '12px',
                  background: '#f4f0ff',
                  border: '1.5px solid #e4d8ff',
                  color: '#582be8',
                  fontSize: '0.86rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  transition: 'all 0.15s ease'
                }}
              >
                <span>{t('dashSettings.plan.orderHardwareBtn')}</span>
                <ChevronRight size={16} />
              </button>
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
        </div>
      </div>

      {/* ── 2FA QR SETUP MODAL ───────────────────────────────────────────── */}
      {show2FAModal && (
        <div className="modal-overlay" onClick={() => setShow2FAModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{
            maxWidth: '440px',
            borderRadius: '24px',
            padding: '28px',
            border: '1.5px solid #ede9fe',
            boxShadow: '0 20px 40px rgba(20, 13, 58, 0.12)'
          }}>
            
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
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '8px', textAlign: 'center' }}>
                  {t('dashSettings.twoFAModal.enterCodeLabel')}
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={twoFACode}
                  onChange={(e) => setTwoFACode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  autoFocus
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '14px',
                    border: '2px solid #582be8',
                    background: '#fcfbfe',
                    fontSize: '1.4rem',
                    fontWeight: 800,
                    letterSpacing: '6px',
                    textAlign: 'center',
                    outline: 'none',
                    boxSizing: 'border-box',
                    boxShadow: '0 0 0 4px rgba(88, 43, 232, 0.1)'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShow2FAModal(false)}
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
          </div>
        </div>
      )}

    
      {/* ── HARDWARE CATALOG & STORE MODAL ─────────────────────────────── */}
      {showOrderModal && (
        <div className="modal-overlay" onClick={() => setShowOrderModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{
            maxWidth: '560px',
            borderRadius: '24px',
            padding: '28px',
            border: '1.5px solid #ede9fe',
            boxShadow: '0 24px 48px rgba(20, 13, 58, 0.16)',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>

            {orderSuccess ? (
              <div style={{ textAlign: 'center', padding: '30px 10px' }}>
                <div style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: '#f0fdf4',
                  border: '2px solid #86efac',
                  color: '#16a34a',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px',
                  boxShadow: '0 6px 18px rgba(22, 163, 74, 0.2)'
                }}>
                  <PackageCheck size={34} />
                </div>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#140d3a', margin: '0 0 8px' }}>
                  {t('dashSettings.orderModal.confirmedTitle')}
                </h3>
                <p style={{ fontSize: '0.86rem', color: '#64748b', maxWidth: '380px', margin: '0 auto 20px', lineHeight: 1.5 }}>
                  <Trans
                    i18nKey="dashSettings.orderModal.confirmedDesc"
                    values={{
                      quantity,
                      hardware: selectedHardware === 'wristband' ? t('dashSettings.orderModal.hwWristbandFull') : selectedHardware === 'backpack' ? t('dashSettings.orderModal.hwBackpackFull') : t('dashSettings.orderModal.hwShoeFull'),
                      color: t(`dashSettings.orderModal.colors.${selectedColor}`, { defaultValue: selectedColor })
                    }}
                    components={{ strong: <strong /> }}
                  />
                </p>
                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '10px 16px', display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: '#334155', fontWeight: 700, marginBottom: '22px' }}>
                  <Truck size={15} style={{ color: '#582be8' }} />
                  <span>{t('dashSettings.orderModal.trackingEta', { trackingId })}</span>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowOrderModal(false);
                      setOrderToast(true);
                      setTimeout(() => setOrderToast(false), 4000);
                    }}
                    style={{
                      padding: '10px 24px',
                      borderRadius: '12px',
                      background: '#582be8',
                      color: '#ffffff',
                      border: 'none',
                      fontWeight: 700,
                      fontSize: '0.88rem',
                      cursor: 'pointer'
                    }}
                  >
                    {t('dashSettings.orderModal.doneBtn')}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '46px', height: '46px', borderRadius: '14px', background: '#f4f0ff', color: '#582be8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <ShoppingBag size={24} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#140d3a', margin: '0 0 2px' }}>
                        {t('dashSettings.orderModal.title')}
                      </h3>
                      <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                        {t('dashSettings.orderModal.subtitle')}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowOrderModal(false)}
                    style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* 1. Device Type Selector */}
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '10px' }}>
                    {t('dashSettings.orderModal.step1Label')}
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                    {[
                      { id: 'wristband', name: t('dashSettings.orderModal.hwWristbandName'), price: '$8.99', badge: t('dashSettings.orderModal.hwWristbandBadge'), desc: t('dashSettings.orderModal.hwWristbandDesc') },
                      { id: 'backpack', name: t('dashSettings.orderModal.hwBackpackName'), price: '$6.99', badge: t('dashSettings.orderModal.hwBackpackBadge'), desc: t('dashSettings.orderModal.hwBackpackDesc') },
                      { id: 'shoe', name: t('dashSettings.orderModal.hwShoeName'), price: '$5.49', badge: t('dashSettings.orderModal.hwShoeBadge'), desc: t('dashSettings.orderModal.hwShoeDesc') }
                    ].map((item) => {
                      const isSelected = selectedHardware === item.id;
                      return (
                        <div
                          key={item.id}
                          onClick={() => setSelectedHardware(item.id as any)}
                          style={{
                            padding: '12px',
                            borderRadius: '14px',
                            border: isSelected ? '2px solid #582be8' : '1.5px solid #e2e8f0',
                            background: isSelected ? '#faf8ff' : '#ffffff',
                            cursor: 'pointer',
                            textAlign: 'center',
                            transition: 'all 0.15s ease',
                            position: 'relative'
                          }}
                        >
                          <span style={{ fontSize: '0.66rem', fontWeight: 800, color: '#582be8', background: '#ede9fe', padding: '1px 6px', borderRadius: '4px', display: 'inline-block', marginBottom: '4px' }}>
                            {item.badge}
                          </span>
                          <div style={{ fontSize: '0.86rem', fontWeight: 800, color: '#140d3a' }}>{item.name}</div>
                          <div style={{ fontSize: '0.74rem', color: '#64748b', margin: '2px 0 6px' }}>{item.desc}</div>
                          <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#0ea76b' }}>{item.price}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Color Choice */}
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: '8px' }}>
                    {t('dashSettings.orderModal.step2Label')}
                  </label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {[
                      { name: 'Lavender Purple', color: '#582be8' },
                      { name: 'Ocean Sky Blue', color: '#0284c7' },
                      { name: 'Bubblegum Pink', color: '#db2777' },
                      { name: 'Midnight Onyx', color: '#1e293b' }
                    ].map((c) => {
                      const isSelected = selectedColor === c.name;
                      return (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => setSelectedColor(c.name)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '7px 12px',
                            borderRadius: '10px',
                            border: isSelected ? '2px solid #582be8' : '1.5px solid #e2e8f0',
                            background: isSelected ? '#f4f0ff' : '#ffffff',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            fontWeight: 700,
                            color: '#334155'
                          }}
                        >
                          <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: c.color }} />
                          <span>{t(`dashSettings.orderModal.colors.${c.name}`, { defaultValue: c.name })}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Quantity & Pricing */}
                <div style={{
                  background: '#f8fafc',
                  border: '1px solid #ede9fe',
                  borderRadius: '16px',
                  padding: '14px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '22px'
                }}>
                  <div>
                    <span style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: 600 }}>{t('dashSettings.orderModal.quantityLabel')}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px' }}>
                      <button
                        type="button"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#ffffff', border: '1px solid #cbd5e1', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      >
                        <Minus size={14} />
                      </button>
                      <strong style={{ fontSize: '1rem', color: '#140d3a', minWidth: '20px', textAlign: 'center' }}>{quantity}</strong>
                      <button
                        type="button"
                        onClick={() => setQuantity(quantity + 1)}
                        style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#ffffff', border: '1px solid #cbd5e1', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: 600 }}>{t('dashSettings.orderModal.estimatedTotalLabel')}</span>
                    <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#140d3a', marginTop: '2px' }}>
                      {'$' + (quantity * (selectedHardware === 'wristband' ? 8.99 : selectedHardware === 'backpack' ? 6.99 : 5.49)).toFixed(2)}
                    </div>
                    <span style={{ fontSize: '0.7rem', color: '#0ea76b', fontWeight: 700 }}>{t('dashSettings.orderModal.freeShipping')}</span>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setShowOrderModal(false)}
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
                    {t('dashSettings.orderModal.cancel')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
                      const nums = Math.floor(1000 + Math.random() * 9000);
                      const letter = letters[Math.floor(Math.random() * letters.length)];
                      setTrackingId('KT-HW-' + letter + nums);
                      setOrderLoading(true);
                      setTimeout(() => {
                        setOrderLoading(false);
                        setOrderSuccess(true);
                      }, 2000);
                    }}
                    style={{
                      flex: 2,
                      padding: '11px',
                      borderRadius: '12px',
                      background: 'linear-gradient(135deg, #582be8 0%, #4b22ce 100%)',
                      border: 'none',
                      color: '#ffffff',
                      fontWeight: 700,
                      fontSize: '0.88rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      boxShadow: '0 4px 14px rgba(88, 43, 232, 0.35)'
                    }}
                  >
                    {orderLoading ? (
                      <>
                        <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                        <span>{t('dashSettings.orderModal.processingOrder')}</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag size={16} />
                        <span>{t('dashSettings.orderModal.confirmOrderBtn')}</span>
                      </>
                    )}
                  </button>
                </div>
              </>
            )}

          </div>
        </div>
      )}

      {/* ✅ ORDER SUCCESS TOAST */}
      {orderToast && (
        <div style={{
          position: 'fixed',
          bottom: '28px',
          right: '28px',
          background: '#0f172a',
          color: '#ffffff',
          padding: '14px 20px',
          borderRadius: '14px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          boxShadow: '0 8px 30px rgba(0,0,0,0.25)',
          zIndex: 9999,
          fontSize: '0.88rem',
          fontWeight: 600,
          animation: 'slideInToast 0.35s ease'
        }}>
          <PackageCheck size={18} style={{ color: '#4ade80' }} />
          <div>
            <div style={{ fontWeight: 800 }}>{t('dashSettings.orderModal.toastTitle')}</div>
            <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '2px' }}>{t('dashSettings.orderModal.toastSubtitle', { trackingId })}</div>
          </div>
        </div>
      )}

      <style>{'`@keyframes slideInToast { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } } @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`'}</style>

</div>
  );
}
