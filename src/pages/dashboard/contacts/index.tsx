import React, { useState } from 'react';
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

    if (!firstName || !lastName || !formData.phoneNumber.trim()) {
      setFormError(t('dashContacts.fillRequiredFields'));
      return;
    }

    try {
      setSaving(true);
      setFormError('');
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
          <button className="btn-primary" onClick={openAddModal}>
            <Plus size={15} />
            <span>{t('dashContacts.addFirstContact')}</span>
          </button>
        </div>
      ) : (
        <div className="dash-cards-grid-3">
          {contacts.map((contact) => {
            const linkedChildren = contact.children || [];
            const fullAddress = formatAddress(contact);
            return (
              <div key={contact.id} className="contact-grid-card">
                {/* Card Header: Avatar + Name + Edit/Delete */}
                <div className="contact-card-head">
                  <div
                    className="contact-card-avatar"
                    style={{
                      background: '#f4f0ff',
                      color: '#582be8',
                      border: '1.5px solid #e4d8ff',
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

                    {contact.email && (
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {contact.email}
                      </div>
                    )}
                  </div>
                </div>

                {/* Details Box: Phone, Mobile, Email, Address, Linked Children */}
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

                  {contact.mobileNumber && contact.mobileNumber !== contact.phoneNumber && (
                    <div className="child-detail-row">
                      <span className="child-detail-icon green">
                        <Smartphone size={13} />
                      </span>
                      <div className="child-detail-body">
                        <span className="child-detail-label" style={{ fontFamily: 'monospace', fontSize: '0.84rem' }}>
                          {contact.mobileNumber}
                        </span>
                      </div>
                    </div>
                  )}

                  {contact.email && (
                    <div className="child-detail-row">
                      <span className="child-detail-icon purple">
                        <Mail size={13} />
                      </span>
                      <div className="child-detail-body">
                        <span className="child-detail-value" style={{ color: '#140d3a', fontWeight: 500 }}>
                          {contact.email}
                        </span>
                      </div>
                    </div>
                  )}

                  {fullAddress && (
                    <div className="child-detail-row">
                      <span className="child-detail-icon amber">
                        <MapPin size={13} />
                      </span>
                      <div className="child-detail-body">
                        <span className="child-detail-value" style={{ color: '#595573' }}>
                          {fullAddress}
                        </span>
                      </div>
                    </div>
                  )}

                  {contact.notes && (
                    <div className="child-detail-row">
                      <span className="child-detail-icon purple">
                        <FileText size={13} />
                      </span>
                      <div className="child-detail-body">
                        <span className="child-detail-value" style={{ color: '#595573' }}>
                          {contact.notes}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="child-detail-row">
                    <span className="child-detail-icon purple">
                      <Users size={13} />
                    </span>
                    <div className="child-detail-body">
                      {linkedChildren.length > 0 ? (
                        <div className="child-tag-codes">
                          {linkedChildren.map((ch) => (
                            <span key={ch.id} className="child-tag-chip" style={{ fontFamily: 'inherit' }}>
                              {ch.relationship ? `${ch.name} (${ch.relationship})` : ch.name}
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

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* First & Last Name */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={LABEL_STYLE}>
                    {isArabic ? 'الاسم الأول *' : 'First Name *'}
                  </label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => setFormData((prev) => ({ ...prev, firstName: e.target.value }))}
                    placeholder={isArabic ? 'مثال: سارة' : 'e.g. Sarah'}
                    required
                    style={INPUT_STYLE}
                  />
                </div>
                <div>
                  <label style={LABEL_STYLE}>
                    {isArabic ? 'اسم العائلة *' : 'Last Name *'}
                  </label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData((prev) => ({ ...prev, lastName: e.target.value }))}
                    placeholder={isArabic ? 'مثال: هندي' : 'e.g. Jenkins'}
                    required
                    style={INPUT_STYLE}
                  />
                </div>
              </div>

              {/* Phone & Mobile */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={LABEL_STYLE}>
                    {isArabic ? 'رقم الهاتف *' : 'Phone Number *'}
                  </label>
                  <input
                    type="tel"
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData((prev) => ({ ...prev, phoneNumber: e.target.value }))}
                    placeholder={isArabic ? 'مثال: +966 50 123 4567' : 'e.g. +34 665 091 344'}
                    required
                    style={INPUT_STYLE}
                  />
                </div>
                <div>
                  <label style={LABEL_STYLE}>
                    {isArabic ? 'رقم الجوال' : 'Mobile Number'}
                  </label>
                  <input
                    type="tel"
                    value={formData.mobileNumber}
                    onChange={(e) => setFormData((prev) => ({ ...prev, mobileNumber: e.target.value }))}
                    placeholder={isArabic ? 'مثال: +966 55 987 6543' : 'e.g. +34 600 000 000'}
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
                      placeholder="e.g. 15008"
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
    </div>
  );
}
