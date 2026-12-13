import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, PhoneCall, Trash2, Pencil, X, Loader2, UserRound, Users } from 'lucide-react';
import { useContacts, type ContactItem } from '../../../hooks/useContacts';

const PRIORITY_OPTIONS = ['Primary', 'Secondary', 'Doctor', 'Other'] as const;

const PRIORITY_COLORS: Record<string, string> = {
  Primary: '#7c3aed',
  Secondary: '#2563eb',
  Doctor: '#dc2626',
  Other: '#6b7280',
};

const RELATIONSHIP_OPTIONS = [
  { value: 'Mother', labelEn: 'Mother', labelAr: 'الأم' },
  { value: 'Father', labelEn: 'Father', labelAr: 'الأب' },
  { value: 'Guardian', labelEn: 'Guardian', labelAr: 'ولي الأمر' },
  { value: 'Grandmother', labelEn: 'Grandmother', labelAr: 'الجدة' },
  { value: 'Grandfather', labelEn: 'Grandfather', labelAr: 'الجد' },
  { value: 'Aunt', labelEn: 'Aunt', labelAr: 'العمة / الخالة' },
  { value: 'Uncle', labelEn: 'Uncle', labelAr: 'العم / الخال' },
  { value: 'Sibling', labelEn: 'Sibling', labelAr: 'أخ / أخت' },
  { value: 'Nanny / Babysitter', labelEn: 'Nanny / Babysitter', labelAr: 'مربية أطفال' },
  { value: 'Pediatrician / Doctor', labelEn: 'Pediatrician / Doctor', labelAr: 'طبيب الأطفال' },
  { value: 'Teacher / School', labelEn: 'Teacher / School', labelAr: 'المعلم / المدرسة' },
  { value: 'Family Friend', labelEn: 'Family Friend', labelAr: 'صديق العائلة' },
  { value: 'Other', labelEn: 'Other', labelAr: 'أخرى' },
] as const;

const PRESET_RELATIONSHIP_VALUES = new Set<string>(
  RELATIONSHIP_OPTIONS.filter((r) => r.value !== 'Other').map((r) => r.value)
);

interface ContactFormData {
  firstName: string;
  lastName: string;
  relationship: string;
  customRelationship: string;
  phoneNumber: string;
  priority: string;
}

const EMPTY_FORM: ContactFormData = {
  firstName: '',
  lastName: '',
  relationship: '',
  customRelationship: '',
  phoneNumber: '',
  priority: 'Secondary',
};

