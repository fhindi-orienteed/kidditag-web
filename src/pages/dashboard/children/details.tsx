import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  ArrowRight,
  Activity,
  Heart,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Save,
  PhoneCall,
  Sparkles,
  ExternalLink,
  User,
  Printer,
} from 'lucide-react';
import { useChildren } from '../../../hooks/useChildren';
import { PrintableSafetyCardModal } from '../../../components/PrintableSafetyCardModal';

const COMMON_ALLERGIES = [
  'Peanuts',
  'Tree Nuts',
  'Dairy / Lactose',
  'Bee Stings',
  'Penicillin',
  'Eggs',
  'Gluten / Celiac',
  'Soy',
  'Latex',
  'Seafood / Shellfish',
];

const COMMON_CONDITIONS = [
  'Asthma',
  'Type 1 Diabetes',
  'Epilepsy / Seizures',
  'Autism Spectrum',
  'Severe Eczema',
  'G6PD Deficiency',
  'Heart Condition',
];

const BLOOD_TYPES = ['Not Specified', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const LANGUAGE_PRESETS = [
  'Arabic & English',
  'Arabic Only',
  'English Only',
  'Arabic, English & French',
  'Spanish & English',
  'Non-verbal / Sign Language',
];

const SEVERITY_LEVELS = [
  { id: 'HIGH', label: 'Severe / Anaphylaxis Risk', labelAr: 'شديدة / خطر صدمة تحسسية', color: '#dc2626', bg: '#fef2f2', border: '#fca5a5' },
  { id: 'MODERATE', label: 'Moderate (Hives / Swelling)', labelAr: 'متوسطة (طفح / تورم)', color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
  { id: 'MILD', label: 'Mild / Dietary Sensitivity', labelAr: 'خفيفة / حساسية غذائية', color: '#059669', bg: '#f0fdf4', border: '#a7f3d0' },
];

const QUICK_FIRST_AID_TEMPLATES = [
  'Carry EpiPen Jr. in front backpack pocket',
  'Ventolin inhaler: 2 puffs if breathing is strained',
  'Fast-acting glucose/juice for low blood sugar',
  'Wears official MedicAlert identification bracelet',
  'Non-verbal under extreme stress - please speak gently',
];

export default function ChildDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const { children, loading, updateChild } = useChildren();

  const childId = Number(id);
  const child = children.find((c) => c.id === childId);

  // Basic profile fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');

  // Medical & Emergency Health File fields
  const [bloodType, setBloodType] = useState('Not Specified');
  const [languages, setLanguages] = useState('Arabic & English');
  const [allergySeverity, setAllergySeverity] = useState('HIGH');
  const [allergies, setAllergies] = useState('');
  const [conditions, setConditions] = useState('');
  const [emergencyInstructions, setEmergencyInstructions] = useState('');

  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showBadgeModal, setShowBadgeModal] = useState(false);

  const todayIso = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (!child) return;

    const parts = (child.name || '').trim().split(/\s+/);
    setFirstName(child.firstName || parts[0] || '');
    setLastName(child.lastName || parts.slice(1).join(' ') || '');
    if (child.dateOfBirth) {
      const d = new Date(child.dateOfBirth);
      setDateOfBirth(Number.isNaN(d.getTime()) ? '' : d.toISOString().split('T')[0]);
    } else {
      setDateOfBirth('');
    }
    setGender(child.gender?.toLowerCase() === 'female' ? 'female' : 'male');

    // Prefer dedicated DB columns, fallback to parsing legacy medicalInfo/allergies
    const rawAllergies = child.allergies || '';
    if (child.allergySeverity) {
      setAllergySeverity(child.allergySeverity);
      setAllergies(
        rawAllergies
          .replace('[Critical: Anaphylaxis]', '')
          .replace('[Moderate]', '')
          .replace('[Mild]', '')
          .trim()
      );
    } else if (rawAllergies.includes('[Critical: Anaphylaxis]')) {
      setAllergySeverity('HIGH');
      setAllergies(rawAllergies.replace('[Critical: Anaphylaxis]', '').trim());
    } else if (rawAllergies.includes('[Moderate]')) {
      setAllergySeverity('MODERATE');
      setAllergies(rawAllergies.replace('[Moderate]', '').trim());
    } else if (rawAllergies.includes('[Mild]')) {
      setAllergySeverity('MILD');
      setAllergies(rawAllergies.replace('[Mild]', '').trim());
    } else {
      setAllergySeverity('HIGH');
      setAllergies(rawAllergies);
    }

    const rawMedical = child.medicalInfo || '';
    if (child.bloodType) {
      setBloodType(child.bloodType);
    } else {
      const bloodMatch = rawMedical.match(/Blood Type:?\s*(AB[+-]|[ABO][+-])/i);
      setBloodType(bloodMatch && BLOOD_TYPES.includes(bloodMatch[1].toUpperCase()) ? bloodMatch[1].toUpperCase() : 'Not Specified');
    }

    if (child.languages !== undefined && child.languages !== null) {
      setLanguages(child.languages);
    } else {
      const langMatch = rawMedical.match(/Languages?:\s*([^\n\r]+)/i);
      setLanguages(langMatch ? langMatch[1].trim() : 'Arabic & English');
    }

    if (child.conditions !== undefined && child.conditions !== null) {
      setConditions(child.conditions);
    } else {
      const condMatch = rawMedical.match(/Conditions:\s*([^\n\r]+)/i);
      setConditions(condMatch ? condMatch[1].trim() : '');
    }

    if (child.emergencyInstructions !== undefined && child.emergencyInstructions !== null) {
      setEmergencyInstructions(child.emergencyInstructions);
    } else {
      const cleanInstructions = rawMedical
        .replace(/Blood Type:?\s*(AB[+-]|[ABO][+-])[,;\s]*/i, '')
        .replace(/Conditions:\s*[^\n\r]+[\n\r]*/i, '')
        .replace(/Languages?:\s*[^\n\r]+[\n\r]*/i, '')
        .trim();
      setEmergencyInstructions(cleanInstructions);
    }
  }, [child]);

  const handleAddAllergyTag = (allergy: string) => {
    const list = allergies.split(',').map((s) => s.trim()).filter(Boolean);
    if (!list.some((item) => item.toLowerCase() === allergy.toLowerCase())) {
      setAllergies(list.length > 0 ? `${allergies.trim()}, ${allergy}` : allergy);
    }
  };

  const handleAddConditionTag = (condition: string) => {
    const list = conditions.split(',').map((s) => s.trim()).filter(Boolean);
    if (!list.some((item) => item.toLowerCase() === condition.toLowerCase())) {
      setConditions(list.length > 0 ? `${conditions.trim()}, ${condition}` : condition);
    }
  };

  const handleAddQuickTemplate = (template: string) => {
    if (!emergencyInstructions.includes(template)) {
      setEmergencyInstructions((prev) => (prev.trim() ? `${prev.trim()}\n${template}` : template));
    }
  };

  const compileMedicalInfo = () => {
    const parts: string[] = [];
    if (bloodType && bloodType !== 'Not Specified') {
      parts.push(`Blood Type: ${bloodType}`);
    }
    if (conditions.trim()) {
      parts.push(`Conditions: ${conditions.trim()}`);
    }
    if (languages.trim()) {
      parts.push(`Languages: ${languages.trim()}`);
    }
    if (emergencyInstructions.trim()) {
      parts.push(emergencyInstructions.trim());
    }
    return parts.join('\n');
  };

  const compileAllergies = () => {
    if (!allergies.trim()) return '';
    const prefix =
      allergySeverity === 'HIGH'
        ? '[Critical: Anaphylaxis] '
        : allergySeverity === 'MODERATE'
          ? '[Moderate] '
          : '[Mild] ';
    return `${prefix}${allergies.trim()}`;
  };

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!child) return;

    try {
      setIsSaving(true);
      setSaveError(null);
      setSaveSuccess(false);

      const trimmedFirst = firstName.trim();
      const trimmedLast = lastName.trim();
      const fullName = [trimmedFirst, trimmedLast].filter(Boolean).join(' ') || child.name;

      await updateChild(child.id, {
        firstName: trimmedFirst || undefined,
        lastName: trimmedLast || undefined,
        name: fullName,
        dateOfBirth: dateOfBirth || undefined,
        gender,
        bloodType,
        languages: languages.trim(),
        allergySeverity,
        conditions: conditions.trim(),
        emergencyInstructions: emergencyInstructions.trim(),
        allergies: compileAllergies(),
        medicalInfo: compileMedicalInfo(),
      });

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3500);
    } catch (err: any) {
      setSaveError(err.message || t('dashMedical.failedUpdateMedical'));
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 320 }}>
        <Loader2 size={32} className="spin" style={{ color: 'var(--brand-purple)' }} />
      </div>
    );
  }

  if (!child) {
    return (
      <div className="dash-view-container">
        <div style={{ background: '#ffffff', borderRadius: 20, padding: 40, textAlign: 'center', border: '1px solid #e7e2f5' }}>
          <h3 style={{ margin: '0 0 8px', color: '#140d3a' }}>
            {isArabic ? 'لم يتم العثور على ملف الطفل' : 'Child profile not found'}
          </h3>
          <button type="button" className="btn-primary" onClick={() => navigate('/dashboard/children')}>
            {isArabic ? 'العودة إلى الأطفال' : 'Back to Childrens'}
          </button>
        </div>
      </div>
    );
  }

  const displayName = [firstName, lastName].filter(Boolean).join(' ') || child.name;
  const firstTagCode = child.tags?.[0]?.tagCode;
  const linkedContacts = child.contacts || [];

  const scoreItems = [
    { ready: Boolean(bloodType && bloodType !== 'Not Specified') },
    { ready: allergies.trim().length > 0 },
    { ready: conditions.trim().length > 0 },
    { ready: emergencyInstructions.trim().length > 0 },
  ];
  const readinessScore = scoreItems.reduce((acc, item) => acc + (item.ready ? 25 : 0), 0);

  return (
    <div className="dash-view-container" style={{ paddingBottom: 60 }}>
      {/* Top Bar: Back + Actions */}
      <div className="dash-section-headline-row">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => navigate('/dashboard/children')}
            style={{ padding: '8px 14px', fontSize: '0.84rem' }}
          >
            {isArabic ? <ArrowRight size={15} /> : <ArrowLeft size={15} />}
            <span>{isArabic ? 'الأطفال' : 'Childrens'}</span>
          </button>

          <div>
            <h2 className="dash-section-h2" style={{ margin: 0 }}>{displayName}</h2>
            <p className="dash-card-sub" style={{ margin: '2px 0 0' }}>
              {isArabic
                ? 'بيانات الطفل والملف الطبي وإعدادات الطوارئ الخاصة بهذا الطفل.'
                : 'Child profile details, medical alerts, allergies, and live responder instructions.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          className="btn-secondary"
          onClick={() => setShowBadgeModal(true)}
          style={{ padding: '9px 16px', fontSize: '0.84rem' }}
        >
          <Printer size={15} />
          <span>{t('dashChildren.generateBadge')}</span>
        </button>
      </div>

      {/* Main Split Grid: Left Form + Right Live Scan Preview */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.35fr) minmax(300px, 380px)', gap: 24, alignItems: 'start' }}>
        <form onSubmit={handleSaveAll} style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          {saveSuccess && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: '#f0fdf4',
              border: '1.5px solid #bbf7d0',
              color: '#15803d',
              padding: '12px 16px',
              borderRadius: 14,
              fontSize: '0.88rem',
              fontWeight: 700,
            }}>
              <CheckCircle2 size={18} />
              <span>{isArabic ? 'تم حفظ بيانات الطفل والملف الطبي بنجاح.' : 'Child profile & medical file saved successfully.'}</span>
            </div>
          )}

          {saveError && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: '#fef2f2',
              border: '1.5px solid #fecaca',
              color: '#b91c1c',
              padding: '12px 16px',
              borderRadius: 14,
              fontSize: '0.88rem',
              fontWeight: 600,
            }}>
              <AlertTriangle size={18} />
              <span>{saveError}</span>
            </div>
          )}

          {/* 1. Child Basic Details Card */}
          <div style={{
            background: '#ffffff',
            borderRadius: 20,
            padding: 26,
            border: '1.5px solid #ede9fe',
            boxShadow: '0 8px 24px rgba(88, 43, 232, 0.04)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: '#f4f0ff', color: '#582be8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <User size={18} />
              </div>
              <h3 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 800, color: '#140d3a' }}>
                {isArabic ? 'بيانات الطفل الأساسية' : 'Child Information'}
              </h3>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: 6 }}>
                  {t('dashChildren.firstNameLabel')}
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1.5px solid #e2e8f0', fontSize: '0.9rem', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: 6 }}>
                  {t('dashChildren.lastNameLabel')}
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1.5px solid #e2e8f0', fontSize: '0.9rem', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: 6 }}>
                  {t('dashChildren.birthDateLabel')}
                </label>
                <input
                  type="date"
                  max={todayIso}
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1.5px solid #e2e8f0', fontSize: '0.9rem', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e293b', marginBottom: 6 }}>
                  {t('dashChildren.sexLabel')}
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {(['male', 'female'] as const).map((sex) => (
                    <button
                      key={sex}
                      type="button"
                      onClick={() => setGender(sex)}
                      style={{
                        padding: '10px 8px',
                        borderRadius: 10,
                        border: gender === sex ? '1.5px solid #582be8' : '1.5px solid #e2e8f0',
                        background: gender === sex ? '#f4f0ff' : '#ffffff',
                        color: gender === sex ? '#582be8' : '#595573',
                        fontWeight: 700,
                        fontSize: '0.84rem',
                        cursor: 'pointer',
                      }}
                    >
                      {t(`dashChildren.${sex}`)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 2. Emergency Health File Card (all sections from Medical & Allergy) */}
          <div style={{
            background: '#ffffff',
            borderRadius: 20,
            padding: 26,
            border: '1.5px solid #ede9fe',
            boxShadow: '0 8px 24px rgba(88, 43, 232, 0.04)',
            display: 'flex',
            flexDirection: 'column',
            gap: 22,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: '#f4f0ff', color: '#582be8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Activity size={18} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 800, color: '#140d3a' }}>
                    {isArabic ? `الملف الطبي الطارئ لـ ${displayName}` : `${displayName}'s Emergency Health File`}
                  </h3>
                  <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: '#64748b' }}>
                    {isArabic
                      ? 'متاح فوراً للمسعفين وأطباء الطوارئ عند مسح بطاقة الطفل.'
                      : 'Instantly accessible by first responders, EMTs, and ER physicians upon scanning.'}
                  </p>
                </div>
              </div>

              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: '#eaf8f1',
                border: '1px solid #b9eed5',
                color: '#0a8453',
                padding: '6px 12px',
                borderRadius: 999,
                fontSize: '0.75rem',
                fontWeight: 700,
              }}>
                <ShieldCheck size={14} />
                <span>{isArabic ? 'محمي سحابياً' : 'Verified Cloud Protected'}</span>
              </span>
            </div>

            {/* Blood Type Group */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, gap: 8, flexWrap: 'wrap' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#140d3a' }}>
                  {isArabic ? 'فصيلة الدم' : 'Blood Type Group'}
                </label>
                <span style={{ fontSize: '0.74rem', color: '#8d89a5' }}>
                  {isArabic ? 'مطلوبة لفرق الطوارئ' : 'Required by emergency trauma teams'}
                </span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {BLOOD_TYPES.map((bt) => {
                  const active = bloodType === bt;
                  return (
                    <button
                      key={bt}
                      type="button"
                      onClick={() => setBloodType(bt)}
                      style={{
                        padding: '7px 14px',
                        borderRadius: 10,
                        border: active ? '1.5px solid #dc2626' : '1px solid #e2e8f0',
                        background: active ? '#fef2f2' : '#ffffff',
                        color: active ? '#dc2626' : '#334155',
                        fontWeight: 700,
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                      }}
                    >
                      {bt}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Spoken & Understood Languages */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, gap: 8, flexWrap: 'wrap' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#140d3a' }}>
                  {isArabic ? 'اللغات التي يتحدثها ويفهمها الطفل' : 'Spoken & Understood Languages'}
                </label>
                <span style={{ fontSize: '0.74rem', color: '#582be8', fontWeight: 600 }}>
                  {isArabic ? 'مهمة للتواصل مع الطفل المفقود' : 'Crucial for responders talking to lost child'}
                </span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 10 }}>
                {LANGUAGE_PRESETS.map((lang) => {
                  const active = languages === lang;
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setLanguages(lang)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 10,
                        border: active ? '1.5px solid #582be8' : '1px solid #e2e8f0',
                        background: active ? '#f4f0ff' : '#ffffff',
                        color: active ? '#582be8' : '#475569',
                        fontWeight: 600,
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                      }}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
              <input
                type="text"
                value={languages}
                onChange={(e) => setLanguages(e.target.value)}
                placeholder="e.g. Arabic & English"
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1.5px solid #e2e8f0', fontSize: '0.88rem', boxSizing: 'border-box' }}
              />
            </div>

            {/* Allergies & Critical Triggers */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, gap: 8, flexWrap: 'wrap' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#140d3a' }}>
                  {isArabic ? 'الحساسية والمحفزات الحرجة' : 'Allergies & Critical Triggers'}
                </label>
                <span style={{ fontSize: '0.74rem', color: '#dc2626', fontWeight: 600 }}>
                  {isArabic ? 'تنبيه حساسية عالي الأولوية' : 'High-priority anaphylaxis alert'}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 10 }}>
                {SEVERITY_LEVELS.map((lvl) => {
                  const active = allergySeverity === lvl.id;
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => setAllergySeverity(lvl.id)}
                      style={{
                        padding: '9px 10px',
                        borderRadius: 10,
                        border: active ? `1.5px solid ${lvl.color}` : '1px solid #e2e8f0',
                        background: active ? lvl.bg : '#ffffff',
                        color: active ? lvl.color : '#475569',
                        fontWeight: 700,
                        fontSize: '0.78rem',
                        cursor: 'pointer',
                      }}
                    >
                      {isArabic ? lvl.labelAr : lvl.label}
                    </button>
                  );
                })}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                {COMMON_ALLERGIES.map((al) => (
                  <button
                    key={al}
                    type="button"
                    onClick={() => handleAddAllergyTag(al)}
                    style={{
                      padding: '5px 10px',
                      borderRadius: 8,
                      border: '1px solid #fed7aa',
                      background: '#fff7ed',
                      color: '#c2410c',
                      fontSize: '0.76rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    + {al}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                placeholder="e.g. Peanuts, Penicillin, Tree nuts..."
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1.5px solid #e2e8f0', fontSize: '0.88rem', boxSizing: 'border-box' }}
              />
            </div>

            {/* Chronic Conditions & Health Alerts */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, gap: 8, flexWrap: 'wrap' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#140d3a' }}>
                  {isArabic ? 'الحالات المزمنة والتنبيهات الصحية' : 'Chronic Conditions & Health Alerts'}
                </label>
                <span style={{ fontSize: '0.74rem', color: '#2563eb', fontWeight: 600 }}>
                  {isArabic ? 'تساعد المسعفين الأوائل' : 'Informs first-aid responders'}
                </span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                {COMMON_CONDITIONS.map((cond) => (
                  <button
                    key={cond}
                    type="button"
                    onClick={() => handleAddConditionTag(cond)}
                    style={{
                      padding: '5px 10px',
                      borderRadius: 8,
                      border: '1px solid #bfdbfe',
                      background: '#eff6ff',
                      color: '#1d4ed8',
                      fontSize: '0.76rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    + {cond}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={conditions}
                onChange={(e) => setConditions(e.target.value)}
                placeholder="e.g. Type 1 Diabetes, Asthma, Epilepsy..."
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1.5px solid #e2e8f0', fontSize: '0.88rem', boxSizing: 'border-box' }}
              />
            </div>

            {/* Emergency First Aid & Medication Instructions */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, gap: 8, flexWrap: 'wrap' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#140d3a' }}>
                  {isArabic ? 'تعليمات الإسعافات الأولية والأدوية' : 'Emergency First Aid & Medication Instructions'}
                </label>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.74rem', color: '#582be8', fontWeight: 600 }}>
                  <Sparkles size={13} />
                  <span>{isArabic ? 'قوالب سريعة' : 'Quick First-Aid Templates'}</span>
                </span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                {QUICK_FIRST_AID_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl}
                    type="button"
                    onClick={() => handleAddQuickTemplate(tpl)}
                    style={{
                      padding: '5px 10px',
                      borderRadius: 8,
                      border: '1px solid #e4d8ff',
                      background: '#f4f0ff',
                      color: '#582be8',
                      fontSize: '0.76rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    {tpl}
                  </button>
                ))}
              </div>

              <textarea
                value={emergencyInstructions}
                onChange={(e) => setEmergencyInstructions(e.target.value)}
                rows={4}
                placeholder={isArabic ? 'أضف تعليمات واضحة للمسعفين في حالات الطوارئ...' : 'Add clear medication or first-aid instructions for emergency responders...'}
                style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1.5px solid #e2e8f0', fontSize: '0.88rem', fontFamily: 'inherit', boxSizing: 'border-box', resize: 'vertical' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 6 }}>
              <button
                type="submit"
                className="btn-primary"
                disabled={isSaving}
                style={{ padding: '11px 24px', fontSize: '0.9rem' }}
              >
                {isSaving ? <Loader2 size={16} className="spin" /> : <Save size={16} />}
                <span>{isSaving ? (isArabic ? 'جاري الحفظ...' : 'Saving...') : (isArabic ? 'حفظ التغييرات' : 'Save Changes')}</span>
              </button>
            </div>
          </div>
        </form>

        {/* Right Column: Sticky Live Scan Preview + Readiness */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, position: 'sticky', top: 20 }}>
          {/* Medical Readiness Card */}
          <div style={{
            background: '#ffffff',
            borderRadius: 20,
            padding: 20,
            border: '1.5px solid #ede9fe',
            boxShadow: '0 8px 24px rgba(88, 43, 232, 0.04)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ fontSize: '0.84rem', fontWeight: 800, color: '#140d3a' }}>
                {isArabic ? 'جاهزية الملف الطبي' : 'Medical Readiness'}
              </span>
              <span style={{ fontSize: '0.92rem', fontWeight: 800, color: readinessScore >= 75 ? '#0ea76b' : '#582be8' }}>
                {readinessScore}%
              </span>
            </div>
            <div style={{ width: '100%', height: 8, borderRadius: 999, background: '#f1eefb', overflow: 'hidden' }}>
              <div style={{
                width: `${readinessScore}%`,
                height: '100%',
                borderRadius: 999,
                background: readinessScore >= 75 ? '#0ea76b' : '#582be8',
                transition: 'width 0.3s ease',
              }} />
            </div>
          </div>

          {/* Live Phone Scan Preview */}
          <div style={{
            background: '#0f172a',
            borderRadius: 34,
            padding: 12,
            boxShadow: '0 18px 40px rgba(15, 23, 42, 0.22)',
          }}>
            <div style={{
              background: '#ffffff',
              borderRadius: 24,
              padding: 18,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{
                  fontSize: '0.68rem',
                  fontWeight: 800,
                  padding: '3px 8px',
                  borderRadius: 999,
                  background: '#fef2f2',
                  color: '#dc2626',
                }}>
                  LIVE SCAN PREVIEW
                </span>
                <span style={{ fontSize: '0.72rem', color: '#94a3b8', fontFamily: 'monospace' }}>
                  /tag/{firstTagCode ? `${firstTagCode.slice(0, 6)}...` : '***'}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 46,
                  height: 46,
                  borderRadius: '50%',
                  overflow: 'hidden',
                  background: '#f4f0ff',
                  border: '2px solid #582be8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  {child.photoUrl ? (
                    <img src={child.photoUrl} alt={displayName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <Heart size={20} style={{ color: '#582be8' }} />
                  )}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 800, fontSize: '0.96rem', color: '#140d3a' }}>{displayName}</div>
                  <div style={{ fontSize: '0.72rem', color: '#0ea76b', fontWeight: 700 }}>• Smart Safety Tag Active</div>
                  {languages.trim() && (
                    <span style={{
                      display: 'inline-block',
                      marginTop: 4,
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: 999,
                      background: '#f4f0ff',
                      color: '#582be8',
                    }}>
                      Speaks: {languages}
                    </span>
                  )}
                </div>
              </div>

              <div style={{
                background: '#fff8f6',
                border: '1px solid #fecdd3',
                borderRadius: 14,
                padding: 12,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 800, color: '#be123c' }}>
                  <span>♡ Critical Medical Protocol</span>
                  {bloodType !== 'Not Specified' && (
                    <span style={{ background: '#fee2e2', padding: '2px 7px', borderRadius: 6 }}>{bloodType}</span>
                  )}
                </div>
                <div style={{ fontSize: '0.76rem', color: '#334155' }}>
                  <strong style={{ display: 'block', color: '#64748b', fontSize: '0.7rem' }}>Known Allergies</strong>
                  {allergies.trim() || 'None reported'}
                </div>
                {conditions.trim() && (
                  <div style={{ fontSize: '0.76rem', color: '#334155' }}>
                    <strong style={{ display: 'block', color: '#64748b', fontSize: '0.7rem' }}>Conditions</strong>
                    {conditions}
                  </div>
                )}
                <div style={{ fontSize: '0.76rem', color: '#334155' }}>
                  <strong style={{ display: 'block', color: '#64748b', fontSize: '0.7rem' }}>First Aid & Action Instructions</strong>
                  {emergencyInstructions.trim() || 'No specific medical instructions added yet.'}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', marginBottom: 6 }}>
                  1-Click Emergency Calling
                </div>
                {linkedContacts.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {linkedContacts.slice(0, 2).map((ct) => (
                      <div
                        key={ct.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          background: '#eaf8f1',
                          border: '1px solid #b9eed5',
                          borderRadius: 10,
                          padding: '8px 10px',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          color: '#065f46',
                        }}
                      >
                        <span>
                          {ct.name}
                          {ct.relationship ? ` (${ct.relationship})` : ''}
                        </span>
                        <PhoneCall size={13} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>No emergency contacts linked yet.</div>
                )}
              </div>

              {firstTagCode && (
                <a
                  href={`/tag/${firstTagCode}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                  style={{ width: '100%', justifyContent: 'center', fontSize: '0.8rem', padding: '10px 14px', textDecoration: 'none' }}
                >
                  <ExternalLink size={14} />
                  <span>{isArabic ? 'فتح صفحة المسح المباشرة' : 'Open Live Tag Scan Page'}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      <PrintableSafetyCardModal
        child={child}
        isOpen={showBadgeModal}
        onClose={() => setShowBadgeModal(false)}
      />
    </div>
  );
}
