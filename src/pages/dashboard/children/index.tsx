import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus, Camera, Loader2, CheckCircle2, ShieldCheck, Edit3, Heart, Printer, Trash2, Calendar, Tag, AlertTriangle, HeartPulse, PhoneCall, Check, X, Copy, ExternalLink, QrCode, Activity, Radio, Droplets, Zap, MapPin } from 'lucide-react';
import { useChildren } from '../../../hooks/useChildren';
import { useContacts } from '../../../hooks/useContacts';
import { useBilling } from '../../../hooks/useBilling';
import { useAuth } from '../../../context/AuthContext';
import { PrintableSafetyCardModal } from '../../../components/PrintableSafetyCardModal';
import PlanLimitModal, { getPlanLimit, isAtPlanLimit } from '../../../components/PlanLimitModal';

interface ChildrenPageProps {
  onOpenActivation?: () => void;
}

const RELATIONSHIP_OPTIONS = [
  { value: 'Mother', labelEn: 'Mother', labelEs: 'Madre', labelFr: 'Mère', labelHe: 'אמא', labelAr: 'الأم' },
  { value: 'Father', labelEn: 'Father', labelEs: 'Padre', labelFr: 'Père', labelHe: 'אבא', labelAr: 'الأب' },
  { value: 'Guardian', labelEn: 'Guardian', labelEs: 'Tutor', labelFr: 'Tuteur', labelHe: 'אפוטרופוס', labelAr: 'ولي الأمر' },
  { value: 'Grandmother', labelEn: 'Grandmother', labelEs: 'Abuela', labelFr: 'Grand-mère', labelHe: 'סבתא', labelAr: 'الجدة' },
  { value: 'Grandfather', labelEn: 'Grandfather', labelEs: 'Abuelo', labelFr: 'Grand-père', labelHe: 'סבא', labelAr: 'الجد' },
  { value: 'Aunt', labelEn: 'Aunt', labelEs: 'Tía', labelFr: 'Tante', labelHe: 'דודה', labelAr: 'العمة / الخالة' },
  { value: 'Uncle', labelEn: 'Uncle', labelEs: 'Tío', labelFr: 'Oncle', labelHe: 'דוד', labelAr: 'العم / الخال' },
  { value: 'Sibling', labelEn: 'Sibling', labelEs: 'Hermano / Hermana', labelFr: 'Frère / Sœur', labelHe: 'אח / אחות', labelAr: 'أخ / أخت' },
  { value: 'Nanny / Babysitter', labelEn: 'Nanny / Babysitter', labelEs: 'Niñera', labelFr: 'Nounou / Baby-sitter', labelHe: 'מטפלת / בייביסיטר', labelAr: 'مربية أطفال' },
  { value: 'Pediatrician / Doctor', labelEn: 'Pediatrician / Doctor', labelEs: 'Pediatra / Médico', labelFr: 'Pédiatre / Médecin', labelHe: 'רופא/ת ילדים', labelAr: 'طبيب الأطفال' },
  { value: 'Teacher / School', labelEn: 'Teacher / School', labelEs: 'Profesor / Colegio', labelFr: 'Enseignant / École', labelHe: 'מורה / בית ספר', labelAr: 'المعلم / المدرسة' },
  { value: 'Family Friend', labelEn: 'Family Friend', labelEs: 'Amigo de la familia', labelFr: 'Ami de la famille', labelHe: 'חבר/ת משפחה', labelAr: 'صديق العائلة' },
  { value: 'Other', labelEn: 'Other', labelEs: 'Otro', labelFr: 'Autre', labelHe: 'אחר', labelAr: 'أخرى' },
] as const;

const PRESET_RELATIONSHIP_VALUES = new Set<string>(
  RELATIONSHIP_OPTIONS.filter((r) => r.value !== 'Other').map((r) => r.value)
);

interface ContactLinkRow {
  rowKey: string;
  contactId: number | '';
  relationship: string;
  customRelationship: string;
}

