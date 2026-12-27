import React, { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Plus,
  PhoneCall,
  Smartphone,
  Mail,
  MapPin,
  Trash2,
  Pencil,
  X,
  Loader2,
  UserRound,
  Users,
  FileText,
} from 'lucide-react';
import { useContacts, type ContactItem } from '../../../hooks/useContacts';
import { useBilling } from '../../../hooks/useBilling';
import PlanLimitModal, { getPlanLimit, isAtPlanLimit } from '../../../components/PlanLimitModal';

interface ContactFormData {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  mobileNumber: string;
  email: string;
  whatsapp: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  notes: string;
}

const EMPTY_FORM: ContactFormData = {
  firstName: '',
  lastName: '',
  phoneNumber: '',
  mobileNumber: '',
  email: '',
  whatsapp: '',
  street: '',
  city: '',
  state: '',
  postalCode: '',
  country: '',
  notes: '',
};

const INPUT_STYLE: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: 10,
  border: '1px solid var(--border-card)',
  fontSize: '0.88rem',
  boxSizing: 'border-box',
  background: '#fcfbfe',
};

const LABEL_STYLE: React.CSSProperties = {
  display: 'block',
  fontSize: '0.8rem',
  fontWeight: 700,
  marginBottom: 5,
  color: '#1e293b',
};