export default function ContactsPage() {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const { contacts, loading, error, createContact, updateContact, deleteContact } = useContacts();

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingContact, setEditingContact] = useState<ContactItem | null>(null);
  const [formData, setFormData] = useState<ContactFormData>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const openAddModal = () => {
    setEditingContact(null);
    setFormData(EMPTY_FORM);
    setFormError('');
    setShowModal(true);
  };

  const openEditModal = (contact: ContactItem) => {
    setEditingContact(contact);
    const nameParts = (contact.name || '').trim().split(/\s+/);
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ');
    const isPreset = PRESET_RELATIONSHIP_VALUES.has(contact.relationship);

    setFormData({
      firstName,
      lastName,
      relationship: isPreset ? contact.relationship : (contact.relationship ? 'Other' : ''),
      customRelationship: isPreset ? '' : (contact.relationship || ''),
      phoneNumber: contact.phoneNumber,
      priority: contact.priority,
    });
    setFormError('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingContact(null);
    setFormData(EMPTY_FORM);
    setFormError('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const firstName = formData.firstName.trim();
    const lastName = formData.lastName.trim();
    const fullName = [firstName, lastName].filter(Boolean).join(' ');
    const resolvedRelationship =
      formData.relationship === 'Other'
        ? (formData.customRelationship.trim() || 'Other')
        : formData.relationship.trim();

    if (!firstName || !lastName || !formData.phoneNumber.trim() || !resolvedRelationship) {
      setFormError(t('dashContacts.fillRequiredFields'));
      return;
    }

    try {
      setSaving(true);
      setFormError('');
      const payload = {
        name: fullName,
        relationship: resolvedRelationship,
        phoneNumber: formData.phoneNumber.trim(),
        priority: formData.priority,
      };
      if (editingContact) {
        await updateContact(editingContact.id, payload);
      } else {
        await createContact(payload);
      }
      closeModal();
    } catch (err: any) {
      setFormError(err.message || t('dashContacts.somethingWentWrong'));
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
        <button
          className="btn-primary"
          onClick={openAddModal}
        >
          <Plus size={16} />
          <span>{t('dashContacts.addNewContact')}</span>
        </button>
      </div>

      {/* Loading / Error / Empty / 3-Column Card Grid */}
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
            {isArabic ? 'لم يتم إضافة أي جهة اتصال طوارئ بعد.' : 'No emergency contacts defined yet.'}
          </p>
          <button
            className="btn-primary"
            onClick={openAddModal}
          >
            <Plus size={15} />
            <span>{t('dashContacts.addFirstContact')}</span>
          </button>
        </div>
      ) : (
        <div className="dash-cards-grid-3">
          {contacts.map((contact) => {
            const priorityColor = PRIORITY_COLORS[contact.priority] || PRIORITY_COLORS.Other;
            const linkedChildren = contact.children || [];
            return (
              <div key={contact.id} className="contact-grid-card">
                {/* Card Header: Avatar + Name/Role + Edit/Delete */}
                <div className="contact-card-head">
                  <div
                    className="contact-card-avatar"
                    style={{
                      background: `${priorityColor}16`,
                      color: priorityColor,
                      border: `1.5px solid ${priorityColor}30`,
                    }}
                  >
                    {getInitials(contact.name)}
                  </div>

                  <div className="contact-card-title-col">
                    <div className="contact-card-title-top">
                      <h3 className="contact-card-name">{contact.name}</h3>
                      <div className="contact-card-icon-actions">
                        <button
                          type="button"
                          className="child-icon-action edit"
                          onClick={() => openEditModal(contact)}
                          title={t('dashContacts.editContactTitle')}
                          aria-label={t('dashContacts.editContactTitle')}
                          style={{ padding: '6px 7px' }}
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
                        >
                          {deletingId === contact.id ? <Loader2 size={13} className="spin" /> : <Trash2 size={13} />}
                        </button>
                      </div>
                    </div>

                    <div className="contact-card-sub-row">
                      <span
                        className="dash-priority-pill"
                        style={{
                          background: `${priorityColor}15`,
                          color: priorityColor,
                          border: `1px solid ${priorityColor}30`,
                        }}
                      >
                        {contact.priority}
                      </span>
                      <span className="contact-card-relation">{contact.relationship}</span>
                    </div>
                  </div>
                </div>

                {/* Details Box: Phone + Linked Children */}
                <div className="contact-card-details">
                  <div className="child-detail-row">
                    <span className="child-detail-icon green">
                      <PhoneCall size={13} />
                    </span>
                    <div className="child-detail-body">
                      <span className="child-detail-label" style={{ fontFamily: 'monospace', fontSize: '0.84rem' }}>
                        {contact.phoneNumber}
                      </span>
                    </div>
                  </div>

                  <div className="child-detail-row">
                    <span className="child-detail-icon purple">
                      <Users size={13} />
                    </span>
                    <div className="child-detail-body">
                      {linkedChildren.length > 0 ? (
                        <div className="child-tag-codes">
                          {linkedChildren.map((ch) => (
                            <span key={ch.id} className="child-tag-chip" style={{ fontFamily: 'inherit' }}>
                              {ch.name}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="child-detail-value">
                          {isArabic ? 'غير مرتبط بأي طفل بعد' : 'Not linked to any child yet'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Primary Footer Action: Direct Call */}
                <a href={`tel:${contact.phoneNumber}`} className="contact-card-call-btn">
                  <PhoneCall size={14} />
                  <span>{t('dashContacts.call')}</span>
                </a>
              </div>
            );
          })}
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
              borderRadius: 16,
              padding: 28,
              width: '100%',
              maxWidth: 440,
              boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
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

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>
                    {isArabic ? 'الاسم الأول *' : 'First Name *'}
                  </label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => setFormData((prev) => ({ ...prev, firstName: e.target.value }))}
                    placeholder={isArabic ? 'مثال: سارة' : 'e.g. Sarah'}
                    required
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 8,
                      border: '1px solid var(--border-card)',
                      fontSize: '0.88rem',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>
                    {isArabic ? 'اسم العائلة *' : 'Last Name *'}
                  </label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData((prev) => ({ ...prev, lastName: e.target.value }))}
                    placeholder={isArabic ? 'مثال: هندي' : 'e.g. Jenkins'}
                    required
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 8,
                      border: '1px solid var(--border-card)',
                      fontSize: '0.88rem',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>
                  {t('dashContacts.relationshipLabel')}
                </label>
                <select
                  value={formData.relationship}
                  onChange={(e) => setFormData((prev) => ({ ...prev, relationship: e.target.value }))}
                  required
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid var(--border-card)',
                    fontSize: '0.88rem',
                    background: '#ffffff',
                    color: formData.relationship ? 'var(--text-main)' : 'var(--text-muted)',
                    boxSizing: 'border-box',
                  }}
                >
                  <option value="" disabled>
                    {isArabic ? 'اختر صلة القرابة...' : 'Select relationship...'}
                  </option>
                  {RELATIONSHIP_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {isArabic ? opt.labelAr : opt.labelEn}
                    </option>
                  ))}
                </select>
                {formData.relationship === 'Other' && (
                  <input
                    type="text"
                    value={formData.customRelationship}
                    onChange={(e) => setFormData((prev) => ({ ...prev, customRelationship: e.target.value }))}
                    placeholder={isArabic ? 'أدخل صلة القرابة...' : 'Specify relationship...'}
                    required
                    style={{
                      width: '100%',
                      marginTop: 8,
                      padding: '10px 12px',
                      borderRadius: 8,
                      border: '1px solid var(--border-card)',
                      fontSize: '0.88rem',
                      boxSizing: 'border-box',
                    }}
                  />
                )}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>
                  {t('dashContacts.phoneLabel')}
                </label>
                <input
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData((prev) => ({ ...prev, phoneNumber: e.target.value }))}
                  placeholder={isArabic ? 'مثال: +966 50 123 4567' : 'e.g. +1 (555) 234-5678'}
                  required
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid var(--border-card)',
                    fontSize: '0.88rem',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 5 }}>
                  {t('dashContacts.priorityLabel')}
                </label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {PRIORITY_OPTIONS.map((p) => {
                    const active = formData.priority === p;
                    const color = PRIORITY_COLORS[p];
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setFormData((prev) => ({ ...prev, priority: p }))}
                        style={{
                          padding: '6px 14px',
                          borderRadius: 20,
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          border: active ? `1.5px solid ${color}` : '1px solid var(--border-card)',
                          background: active ? `${color}18` : '#fff',
                          color: active ? color : 'var(--text-muted)',
                        }}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
              </div>

              {formError && (
                <div style={{ color: '#dc2626', fontSize: '0.82rem', fontWeight: 500 }}>
                  {formError}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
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
    </div>
  );
}