export default function ChildrenPage({ onOpenActivation }: ChildrenPageProps) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { children, loading, error, fetchChildren, updateChild, createChild, deleteChild } = useChildren();
  const { contacts: allContacts, syncChildContacts } = useContacts();
  const { billing } = useBilling();
  const currentPlan = billing?.plan || 'free';
  const maxChildrenAllowed = getPlanLimit(currentPlan, 'children');
  const [showPlanLimitModal, setShowPlanLimitModal] = useState(false);
  const [childToDelete, setChildToDelete] = useState<{ id: number; name: string } | null>(null);
  const [deleteConfirmName, setDeleteConfirmName] = useState('');
  const [deletingChild, setDeletingChild] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const isArabic = i18n.language === 'ar';

  const handleConfirmDeleteChild = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!childToDelete || deletingChild) return;
    if (deleteConfirmName.trim().toLowerCase() !== childToDelete.name.trim().toLowerCase()) return;
    setDeletingChild(true);
    setDeleteError('');
    try {
      await deleteChild(childToDelete.id);
      setChildToDelete(null);
      setDeleteConfirmName('');
    } catch (err: any) {
      setDeleteError(err?.message || t('dashChildren.deleteModal.failed'));
    } finally {
      setDeletingChild(false);
    }
  };

  const handleOpenAddChild = () => {
    if (isAtPlanLimit(currentPlan, 'children', children.length)) {
      setShowPlanLimitModal(true);
      return;
    }
    setShowAddModal(true);
  };

  const [uploadingId, setUploadingId] = useState<number | null>(null);
  const [successId, setSuccessId] = useState<number | null>(null);
  const [activeChildId, setActiveChildId] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // New child modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newFirstName, setNewFirstName] = useState('');
  const [newLastName, setNewLastName] = useState('');
  const [newBirthDate, setNewBirthDate] = useState('');
  const [newChildErrors, setNewChildErrors] = useState<{ firstName?: string; lastName?: string; birthDate?: string }>({});
  const newFirstNameRef = useRef<HTMLInputElement>(null);
  const newLastNameRef = useRef<HTMLInputElement>(null);
  const newBirthDateRef = useRef<HTMLInputElement>(null);

  const validateNewChildField = (field: 'firstName' | 'lastName' | 'birthDate', value: string): string | undefined => {
    const trimmed = value.trim();
    if (field === 'firstName') {
      if (!trimmed) return isArabic ? 'الاسم الأول مطلوب.' : 'First name is required.';
      return undefined;
    }
    if (field === 'lastName') {
      if (!trimmed) return isArabic ? 'اسم العائلة مطلوب.' : 'Last name is required.';
      return undefined;
    }
    if (field === 'birthDate') {
      if (!trimmed) return isArabic ? 'تاريخ الميلاد مطلوب.' : 'Date of birth is required.';
      return undefined;
    }
    return undefined;
  };
  const [newGender, setNewGender] = useState<'male' | 'female'>('male');
  const [newAllergies, setNewAllergies] = useState('');
  const [newMedical, setNewMedical] = useState('');
  const [newContactLinks, setNewContactLinks] = useState<ContactLinkRow[]>([]);
  const [addingChild, setAddingChild] = useState(false);

  // Edit child details modal state
  const [editingChild, setEditingChild] = useState<any | null>(null);
  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editBirthDate, setEditBirthDate] = useState('');
  const [editGender, setEditGender] = useState<'male' | 'female'>('male');
  const [editAllergies, setEditAllergies] = useState('');
  const [editMedical, setEditMedical] = useState('');
  const [editContactLinks, setEditContactLinks] = useState<ContactLinkRow[]>([]);
  const [savingEdit, setSavingEdit] = useState(false);

  const toSyncPayload = (rows: ContactLinkRow[]) =>
    rows
      .filter((r): r is ContactLinkRow & { contactId: number } => typeof r.contactId === 'number')
      .map((r) => {
        const resolved =
          r.relationship === 'Other'
            ? (r.customRelationship.trim() || 'Other')
            : r.relationship.trim();
        return {
          contactId: r.contactId,
          relationship: resolved || undefined,
        };
      });

  const isSpanish = i18n.language === 'es';
  const isFrench = i18n.language === 'fr';
  const isHebrew = i18n.language === 'he';

  const addContactRow = (setter: React.Dispatch<React.SetStateAction<ContactLinkRow[]>>) => {
    setter((prev) => [
      ...prev,
      {
        rowKey: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        contactId: '',
        relationship: '',
        customRelationship: '',
      },
    ]);
  };

  const renderContactLinksPicker = (
    rows: ContactLinkRow[],
    setter: React.Dispatch<React.SetStateAction<ContactLinkRow[]>>
  ) => {
    const usedIds = new Set(
      rows
        .map((r) => r.contactId)
        .filter((id): id is number => typeof id === 'number')
    );
    const canAddMore = rows.length < allContacts.length;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {rows.length === 0 ? (
          <div
            style={{
              padding: '12px 14px',
              borderRadius: 10,
              border: '1px dashed #dcd3f7',
              background: '#faf9fe',
              color: '#8d89a5',
              fontSize: '0.82rem',
              textAlign: 'center',
            }}
          >
            {isArabic
              ? 'لم يتم ربط أي جهة اتصال بعد. اضغط + لإضافة جهة اتصال.'
              : isHebrew
                ? 'עדיין לא שויכו אנשי קשר. לחצו על + להוספת איש קשר.'
                : isSpanish
                  ? 'Sin contactos vinculados. Pulsa + para añadir un contacto.'
                  : isFrench
                    ? 'Aucun contact lié. Cliquez sur + pour ajouter un contact.'
                    : 'No contacts linked yet. Click + to add a contact.'}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 230, overflowY: 'auto' }}>
            {/* Column Headers */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 32px',
                gap: 8,
                fontSize: '0.72rem',
                fontWeight: 700,
                color: '#8d89a5',
                textTransform: 'uppercase',
                letterSpacing: '0.03em',
                padding: '0 2px',
              }}
            >
              <span>{isArabic ? 'جهة الاتصال' : isHebrew ? 'איש קשר' : isSpanish ? 'Contacto' : isFrench ? 'Contact' : 'Contact'}</span>
              <span>{isArabic ? 'صلة القرابة' : isHebrew ? 'קרבה' : isSpanish ? 'Parentesco' : isFrench ? 'Lien' : 'Relation'}</span>
              <span />
            </div>

            {rows.map((row, idx) => (
              <div key={row.rowKey} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr 32px',
                    gap: 8,
                    alignItems: 'center',
                  }}
                >
                  {/* Contact Dropdown */}
                  <select
                    value={row.contactId}
                    onChange={(e) => {
                      const nextId = e.target.value ? Number(e.target.value) : '';
                      const picked = allContacts.find((c) => c.id === nextId);
                      setter((prev) =>
                        prev.map((item, i) => {
                          if (i !== idx) return item;
                          if (!item.relationship && picked?.relationship) {
                            const rel = picked.relationship;
                            const isPreset = PRESET_RELATIONSHIP_VALUES.has(rel);
                            return {
                              ...item,
                              contactId: nextId,
                              relationship: isPreset ? rel : 'Other',
                              customRelationship: isPreset ? '' : rel,
                            };
                          }
                          return { ...item, contactId: nextId };
                        })
                      );
                    }}
                    style={{
                      width: '100%',
                      padding: '9px 10px',
                      borderRadius: 10,
                      border: '1px solid #e7e2f5',
                      background: '#ffffff',
                      fontSize: '0.84rem',
                      fontWeight: row.contactId ? 600 : 400,
                      color: row.contactId ? '#140d3a' : '#8d89a5',
                    }}
                  >
                    <option value="">
                      {isArabic
                        ? 'اختر جهة اتصال...'
                        : isHebrew
                          ? 'בחרו איש קשר...'
                          : isSpanish
                            ? 'Seleccionar contacto...'
                            : isFrench
                              ? 'Sélectionner un contact...'
                              : 'Select contact...'}
                    </option>
                    {allContacts.map((ct) => {
                      const takenElsewhere = usedIds.has(ct.id) && row.contactId !== ct.id;
                      return (
                        <option key={ct.id} value={ct.id} disabled={takenElsewhere}>
                          {ct.name}
                        </option>
                      );
                    })}
                  </select>

                  {/* Relationship Dropdown */}
                  <select
                    value={row.relationship}
                    onChange={(e) =>
                      setter((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, relationship: e.target.value } : item
                        )
                      )
                    }
                    style={{
                      width: '100%',
                      padding: '9px 10px',
                      borderRadius: 10,
                      border: '1px solid #e7e2f5',
                      background: '#ffffff',
                      fontSize: '0.84rem',
                      fontWeight: row.relationship ? 600 : 400,
                      color: row.relationship ? '#140d3a' : '#8d89a5',
                    }}
                  >
                    <option value="">
                      {isArabic
                        ? 'صلة القرابة...'
                        : isHebrew
                          ? 'בחרו קרבה...'
                          : isSpanish
                            ? 'Parentesco...'
                            : isFrench
                              ? 'Sélectionner le lien...'
                              : 'Select relation...'}
                    </option>
                    {RELATIONSHIP_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {isArabic ? opt.labelAr : isHebrew ? opt.labelHe : isSpanish ? opt.labelEs : isFrench ? opt.labelFr : opt.labelEn}
                      </option>
                    ))}
                  </select>

                  {/* Remove Row Button */}
                  <button
                    type="button"
                    onClick={() => setter((prev) => prev.filter((_, i) => i !== idx))}
                    title={isArabic ? 'إزالة' : isHebrew ? 'הסרה' : isSpanish ? 'Eliminar' : isFrench ? 'Supprimer' : 'Remove'}
                    aria-label="Remove contact row"
                    style={{
                      width: 32,
                      height: 36,
                      borderRadius: 9,
                      border: '1px solid #fee2e2',
                      background: '#fff5f5',
                      color: '#dc2626',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                {row.relationship === 'Other' && (
                  <input
                    type="text"
                    value={row.customRelationship}
                    onChange={(e) =>
                      setter((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, customRelationship: e.target.value } : item
                        )
                      )
                    }
                    placeholder={
                      isArabic
                        ? 'أدخل صلة القرابة...'
                        : isHebrew
                          ? 'ציינו קרבה...'
                          : isSpanish
                            ? 'Especificar parentesco...'
                            : isFrench
                              ? 'Préciser le lien...'
                              : 'Specify relationship...'
                    }
                    style={{
                      width: '100%',
                      padding: '7px 10px',
                      borderRadius: 8,
                      border: '1px solid #dcd3f7',
                      fontSize: '0.8rem',
                      boxSizing: 'border-box',
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        )}

        <div>
          <button
            type="button"
            disabled={!canAddMore}
            onClick={() => addContactRow(setter)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 12px',
              borderRadius: 9,
              border: '1px dashed #c4b5fd',
              background: canAddMore ? '#f5f3ff' : '#f8fafc',
              color: canAddMore ? '#582be8' : '#94a3b8',
              fontSize: '0.8rem',
              fontWeight: 700,
              cursor: canAddMore ? 'pointer' : 'not-allowed',
            }}
          >
            <Plus size={14} />
            <span>
              {isArabic
                ? 'إضافة جهة اتصال'
                : isHebrew
                  ? 'הוספת איש קשר'
                  : isSpanish
                    ? 'Añadir contacto'
                    : isFrench
                      ? 'Ajouter un contact'
                      : 'Add Contact'}
            </span>
          </button>
        </div>
      </div>
    );
  };

  const todayIso = new Date().toISOString().split('T')[0];

  const formatDateInput = (value?: string) => {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    return d.toISOString().split('T')[0];
  };

  const formatDisplayDate = (value?: string) => {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString();
  };

  const formatGenderLabel = (gender?: string | null) => {
    if (!gender) return '';
    const g = gender.toLowerCase();
    if (g === 'male') return t('dashChildren.male');
    if (g === 'female') return t('dashChildren.female');
    return gender;
  };

  // Printable ID badge modal state
  const [badgeChild, setBadgeChild] = useState<any | null>(null);

  // Linked tags modal state
  const [tagsModalChild, setTagsModalChild] = useState<any | null>(null);
  const [copiedTagCode, setCopiedTagCode] = useState<string | null>(null);

  // Linked contacts modal state
  const [contactsModalChild, setContactsModalChild] = useState<any | null>(null);

  const handleCopyTag = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedTagCode(code);
    setTimeout(() => setCopiedTagCode(null), 1800);
  };

  // Open file picker for specific child
  const handleOpenPhotoPicker = (childId: number) => {
    setActiveChildId(childId);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  // Convert selected photo to Base64 and save to PostgreSQL DB
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeChildId) return;

    if (file.size > 2 * 1024 * 1024) {
      alert(t('dashChildren.photoTooLarge'));
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      try {
        setUploadingId(activeChildId);
        await updateChild(activeChildId, { photoUrl: base64 });
        setSuccessId(activeChildId);
        setTimeout(() => setSuccessId(null), 3000);
      } catch (err: any) {
        alert(err.message || t('dashChildren.failedUploadPhoto'));
      } finally {
        setUploadingId(null);
        setActiveChildId(null);
      }
    };
    reader.readAsDataURL(file);
  };

  // Open edit modal
  const handleOpenEditModal = (child: any) => {
    setEditingChild(child);
    const parts = (child.name || '').trim().split(/\s+/);
    setEditFirstName(child.firstName || parts[0] || '');
    setEditLastName(child.lastName || parts.slice(1).join(' ') || '');
    setEditBirthDate(formatDateInput(child.dateOfBirth));
    setEditGender(child.gender?.toLowerCase() === 'female' ? 'female' : 'male');
    setEditAllergies(child.allergies || '');
    setEditMedical(child.medicalInfo || '');
    const initialLinks: ContactLinkRow[] = (child.contacts || []).map((c: any) => {
      const rel = c.relationship || '';
      const isPreset = PRESET_RELATIONSHIP_VALUES.has(rel);
      return {
        rowKey: `existing-${c.id}`,
        contactId: c.id,
        relationship: isPreset ? rel : (rel ? 'Other' : ''),
        customRelationship: isPreset ? '' : rel,
      };
    });
    setEditContactLinks(initialLinks);
  };

  // Save edited child details
  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingChild || !editFirstName.trim()) return;
    setSavingEdit(true);
    try {
      const firstName = editFirstName.trim();
      const lastName = editLastName.trim();
      const fullName = [firstName, lastName].filter(Boolean).join(' ');
      await updateChild(editingChild.id, {
        firstName,
        lastName,
        name: fullName,
        dateOfBirth: editBirthDate || undefined,
        gender: editGender,
        allergies: editAllergies.trim(),
        medicalInfo: editMedical.trim(),
      });
      await syncChildContacts(editingChild.id, toSyncPayload(editContactLinks));
      await fetchChildren();
      setEditingChild(null);
    } catch (err: any) {
      alert(err.message || t('dashChildren.failedUpdateChild'));
    } finally {
      setSavingEdit(false);
    }
  };

  // Handle adding new real child
  const handleAddChild = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: { firstName?: string; lastName?: string; birthDate?: string } = {};
    const firstErr = validateNewChildField('firstName', newFirstName);
    const lastErr = validateNewChildField('lastName', newLastName);
    const birthErr = validateNewChildField('birthDate', newBirthDate);
    if (firstErr) errors.firstName = firstErr;
    if (lastErr) errors.lastName = lastErr;
    if (birthErr) errors.birthDate = birthErr;

    if (Object.keys(errors).length > 0) {
      setNewChildErrors(errors);
      if (errors.firstName) newFirstNameRef.current?.focus();
      else if (errors.lastName) newLastNameRef.current?.focus();
      else if (errors.birthDate) newBirthDateRef.current?.focus();
      return;
    }
    setNewChildErrors({});
    setAddingChild(true);
    try {
      const firstName = newFirstName.trim();
      const lastName = newLastName.trim();
      const created = await createChild({
        firstName,
        lastName,
        name: `${firstName} ${lastName}`.trim(),
        dateOfBirth: newBirthDate,
        gender: newGender,
        allergies: newAllergies.trim() || undefined,
        medicalInfo: newMedical.trim() || undefined,
      });
      const payload = toSyncPayload(newContactLinks);
      if (created?.id && payload.length > 0) {
        await syncChildContacts(created.id, payload);
        await fetchChildren();
      }
      setNewFirstName('');
      setNewLastName('');
      setNewBirthDate('');
      setNewGender('male');
      setNewAllergies('');
      setNewMedical('');
      setNewContactLinks([]);
      setNewChildErrors({});
      setShowAddModal(false);
    } catch (err: any) {
      alert(err.message || t('dashChildren.failedAddChild'));
    } finally {
      setAddingChild(false);
    }
  };

  return (
    <div className="dash-view-container">
      {/* Hidden file input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        style={{ display: 'none' }} 
        accept="image/png, image/jpeg, image/webp"
        onChange={handleFileChange}
      />

      <div className="dash-section-headline-row">
        <div>
          <h2 className="dash-section-h2">{t('dashChildren.title')}</h2>
          <p className="dash-card-sub">{t('dashChildren.subtitle')}</p>
        </div>
        <button 
          className="btn-primary" 
          onClick={handleOpenAddChild}
        >
          <Plus size={16} />
          <span>{t('dashChildren.addChildProfile')}</span>
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 250 }}>
          <Loader2 size={36} className="spin" style={{ color: 'var(--brand-purple)' }} />
        </div>
      ) : error ? (
        <div className="dash-card-alert" style={{ background: '#fef2f2', border: '1px solid #fecaca', padding: 20, borderRadius: 16 }}>
          <span style={{ color: '#991b1b' }}>{error}</span>
        </div>
      ) : children.length === 0 ? (
        <div className="tags-empty-state" style={{ background: '#ffffff', borderRadius: 20, padding: 40, textAlign: 'center', border: '1px solid #e7e2f5' }}>
          <ShieldCheck size={40} style={{ color: 'var(--brand-purple)', margin: '0 auto 12px' }} />
          <h3>{t('dashChildren.noChildrenTitle')}</h3>
          <p style={{ color: '#8d89a5', maxWidth: 400, margin: '0 auto 20px' }}>
            {t('dashChildren.noChildrenDesc')}
          </p>
          <button className="btn-primary" onClick={handleOpenAddChild}>
            <Plus size={16} />
            <span>{t('dashChildren.addFirstChild')}</span>
          </button>
        </div>
      ) : (
        <div className="dash-cards-grid-3">
          {children.map((child) => {
            const hasAllergies = Boolean(child.allergies && child.allergies.trim());
            const tagCount = child.tags?.length || 0;

            return (
              <div key={child.id} className="child-profile-card">
                {/* Header: Avatar (with single camera button) + Name + Meta Pills + Single Edit/Delete */}
                <div className="child-card-top">
                  <div className="child-avatar-box">
                    {child.photoUrl ? (
                      <img
                        src={child.photoUrl}
                        alt={child.name}
                        className="child-avatar-img"
                      />
                    ) : (
                      <div className="child-avatar-fallback">
                        {child.name.charAt(0).toUpperCase()}
                      </div>
                    )}

                    <button
                      type="button"
                      className="child-avatar-camera-btn"
                      onClick={() => handleOpenPhotoPicker(child.id)}
                      disabled={uploadingId === child.id}
                      title={child.photoUrl ? t('dashChildren.changePhoto') : t('dashChildren.uploadPhoto')}
                      aria-label={child.photoUrl ? t('dashChildren.changePhoto') : t('dashChildren.uploadPhoto')}
                    >
                      {uploadingId === child.id ? (
                        <Loader2 size={13} className="spin" />
                      ) : successId === child.id ? (
                        <CheckCircle2 size={13} style={{ color: '#86efac' }} />
                      ) : (
                        <Camera size={13} />
                      )}
                    </button>
                  </div>

                  <div className="child-card-identity">
                    <div className="child-card-title-row">
                      <h3 className="child-card-name">{child.name}</h3>
                      <div className="child-card-actions">
                        <button
                          type="button"
                          className="child-icon-action edit"
                          onClick={() => handleOpenEditModal(child)}
                          title={t('dashChildren.editProfileTitle')}
                        >
                          <Edit3 size={13} />
                          <span>{t('dashChildren.edit')}</span>
                        </button>
                        <button
                          type="button"
                          className="child-icon-action delete"
                          onClick={() => {
                            setChildToDelete({ id: child.id, name: child.name });
                            setDeleteConfirmName('');
                            setDeleteError('');
                          }}
                          title={t('dashChildren.deleteModal.title')}
                          aria-label={t('dashChildren.deleteModal.title')}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    <div className="child-card-pills">
                      <span className="child-pill id">
                        <ShieldCheck size={12} />
                        <span>{t('dashChildren.databaseId', { id: child.id })}</span>
                      </span>
                      {child.gender && (
                        <span className="child-pill neutral">
                          {formatGenderLabel(child.gender)}
                        </span>
                      )}
                      {child.dateOfBirth && (
                        <span className="child-pill neutral">
                          <Calendar size={11} />
                          <span>{formatDisplayDate(child.dateOfBirth)}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Clean Details Rows */}
                <div className="child-card-details">
                  <div className="child-detail-row">
                    <span className="child-detail-icon purple">
                      <Tag size={14} />
                    </span>
                    <div className="child-detail-body">
                      <span className="child-detail-label">{t('dashChildren.linkedTagsCount', { count: tagCount })}</span>
                      {tagCount > 0 && child.tags && (
                        <div className="child-tag-codes">
                          <span className="child-tag-chip">
                            {child.tags[0].tagCode}
                          </span>
                          {tagCount > 1 && (
                            <button
                              type="button"
                              className="child-tag-chip"
                              onClick={() => setTagsModalChild(child)}
                              title={child.tags.slice(1).map((t: any) => t.tagCode).join(', ')}
                              style={{ background: '#f4f0ff', cursor: 'pointer' }}
                            >
                              +{tagCount - 1}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className={`child-detail-row ${hasAllergies ? 'alert' : ''}`}>
                    <span className={`child-detail-icon ${hasAllergies ? 'red' : 'amber'}`}>
                      <AlertTriangle size={14} />
                    </span>
                    <div className="child-detail-body">
                      <span className="child-detail-label">{t('dashChildren.allergiesLabel')}</span>
                      <span className="child-detail-value">
                        {child.allergies || t('dashChildren.noneRecorded')}
                      </span>
                    </div>
                  </div>

                  <div className="child-detail-row">
                    <span className="child-detail-icon green">
                      <HeartPulse size={14} />
                    </span>
                    <div className="child-detail-body">
                      <span className="child-detail-label">{t('dashChildren.medicalLabel')}</span>
                      <span className="child-detail-value">
                        {child.medicalInfo || t('dashChildren.standardProfile')}
                      </span>
                    </div>
                  </div>

                  <div className="child-detail-row">
                    <span className="child-detail-icon purple">
                      <PhoneCall size={14} />
                    </span>
                    <div className="child-detail-body">
                      <span className="child-detail-label">
                        {isArabic ? 'جهات الطوارئ:' : 'Contacts:'}
                      </span>
                      {child.contacts && child.contacts.length > 0 ? (
                        <div className="child-tag-codes">
                          {child.contacts.slice(0, 2).map((ct) => (
                            <span key={ct.id} className="child-tag-chip" style={{ fontFamily: 'inherit' }}>
                              {ct.name}
                            </span>
                          ))}
                          {child.contacts.length > 2 && (
                            <button
                              type="button"
                              className="child-tag-chip"
                              onClick={() => setContactsModalChild(child)}
                              title={child.contacts.slice(2).map((ct) => ct.name).join(', ')}
                              style={{ background: '#f4f0ff', cursor: 'pointer', fontFamily: 'inherit' }}
                            >
                              +{child.contacts.length - 2}
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="child-detail-value">
                          {isArabic ? 'غير مرتبط' : 'None linked'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions: Details & Medical + Printable Badge */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <button
                    type="button"
                    className="child-badge-btn"
                    onClick={() => navigate(`/dashboard/children/${child.id}`)}
                    style={{ background: '#f4f0ff', borderColor: '#dcd3f7' }}
                  >
                    <HeartPulse size={15} />
                    <span>{isArabic ? 'التفاصيل والملف الطبي' : 'Details & Medical'}</span>
                  </button>
                  <button
                    type="button"
                    className="child-badge-btn"
                    onClick={() => setBadgeChild(child)}
                  >
                    <Printer size={15} />
                    <span>{isArabic ? 'بطاقة الأمان' : 'Safety Badge'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Child Profile Modal */}
      {editingChild && (
        <div className="modal-overlay" onClick={() => setEditingChild(null)}>
          <div className="modal-content-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 480, padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <Heart size={20} style={{ color: '#582be8' }} />
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700 }}>{t('dashChildren.editModalTitle', { name: editingChild.name })}</h3>
            </div>
            
            <form onSubmit={handleSaveEdit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>{t('dashChildren.firstNameLabel')}</label>
                  <input
                    type="text"
                    className="dash-input"
                    value={editFirstName}
                    onChange={(e) => setEditFirstName(e.target.value)}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid #e7e2f5' }}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>{t('dashChildren.lastNameLabel')}</label>
                  <input
                    type="text"
                    className="dash-input"
                    value={editLastName}
                    onChange={(e) => setEditLastName(e.target.value)}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid #e7e2f5' }}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>{t('dashChildren.birthDateLabel')}</label>
                  <input
                    type="date"
                    className="dash-input"
                    max={todayIso}
                    value={editBirthDate}
                    onChange={(e) => setEditBirthDate(e.target.value)}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid #e7e2f5' }}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>{t('dashChildren.sexLabel')}</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    {(['male', 'female'] as const).map((sex) => (
                      <button
                        key={sex}
                        type="button"
                        onClick={() => setEditGender(sex)}
                        style={{
                          padding: '10px 8px',
                          borderRadius: 10,
                          border: editGender === sex ? '1.5px solid #582be8' : '1px solid #e7e2f5',
                          background: editGender === sex ? '#f4f0ff' : '#ffffff',
                          color: editGender === sex ? '#582be8' : '#595573',
                          fontWeight: 600,
                          fontSize: '0.85rem',
                          cursor: 'pointer',
                        }}
                      >
                        {t(`dashChildren.${sex}`)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>{t('dashChildren.knownAllergiesLabel')}</label>
                <textarea 
                  className="dash-input" 
                  placeholder={t('dashChildren.allergiesPlaceholder')}
                  value={editAllergies}
                  onChange={(e) => setEditAllergies(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid #e7e2f5', minHeight: 70 }}
                />
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>{t('dashChildren.medicalNotesLabel')}</label>
                <textarea 
                  className="dash-input" 
                  placeholder={t('dashChildren.medicalPlaceholder')}
                  value={editMedical}
                  onChange={(e) => setEditMedical(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid #e7e2f5', minHeight: 70 }}
                />
              </div>

              <div style={{ marginBottom: 18 }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                  {isArabic ? 'ربط جهات اتصال الطوارئ' : 'Linked Emergency Contacts'}
                </label>
                {allContacts.length === 0 ? (
                  <p style={{ fontSize: '0.8rem', color: '#8d89a5', margin: 0 }}>
                    {isArabic ? 'لا توجد جهات اتصال بعد. ' : 'No emergency contacts defined yet. '}
                    <Link to="/dashboard/contacts" style={{ color: '#582be8', fontWeight: 600 }}>
                      {isArabic ? 'إضافة جهة اتصال' : 'Add contacts'}
                    </Link>
                  </p>
                ) : (
                  renderContactLinksPicker(editContactLinks, setEditContactLinks)
                )}
              </div>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" className="btn-secondary" onClick={() => setEditingChild(null)}>{t('dashChildren.cancel')}</button>
                <button type="submit" className="btn-primary" disabled={savingEdit}>
                  {savingEdit ? t('dashChildren.saving') : t('dashChildren.saveDetails')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add New Child Profile Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 500, padding: 24 }}>
            <h3 style={{ margin: '0 0 18px 0', fontSize: '1.2rem', fontWeight: 700 }}>{t('dashChildren.addModalTitle')}</h3>
            <form onSubmit={handleAddChild} noValidate dir={isArabic ? 'rtl' : 'ltr'}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>{t('dashChildren.firstNameLabel')}</label>
                  <input
                    ref={newFirstNameRef}
                    type="text"
                    className="dash-input"
                    placeholder={t('dashChildren.firstNamePlaceholder')}
                    value={newFirstName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNewFirstName(val);
                      if (newChildErrors.firstName) {
                        setNewChildErrors((prev) => ({ ...prev, firstName: validateNewChildField('firstName', val) }));
                      }
                    }}
                    aria-invalid={Boolean(newChildErrors.firstName)}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: `1px solid ${newChildErrors.firstName ? '#dc2626' : '#e7e2f5'}` }}
                  />
                  {newChildErrors.firstName && (
                    <div role="alert" style={{ color: '#dc2626', fontSize: '0.78rem', marginTop: 4, fontWeight: 500 }}>
                      {newChildErrors.firstName}
                    </div>
                  )}
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>{t('dashChildren.lastNameLabel')}</label>
                  <input
                    ref={newLastNameRef}
                    type="text"
                    className="dash-input"
                    placeholder={t('dashChildren.lastNamePlaceholder')}
                    value={newLastName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNewLastName(val);
                      if (newChildErrors.lastName) {
                        setNewChildErrors((prev) => ({ ...prev, lastName: validateNewChildField('lastName', val) }));
                      }
                    }}
                    aria-invalid={Boolean(newChildErrors.lastName)}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: `1px solid ${newChildErrors.lastName ? '#dc2626' : '#e7e2f5'}` }}
                  />
                  {newChildErrors.lastName && (
                    <div role="alert" style={{ color: '#dc2626', fontSize: '0.78rem', marginTop: 4, fontWeight: 500 }}>
                      {newChildErrors.lastName}
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>{t('dashChildren.birthDateLabel')}</label>
                  <input
                    ref={newBirthDateRef}
                    type="date"
                    className="dash-input"
                    max={todayIso}
                    value={newBirthDate}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNewBirthDate(val);
                      if (newChildErrors.birthDate) {
                        setNewChildErrors((prev) => ({ ...prev, birthDate: validateNewChildField('birthDate', val) }));
                      }
                    }}
                    aria-invalid={Boolean(newChildErrors.birthDate)}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: `1px solid ${newChildErrors.birthDate ? '#dc2626' : '#e7e2f5'}` }}
                  />
                  {newChildErrors.birthDate && (
                    <div role="alert" style={{ color: '#dc2626', fontSize: '0.78rem', marginTop: 4, fontWeight: 500 }}>
                      {newChildErrors.birthDate}
                    </div>
                  )}
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>{t('dashChildren.sexLabel')}</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    {(['male', 'female'] as const).map((sex) => (
                      <button
                        key={sex}
                        type="button"
                        onClick={() => setNewGender(sex)}
                        style={{
                          padding: '10px 8px',
                          borderRadius: 10,
                          border: newGender === sex ? '1.5px solid #582be8' : '1px solid #e7e2f5',
                          background: newGender === sex ? '#f4f0ff' : '#ffffff',
                          color: newGender === sex ? '#582be8' : '#595573',
                          fontWeight: 600,
                          fontSize: '0.85rem',
                          cursor: 'pointer',
                        }}
                      >
                        {t(`dashChildren.${sex}`)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>{t('dashChildren.knownAllergiesLabel')}</label>
                <textarea
                  className="dash-input"
                  placeholder={t('dashChildren.allergiesPlaceholder')}
                  value={newAllergies}
                  onChange={(e) => setNewAllergies(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid #e7e2f5', minHeight: 64 }}
                />
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>{t('dashChildren.medicalNotesLabel')}</label>
                <textarea
                  className="dash-input"
                  placeholder={t('dashChildren.medicalPlaceholder')}
                  value={newMedical}
                  onChange={(e) => setNewMedical(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid #e7e2f5', minHeight: 64 }}
                />
              </div>

              <div style={{ marginBottom: 18 }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                  {isArabic ? 'ربط جهات اتصال الطوارئ' : isHebrew ? 'קישור אנשי קשר לחירום' : isSpanish ? 'Vincular contactos de emergencia' : isFrench ? 'Lier des contacts d\'urgence' : 'Link Emergency Contacts'}
                </label>
                {allContacts.length === 0 ? (
                  <p style={{ fontSize: '0.8rem', color: '#8d89a5', margin: 0 }}>
                    {isArabic ? 'لا توجد جهات اتصال بعد. ' : 'No emergency contacts defined yet. '}
                    <Link to="/dashboard/contacts" style={{ color: '#582be8', fontWeight: 600 }}>
                      {isArabic ? 'إضافة جهة اتصال' : 'Add contacts'}
                    </Link>
                  </p>
                ) : (
                  renderContactLinksPicker(newContactLinks, setNewContactLinks)
                )}
              </div>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" className="btn-secondary" onClick={() => setShowAddModal(false)}>{t('dashChildren.cancel')}</button>
                <button type="submit" className="btn-primary" disabled={addingChild}>
                  {addingChild ? t('dashChildren.adding') : t('dashChildren.createProfile')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Linked Tags List Modal */}
      {tagsModalChild && (
        <div
          className="modal-overlay"
          onClick={() => setTagsModalChild(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="modal-content-card"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: 460, width: '100%', padding: 24, borderRadius: 20 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    background: '#f4f0ff',
                    color: '#582be8',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <QrCode size={18} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 700, color: '#140d3a' }}>
                    {isArabic ? `بطاقات ${tagsModalChild.name}` : `${tagsModalChild.name}'s Linked Tags`}
                  </h3>
                  <span style={{ fontSize: '0.78rem', color: '#8d89a5' }}>
                    {t('dashChildren.linkedTagsCount', { count: tagsModalChild.tags?.length || 0 })}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTagsModalChild(null)}
                aria-label="Close"
                style={{
                  background: '#f5f3fc',
                  border: 'none',
                  borderRadius: 10,
                  width: 34,
                  height: 34,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#595573',
                  cursor: 'pointer',
                }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 420, overflowY: 'auto' }}>
              {(tagsModalChild.tags || []).map((tag: any) => {
                const scansCount = tag.scansCount ?? tag._count?.scans ?? 0;
                const latestScan = tag.lastScan || tag.scans?.[0] || null;
                const techs: string[] = tag.technologies
                  ? String(tag.technologies).split(',').map((s) => s.trim()).filter(Boolean)
                  : ['NFC', 'IP68', '0-BATT'];

                return (
                  <div
                    key={tag.id || tag.tagCode}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                      padding: '14px 16px',
                      borderRadius: 14,
                      background: '#faf9fe',
                      border: '1px solid #e7e2f5',
                    }}
                  >
                    {/* Top row: Tag Code + Status + Copy/Open actions */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, flexWrap: 'wrap' }}>
                        <code style={{ fontWeight: 800, fontSize: '0.88rem', color: '#140d3a' }}>
                          {tag.tagCode}
                        </code>
                        <span
                          style={{
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: 999,
                            background: tag.isActive !== false ? '#eaf8f1' : '#f1f5f9',
                            color: tag.isActive !== false ? '#0a8453' : '#64748b',
                          }}
                        >
                          {tag.isActive !== false
                            ? (isArabic ? 'نشط' : 'Active')
                            : (isArabic ? 'غير نشط' : 'Inactive')}
                        </span>
                      </div>

                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                        <button
                          type="button"
                          onClick={() => handleCopyTag(tag.tagCode)}
                          title={isArabic ? 'نسخ الرمز' : 'Copy tag code'}
                          style={{
                            background: '#ffffff',
                            border: '1px solid #e7e2f5',
                            borderRadius: 8,
                            padding: '6px 8px',
                            cursor: 'pointer',
                            color: copiedTagCode === tag.tagCode ? '#0ea76b' : '#595573',
                            display: 'inline-flex',
                            alignItems: 'center',
                          }}
                        >
                          {copiedTagCode === tag.tagCode ? <Check size={14} /> : <Copy size={14} />}
                        </button>
                        <a
                          href={`/tag/${tag.tagCode}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={isArabic ? 'عرض صفحة المسح' : 'Open tag scan page'}
                          style={{
                            background: '#f4f0ff',
                            border: '1px solid #e4d8ff',
                            borderRadius: 8,
                            padding: '6px 8px',
                            color: '#582be8',
                            display: 'inline-flex',
                            alignItems: 'center',
                            textDecoration: 'none',
                          }}
                        >
                          <ExternalLink size={14} />
                        </a>
                      </div>
                    </div>

                    {/* Stats row: Total scans + Last location */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, fontSize: '0.78rem', color: '#595573' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 700, color: '#140d3a' }}>
                        <Activity size={13} style={{ color: '#582be8' }} />
                        {isArabic ? `${scansCount} مسح` : `${scansCount} ${scansCount === 1 ? 'scan' : 'scans'}`}
                      </span>
                      {latestScan ? (
                        <a
                          href={`https://www.google.com/maps?q=${latestScan.latitude},${latestScan.longitude}`}
                          target="_blank"
                          rel="noreferrer"
                          title={new Date(latestScan.createdAt).toLocaleString()}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#582be8', textDecoration: 'none', fontWeight: 600 }}
                        >
                          <MapPin size={13} />
                          <span>{latestScan.locationName || `${latestScan.latitude.toFixed(4)}, ${latestScan.longitude.toFixed(4)}`}</span>
                        </a>
                      ) : (
                        <span style={{ color: '#8d89a5' }}>
                          {isArabic ? 'لم يتم المسح بعد' : 'No scans yet'}
                        </span>
                      )}
                    </div>

                    {/* Supported Technology Badges */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {techs.includes('QR') && (
                        <span className="table-tech-pill">
                          <QrCode size={11} style={{ color: '#582be8' }} />
                          <span>QR</span>
                        </span>
                      )}
                      {techs.includes('NFC') && (
                        <span className="table-tech-pill">
                          <Radio size={11} style={{ color: '#7c3aed' }} />
                          <span>NFC</span>
                        </span>
                      )}
                      {techs.includes('IP68') && (
                        <span className="table-tech-pill">
                          <Droplets size={11} style={{ color: '#0d9488' }} />
                          <span>IP68</span>
                        </span>
                      )}
                      {techs.includes('0-BATT') && (
                        <span className="table-tech-pill">
                          <Zap size={11} style={{ color: '#d97706' }} />
                          <span>0-Batt</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Linked Contacts Modal */}
      {contactsModalChild && (
        <div
          className="modal-overlay"
          onClick={() => setContactsModalChild(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.5)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: 20,
              maxWidth: 460,
              width: '100%',
              padding: 24,
              boxShadow: '0 24px 48px rgba(15, 23, 42, 0.18)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#140d3a' }}>
                  {isArabic ? 'جهات الطوارئ المرتبطة' : 'Emergency Contacts'}
                </h3>
                <p style={{ margin: '2px 0 0', fontSize: '0.82rem', color: '#8d89a5' }}>
                  {contactsModalChild.name} • {(contactsModalChild.contacts || []).length}{' '}
                  {isArabic ? 'جهات اتصال' : (contactsModalChild.contacts || []).length === 1 ? 'contact' : 'contacts'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setContactsModalChild(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#8d89a5', padding: 4 }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 360, overflowY: 'auto' }}>
              {(contactsModalChild.contacts || []).map((ct: any) => (
                <div
                  key={ct.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '12px 14px',
                    borderRadius: 14,
                    background: '#faf9fe',
                    border: '1px solid #e7e2f5',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '0.92rem', color: '#140d3a' }}>{ct.name}</strong>
                      {ct.priority && (
                        <span
                          style={{
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: 999,
                            background: '#f4f0ff',
                            color: '#582be8',
                          }}
                        >
                          {ct.priority}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#595573', marginTop: 3 }}>
                      {ct.relationship ? `${ct.relationship} • ` : ''}
                      <span style={{ fontFamily: 'monospace' }}>{ct.phoneNumber}</span>
                    </div>
                  </div>
                  {ct.phoneNumber && (
                    <a
                      href={`tel:${ct.phoneNumber}`}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '7px 12px',
                        borderRadius: 10,
                        background: '#eaf8f1',
                        border: '1px solid #b9eed5',
                        color: '#0a8453',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        textDecoration: 'none',
                        flexShrink: 0,
                      }}
                    >
                      <PhoneCall size={13} />
                      <span>{isArabic ? 'اتصال' : 'Call'}</span>
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Printable Safety ID Badge Modal */}
      <PrintableSafetyCardModal
        child={badgeChild}
        isOpen={!!badgeChild}
        onClose={() => setBadgeChild(null)}
      />

      {/* Plan Limit Upgrade Modal */}
      {maxChildrenAllowed !== null && (
        <PlanLimitModal
          open={showPlanLimitModal}
          onClose={() => setShowPlanLimitModal(false)}
          plan={currentPlan}
          resource="children"
          currentCount={children.length}
          maxAllowed={maxChildrenAllowed}
        />
      )}

      {/* Custom Delete Child Confirmation Modal (type name to confirm) */}
      {childToDelete && (
        <div
          className="modal-overlay"
          onClick={() => !deletingChild && setChildToDelete(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 10, 38, 0.52)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
            zIndex: 1200,
          }}
        >
          <div
            className="modal-content-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 440,
              background: '#ffffff',
              borderRadius: 22,
              padding: 26,
              boxShadow: '0 24px 60px rgba(20, 13, 58, 0.24)',
              border: '1px solid #fed7d7',
              position: 'relative',
            }}
          >
            <button
              type="button"
              disabled={deletingChild}
              onClick={() => setChildToDelete(null)}
              aria-label={t('dashChildren.deleteModal.cancel')}
              style={{
                position: 'absolute',
                top: 16,
                insetInlineEnd: 16,
                width: 34,
                height: 34,
                borderRadius: 10,
                border: '1px solid #e7e2f5',
                background: '#faf9fe',
                color: '#595573',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={18} />
            </button>

            <div
              style={{
                width: 50,
                height: 50,
                borderRadius: 15,
                background: '#fff1f1',
                border: '1px solid #fed7d7',
                color: '#e53e3e',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 14,
              }}
            >
              <Trash2 size={24} />
            </div>

            <h3 style={{ margin: '0 0 8px', fontSize: '1.2rem', fontWeight: 800, color: '#140d3a' }}>
              {t('dashChildren.deleteModal.title')}
            </h3>

            <p style={{ margin: '0 0 16px', fontSize: '0.88rem', color: '#595573', lineHeight: 1.55 }}>
              {t('dashChildren.deleteModal.warning', { name: childToDelete.name })}
            </p>

            <form onSubmit={handleConfirmDeleteChild}>
              <label
                htmlFor="confirm-delete-child-input"
                style={{
                  display: 'block',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  color: '#140d3a',
                  marginBottom: 8,
                }}
              >
                {t('dashChildren.deleteModal.typePrompt')}{' '}
                <code
                  style={{
                    background: '#fff1f1',
                    color: '#c53030',
                    padding: '2px 7px',
                    borderRadius: 6,
                    fontWeight: 800,
                  }}
                >
                  {childToDelete.name}
                </code>
              </label>

              <input
                id="confirm-delete-child-input"
                type="text"
                autoFocus
                autoComplete="off"
                value={deleteConfirmName}
                onChange={(e) => setDeleteConfirmName(e.target.value)}
                placeholder={childToDelete.name}
                style={{
                  width: '100%',
                  padding: '11px 14px',
                  borderRadius: 12,
                  border: '1.5px solid #e7e2f5',
                  fontSize: '0.92rem',
                  color: '#140d3a',
                  boxSizing: 'border-box',
                  outline: 'none',
                  marginBottom: deleteError ? 10 : 18,
                }}
              />

              {deleteError && (
                <p style={{ margin: '0 0 14px', fontSize: '0.82rem', color: '#e53e3e', fontWeight: 600 }}>
                  {deleteError}
                </p>
              )}

              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  disabled={deletingChild}
                  onClick={() => setChildToDelete(null)}
                  style={{
                    flex: 1,
                    height: 44,
                    borderRadius: 12,
                    border: '1px solid #e7e2f5',
                    background: '#ffffff',
                    color: '#595573',
                    fontSize: '0.88rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {t('dashChildren.deleteModal.cancel')}
                </button>

                <button
                  type="submit"
                  disabled={
                    deletingChild ||
                    deleteConfirmName.trim().toLowerCase() !== childToDelete.name.trim().toLowerCase()
                  }
                  style={{
                    flex: 1.3,
                    height: 44,
                    borderRadius: 12,
                    border: 'none',
                    background:
                      deleteConfirmName.trim().toLowerCase() === childToDelete.name.trim().toLowerCase()
                        ? '#e53e3e'
                        : '#fca5a5',
                    color: '#ffffff',
                    fontSize: '0.88rem',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 7,
                    cursor:
                      deletingChild ||
                      deleteConfirmName.trim().toLowerCase() !== childToDelete.name.trim().toLowerCase()
                        ? 'not-allowed'
                        : 'pointer',
                  }}
                >
                  {deletingChild ? <Loader2 size={16} className="spin" /> : <Trash2 size={15} />}
                  <span>{t('dashChildren.deleteModal.confirmBtn')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