export default function ContactsPage() {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const { contacts, loading, error, createContact, updateContact, deleteContact } = useContacts();
  const { billing } = useBilling();
  const currentPlan = billing?.plan || 'free';
  const maxContactsAllowed = getPlanLimit(currentPlan, 'contacts');
  const [showPlanLimitModal, setShowPlanLimitModal] = useState(false);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingContact, setEditingContact] = useState<ContactItem | null>(null);
  const [formData, setFormData] = useState<ContactFormData>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ firstName?: string; lastName?: string; phoneNumber?: string }>({});
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const firstNameRef = useRef<HTMLInputElement>(null);
  const lastNameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);

  const validateField = (field: 'firstName' | 'lastName' | 'phoneNumber', value: string): string | undefined => {
    const trimmed = value.trim();
    if (field === 'firstName') {
      if (!trimmed) return isArabic ? 'الاسم الأول مطلوب.' : 'First name is required.';
      if (trimmed.length > 50) return isArabic ? 'الاسم الأول طويل جداً (الحد الأقصى 50 حرفاً).' : 'First name is too long (max 50 characters).';
      return undefined;
    }
    if (field === 'lastName') {
      if (!trimmed) return isArabic ? 'اسم العائلة مطلوب.' : 'Last name is required.';
      if (trimmed.length > 50) return isArabic ? 'اسم العائلة طويل جداً (الحد الأقصى 50 حرفاً).' : 'Last name is too long (max 50 characters).';
      return undefined;
    }
    if (field === 'phoneNumber') {
      if (!trimmed) return isArabic ? 'رقم الهاتف مطلوب.' : 'Phone number is required.';
      if (trimmed.length < 5 || trimmed.length > 30) {
        return isArabic
          ? 'يرجى إدخال رقم هاتف صالح بين 5 و30 حرفاً، مثال: ‎+966 50 123 4567'
          : 'Please enter a valid phone number between 5 and 30 characters, e.g. +34 665 091 344';
      }
      return undefined;
    }
    return undefined;
  };

  const handleFieldBlur = (field: 'firstName' | 'lastName' | 'phoneNumber') => {
    const err = validateField(field, formData[field]);
    setFieldErrors((prev) => ({ ...prev, [field]: err }));
  };

  const openAddModal = () => {
    if (isAtPlanLimit(currentPlan, 'contacts', contacts.length)) {
      setShowPlanLimitModal(true);
      return;
    }
    setEditingContact(null);
    setFormData(EMPTY_FORM);
    setFormError('');
    setFieldErrors({});
    setShowModal(true);
  };

  const openEditModal = (contact: ContactItem) => {
    setEditingContact(contact);
    const nameParts = (contact.name || '').trim().split(/\s+/);
    const firstName = contact.firstName || nameParts[0] || '';
    const lastName = contact.lastName || nameParts.slice(1).join(' ');

    setFormData({
      firstName,
      lastName,
      phoneNumber: contact.phoneNumber || '',
      mobileNumber: contact.mobileNumber || '',
      email: contact.email || '',
      whatsapp: contact.whatsapp || '',
      street: contact.street || '',
      city: contact.city || '',
      state: contact.state || '',
      postalCode: contact.postalCode || '',
      country: contact.country || '',
      notes: contact.notes || '',
    });
    setFormError('');
    setFieldErrors({});
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingContact(null);
    setFormData(EMPTY_FORM);
    setFormError('');
    setFieldErrors({});
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const firstName = formData.firstName.trim();
    const lastName = formData.lastName.trim();
    const phoneNumber = formData.phoneNumber.trim();
    const fullName = [firstName, lastName].filter(Boolean).join(' ');

    const errors: { firstName?: string; lastName?: string; phoneNumber?: string } = {};
    const firstErr = validateField('firstName', firstName);
    const lastErr = validateField('lastName', lastName);
    const phoneErr = validateField('phoneNumber', phoneNumber);
    if (firstErr) errors.firstName = firstErr;
    if (lastErr) errors.lastName = lastErr;
    if (phoneErr) errors.phoneNumber = phoneErr;

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError('');
      if (errors.firstName) firstNameRef.current?.focus();
      else if (errors.lastName) lastNameRef.current?.focus();
      else if (errors.phoneNumber) phoneRef.current?.focus();
      return;
    }

    try {
      setSaving(true);
      setFormError('');
      setFieldErrors({});
      const payload = {
        name: fullName,
        firstName,
        lastName,
        phoneNumber: formData.phoneNumber.trim(),
        mobileNumber: formData.mobileNumber.trim(),
        email: formData.email.trim(),
        whatsapp: formData.whatsapp.trim(),
        street: formData.street.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        postalCode: formData.postalCode.trim(),
        country: formData.country.trim(),
        notes: formData.notes.trim(),
      };
      if (editingContact) {
        await updateContact(editingContact.id, payload);
      } else {
        await createContact(payload);
      }
      closeModal();
    } catch (err: any) {
      const msg: string = err?.message || '';
      if (msg.toLowerCase().includes('validation failed')) {
        const phoneErr = validateField('phoneNumber', formData.phoneNumber);
        if (phoneErr) {
          setFieldErrors((prev) => ({ ...prev, phoneNumber: phoneErr }));
          phoneRef.current?.focus();
        } else {
          setFormError(
            isArabic
              ? 'يرجى التحقق من صحة البيانات المدخلة وإعادة المحاولة.'
              : 'Please check the entered information and try again.'
          );
        }
      } else {
        setFormError(msg || t('dashContacts.somethingWentWrong'));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (contactId: number) => {
    if (!window.confirm(t('dashContacts.confirmDelete'))) return;
    try {
      setDeletingId(contactId);
      await deleteContact(contactId);
    } catch (err: any) {
      alert(err.message || t('dashContacts.failedDelete'));
    } finally {
      setDeletingId(null);
    }
  };

  const getInitials = (name: string) =>
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p.charAt(0).toUpperCase())
      .join('') || '?';

  const formatAddress = (contact: ContactItem) => {
    const parts = [contact.street, contact.city, contact.state, contact.postalCode, contact.country]
      .map((p) => (p || '').trim())
      .filter(Boolean);
    return parts.join(', ');
  };

  return (
    <div className="dash-view-container">
      {/* Page Header Row (matching Children & Smart Tags pages) */}
      <div className="dash-section-headline-row">
        <div>
          <h2 className="dash-section-h2">{t('dashContacts.title')}</h2>
          <p className="dash-card-sub">
            {isArabic
              ? 'أضف جهات اتصال الطوارئ مرة واحدة، ثم اربطها بأي طفل من صفحة الأطفال.'
              : 'Define emergency contacts once, then link them to one or more children from the Children page.'}
          </p>
        </div>
        <button className="btn-primary" onClick={openAddModal}>
          <Plus size={16} />
          <span>{t('dashContacts.addNewContact')}</span>
        </button>
      </div>

      {/* Loading / Error / Empty / Contacts Table */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
          <Loader2 size={28} className="spin" />
        </div>
      ) : error ? (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 16, padding: 20, color: '#991b1b', fontSize: '0.9rem' }}>
          {error}
        </div>
      ) : contacts.length === 0 ? (
        <div style={{ background: '#ffffff', borderRadius: 20, padding: 48, textAlign: 'center', border: '1px solid var(--border-card)', color: 'var(--text-muted)' }}>
          <UserRound size={40} style={{ margin: '0 auto 12px', color: 'var(--brand-purple)', opacity: 0.7 }} />
          <p style={{ fontSize: '0.94rem', marginBottom: 18 }}>
            {isArabic
              ? 'لم يتم إضافة أي جهة اتصال طوارئ بعد.'
              : i18n.language === 'he'
                ? 'עדיין לא הוגדרו אנשי קשר לחירום.'
                : i18n.language === 'es'
                  ? 'Aún no hay contactos de emergencia definidos.'
                  : i18n.language === 'fr'
                    ? 'Aucun contact d\'urgence défini pour le moment.'
                    : 'No emergency contacts defined yet.'}
          </p>
          <button className="btn-primary" onClick={openAddModal}>
            <Plus size={15} />
            <span>{t('dashContacts.addNewContact')}</span>
          </button>
        </div>
      ) : (
        <div
          style={{
            background: '#ffffff',
            borderRadius: 20,
            border: '1px solid var(--border-card)',
            boxShadow: '0 4px 20px rgba(88, 43, 232, 0.04)',
            overflow: 'hidden',
          }}
        >
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
              <thead>
                <tr
                  style={{
                    background: '#faf9fe',
                    borderBottom: '1px solid #ede9fe',
                    color: '#64748b',
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    textAlign: isArabic || i18n.language === 'he' ? 'right' : 'left',
                  }}
                >
                  <th style={{ padding: '13px 18px' }}>
                    {isArabic ? 'جهة الاتصال' : i18n.language === 'he' ? 'איש קשר' : i18n.language === 'es' ? 'Contacto' : i18n.language === 'fr' ? 'Contact' : 'Contact'}
                  </th>
                  <th style={{ padding: '13px 16px' }}>
                    {isArabic ? 'الهاتف / الجوال' : i18n.language === 'he' ? 'טלפון / נייד' : i18n.language === 'es' ? 'Teléfono / Móvil' : i18n.language === 'fr' ? 'Téléphone / Mobile' : 'Phone / Mobile'}
                  </th>
                  <th style={{ padding: '13px 16px' }}>
                    {isArabic ? 'الأطفال المرتبطون' : i18n.language === 'he' ? 'ילדים משויכים' : i18n.language === 'es' ? 'Hijos vinculados' : i18n.language === 'fr' ? 'Enfants liés' : 'Linked Children'}
                  </th>
                  <th style={{ padding: '13px 16px' }}>
                    {isArabic ? 'العنوان' : i18n.language === 'he' ? 'כתובת' : i18n.language === 'es' ? 'Dirección' : i18n.language === 'fr' ? 'Adresse' : 'Address'}
                  </th>
                  <th style={{ padding: '13px 18px', textAlign: isArabic || i18n.language === 'he' ? 'left' : 'right' }}>
                    {isArabic ? 'الإجراءات' : i18n.language === 'he' ? 'פעולות' : i18n.language === 'es' ? 'Acciones' : i18n.language === 'fr' ? 'Actions' : 'Actions'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {contacts.map((contact) => {
                  const linkedChildren = contact.children || [];
                  const fullAddress = formatAddress(contact);
                  return (
                    <tr
                      key={contact.id}
                      style={{
                        borderBottom: '1px solid #f1f5f9',
                        transition: 'background 0.12s ease',
                      }}
                    >
                      {/* Contact Name + Email */}
                      <td style={{ padding: '14px 18px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div
                            style={{
                              width: 38,
                              height: 38,
                              borderRadius: '50%',
                              background: '#f4f0ff',
                              color: '#582be8',
                              border: '1.5px solid #e4d8ff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 800,
                              fontSize: '0.82rem',
                              flexShrink: 0,
                            }}
                          >
                            {getInitials(contact.name)}
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 700, color: '#140d3a', fontSize: '0.9rem' }}>
                              {contact.name}
                            </div>
                            {contact.email && (
                              <div
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  fontSize: '0.78rem',
                                  color: '#64748b',
                                  marginTop: 2,
                                }}
                              >
                                <Mail size={12} color="#8d89a5" />
                                <span>{contact.email}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Phone / Mobile */}
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                          <a
                            href={`tel:${contact.phoneNumber}`}
                            dir="ltr"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                              fontFamily: 'monospace',
                              fontSize: '0.84rem',
                              fontWeight: 600,
                              color: '#0f172a',
                              textDecoration: 'none',
                              width: 'fit-content',
                            }}
                          >
                            <PhoneCall size={13} color="#16a34a" />
                            <span>{contact.phoneNumber}</span>
                          </a>
                          {contact.mobileNumber && contact.mobileNumber !== contact.phoneNumber && (
                            <a
                              href={`tel:${contact.mobileNumber}`}
                              dir="ltr"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 6,
                                fontFamily: 'monospace',
                                fontSize: '0.8rem',
                                color: '#64748b',
                                textDecoration: 'none',
                                width: 'fit-content',
                              }}
                            >
                              <Smartphone size={12} color="#16a34a" />
                              <span>{contact.mobileNumber}</span>
                            </a>
                          )}
                        </div>
                      </td>

                      {/* Linked Children */}
                      <td style={{ padding: '14px 16px', maxWidth: 320 }}>
                        {linkedChildren.length > 0 ? (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            {linkedChildren.map((ch) => (
                              <span
                                key={ch.id}
                                className="child-tag-chip"
                                style={{ fontFamily: 'inherit', fontSize: '0.76rem' }}
                              >
                                {ch.relationship ? `${ch.name} (${ch.relationship})` : ch.name}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                            {isArabic
                              ? 'غير مرتبط بأي طفل بعد'
                              : i18n.language === 'he'
                                ? 'עדיין לא משויך'
                                : i18n.language === 'es'
                                  ? 'Sin hijos vinculados'
                                  : i18n.language === 'fr'
                                    ? 'Non lié pour le moment'
                                    : 'Not linked yet'}
                          </span>
                        )}
                      </td>

                      {/* Address */}
                      <td style={{ padding: '14px 16px', color: '#595573', fontSize: '0.82rem', maxWidth: 240 }}>
                        {fullAddress ? (
                          <span style={{ display: 'inline-flex', alignItems: 'flex-start', gap: 5 }}>
                            <MapPin size={13} color="#d97706" style={{ flexShrink: 0, marginTop: 2 }} />
                            <span>{fullAddress}</span>
                          </span>
                        ) : (
                          <span style={{ color: '#94a3b8' }}>—</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td style={{ padding: '14px 18px', textAlign: isArabic ? 'left' : 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                          <a
                            href={`tel:${contact.phoneNumber}`}
                            title={t('dashContacts.call')}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 5,
                              padding: '6px 11px',
                              borderRadius: 9,
                              background: '#ecfdf5',
                              border: '1px solid #bbf7d0',
                              color: '#15803d',
                              fontSize: '0.78rem',
                              fontWeight: 700,
                              textDecoration: 'none',
                            }}
                          >
                            <PhoneCall size={13} />
                            <span>{t('dashContacts.call')}</span>
                          </a>

                          <button
                            type="button"
                            className="child-icon-action edit"
                            onClick={() => openEditModal(contact)}
                            title={t('dashContacts.editContactTitle')}
                            aria-label={t('dashContacts.editContactTitle')}
                            style={{ padding: '7px 8px' }}
                          >
                            <Pencil size={13} />
                          </button>

                          <button
                            type="button"
                            className="child-icon-action delete"
                            onClick={() => handleDelete(contact.id)}
                            disabled={deletingId === contact.id}
                            title={t('dashContacts.deleteContactTitle')}
                            aria-label={t('dashContacts.deleteContactTitle')}
                            style={{ padding: '7px 8px' }}
                          >
                            {deletingId === contact.id ? (
                              <Loader2 size={13} className="spin" />
                            ) : (
                              <Trash2 size={13} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Contact Modal */}
      {showModal && (
        <div
          className="modal-overlay"
          onClick={closeModal}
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
              background: '#fff',
              borderRadius: 18,
              padding: 26,
              width: '100%',
              maxWidth: 520,
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 800, color: '#140d3a' }}>
                {editingContact ? t('dashContacts.editModalTitle') : t('dashContacts.addModalTitle')}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              noValidate
              dir={isArabic ? 'rtl' : 'ltr'}
              style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
            >
              {/* First & Last Name */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={LABEL_STYLE}>
                    {isArabic ? 'الاسم الأول *' : 'First Name *'}
                  </label>
                  <input
                    ref={firstNameRef}
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData((prev) => ({ ...prev, firstName: val }));
                      if (fieldErrors.firstName) {
                        setFieldErrors((prev) => ({ ...prev, firstName: validateField('firstName', val) }));
                      }
                    }}
                    onBlur={() => handleFieldBlur('firstName')}
                    placeholder={isArabic ? 'مثال: سارة' : 'e.g. Sarah'}
                    aria-invalid={Boolean(fieldErrors.firstName)}
                    style={{
                      ...INPUT_STYLE,
                      borderColor: fieldErrors.firstName ? '#dc2626' : 'var(--border-card)',
                    }}
                  />
                  {fieldErrors.firstName && (
                    <div role="alert" style={{ color: '#dc2626', fontSize: '0.78rem', marginTop: 4, fontWeight: 500 }}>
                      {fieldErrors.firstName}
                    </div>
                  )}
                </div>
                <div>
                  <label style={LABEL_STYLE}>
                    {isArabic ? 'اسم العائلة *' : 'Last Name *'}
                  </label>
                  <input
                    ref={lastNameRef}
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData((prev) => ({ ...prev, lastName: val }));
                      if (fieldErrors.lastName) {
                        setFieldErrors((prev) => ({ ...prev, lastName: validateField('lastName', val) }));
                      }
                    }}
                    onBlur={() => handleFieldBlur('lastName')}
                    placeholder={isArabic ? 'مثال: هندي' : 'e.g. Jenkins'}
                    aria-invalid={Boolean(fieldErrors.lastName)}
                    style={{
                      ...INPUT_STYLE,
                      borderColor: fieldErrors.lastName ? '#dc2626' : 'var(--border-card)',
                    }}
                  />
                  {fieldErrors.lastName && (
                    <div role="alert" style={{ color: '#dc2626', fontSize: '0.78rem', marginTop: 4, fontWeight: 500 }}>
                      {fieldErrors.lastName}
                    </div>
                  )}
                </div>
              </div>

              {/* Phone & Mobile */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={LABEL_STYLE}>
                    {isArabic ? 'رقم الهاتف *' : 'Phone Number *'}
                  </label>
                  <input
                    ref={phoneRef}
                    type="tel"
                    dir="ltr"
                    value={formData.phoneNumber}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData((prev) => ({ ...prev, phoneNumber: val }));
                      if (fieldErrors.phoneNumber) {
                        setFieldErrors((prev) => ({ ...prev, phoneNumber: validateField('phoneNumber', val) }));
                      }
                    }}
                    onBlur={() => handleFieldBlur('phoneNumber')}
                    placeholder={isArabic ? 'مثال: \u200e+966 50 123 4567' : 'e.g. +34 665 091 344'}
                    aria-invalid={Boolean(fieldErrors.phoneNumber)}
                    style={{
                      ...INPUT_STYLE,
                      textAlign: isArabic ? 'right' : 'left',
                      borderColor: fieldErrors.phoneNumber ? '#dc2626' : 'var(--border-card)',
                    }}
                  />
                  {fieldErrors.phoneNumber && (
                    <div role="alert" style={{ color: '#dc2626', fontSize: '0.78rem', marginTop: 4, fontWeight: 500 }}>
                      {fieldErrors.phoneNumber}
                    </div>
                  )}
                </div>
                <div>
                  <label style={LABEL_STYLE}>
                    {isArabic ? 'رقم الجوال' : 'Mobile Number'}
                  </label>
                  <input
                    type="tel"
                    value={formData.mobileNumber}
                    onChange={(e) => setFormData((prev) => ({ ...prev, mobileNumber: e.target.value }))}
                    placeholder={isArabic ? 'مثال: \u200e+966 55 987 6543' : 'e.g. +34 600 000 000'}
                    style={INPUT_STYLE}
                  />
                </div>
              </div>

              {/* Email & WhatsApp */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={LABEL_STYLE}>
                    {isArabic ? 'البريد الإلكتروني' : 'Email Address'}
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                    placeholder="name@example.com"
                    style={INPUT_STYLE}
                  />
                </div>
                <div>
                  <label style={LABEL_STYLE}>
                    {isArabic ? 'واتساب' : 'WhatsApp'}
                  </label>
                  <input
                    type="tel"
                    value={formData.whatsapp}
                    onChange={(e) => setFormData((prev) => ({ ...prev, whatsapp: e.target.value }))}
                    placeholder={isArabic ? 'رقم الواتساب (اختياري)' : 'e.g. +34 600 000 000'}
                    style={INPUT_STYLE}
                  />
                </div>
              </div>

              {/* Address Section */}
              <div style={{ borderTop: '1px solid #ede9fe', paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#140d3a', fontWeight: 800, fontSize: '0.88rem' }}>
                  <MapPin size={15} style={{ color: '#582be8' }} />
                  <span>{isArabic ? 'العنوان' : 'Address'}</span>
                </div>

                <div>
                  <label style={LABEL_STYLE}>
                    {isArabic ? 'الشارع' : 'Street Address'}
                  </label>
                  <input
                    type="text"
                    value={formData.street}
                    onChange={(e) => setFormData((prev) => ({ ...prev, street: e.target.value }))}
                    placeholder={isArabic ? 'مثال: شارع الملك فهد، مبنى 12' : 'e.g. 123 Maple Street, Apt 4B'}
                    style={INPUT_STYLE}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={LABEL_STYLE}>
                      {isArabic ? 'المدينة' : 'City'}
                    </label>
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) => setFormData((prev) => ({ ...prev, city: e.target.value }))}
                      placeholder={isArabic ? 'مثال: الرياض' : 'e.g. A Coruña'}
                      style={INPUT_STYLE}
                    />
                  </div>
                  <div>
                    <label style={LABEL_STYLE}>
                      {isArabic ? 'المنطقة / الولاية' : 'State / Province'}
                    </label>
                    <input
                      type="text"
                      value={formData.state}
                      onChange={(e) => setFormData((prev) => ({ ...prev, state: e.target.value }))}
                      placeholder={isArabic ? 'مثال: غاليسيا' : 'e.g. Galicia'}
                      style={INPUT_STYLE}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={LABEL_STYLE}>
                      {isArabic ? 'الرمز البريدي' : 'Postal / ZIP Code'}
                    </label>
                    <input
                      type="text"
                      value={formData.postalCode}
                      onChange={(e) => setFormData((prev) => ({ ...prev, postalCode: e.target.value }))}
                      placeholder={isArabic ? 'مثال: 15008' : 'e.g. 15008'}
                      style={INPUT_STYLE}
                    />
                  </div>
                  <div>
                    <label style={LABEL_STYLE}>
                      {isArabic ? 'الدولة' : 'Country'}
                    </label>
                    <input
                      type="text"
                      value={formData.country}
                      onChange={(e) => setFormData((prev) => ({ ...prev, country: e.target.value }))}
                      placeholder={isArabic ? 'مثال: إسبانيا' : 'e.g. Spain'}
                      style={INPUT_STYLE}
                    />
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label style={LABEL_STYLE}>
                  {isArabic ? 'ملاحظات إضافية' : 'Notes'}
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder={isArabic ? 'مثال: يتحدث العربية والإنجليزية، متاح على مدار الساعة' : 'e.g. Speaks English & Spanish, available 24/7'}
                  rows={2}
                  style={{ ...INPUT_STYLE, resize: 'vertical', fontFamily: 'inherit' }}
                />
              </div>

              {formError && (
                <div style={{ color: '#dc2626', fontSize: '0.82rem', fontWeight: 500 }}>
                  {formError}
                </div>
              )}

              <div
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: 10,
                  padding: '10px 12px',
                  fontSize: '0.78rem',
                  color: '#475569',
                  lineHeight: 1.5,
                }}
              >
                {isArabic
                  ? 'ملاحظة خصوصية: عند ربط هذه الجهة بطفل ومسح بطاقته، قد يظهر رقم الهاتف للشخص الذي يعثر على الطفل عند الضغط على أزرار الاتصال أو SMS أو واتساب (إخفاء الرقم غير متاح حالياً).'
                  : 'Privacy notice: When this contact is linked to a child and their tag is scanned, the phone number may be visible to the person who finds the child when using Call, SMS, or WhatsApp (number masking is not currently available).'}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: '9px 18px', fontSize: '0.84rem' }}
                  onClick={closeModal}
                >
                  {t('dashContacts.cancel')}
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={saving}
                  style={{ padding: '9px 20px', fontSize: '0.84rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  {saving && <Loader2 size={14} className="spin" />}
                  <span>{editingContact ? t('dashContacts.saveChanges') : t('dashContacts.addContact')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Plan Limit Upgrade Modal */}
      {maxContactsAllowed !== null && (
        <PlanLimitModal
          open={showPlanLimitModal}
          onClose={() => setShowPlanLimitModal(false)}
          plan={currentPlan}
          resource="contacts"
          currentCount={contacts.length}
          maxAllowed={maxContactsAllowed}
        />
      )}
    </div>
  );
}
