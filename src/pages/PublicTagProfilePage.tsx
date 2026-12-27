import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation, Trans } from 'react-i18next';
import {
  PhoneCall,
  MapPin,
  Heart,
  AlertTriangle,
  ShieldCheck,
  Shield,
  CheckCircle2,
  Loader2,
  HelpCircle,
  ExternalLink,
  Clock,
  Share2,
  MessageSquare,
  Copy,
  Check,
  Siren,
  Sparkles,
  Lock,
  Volume2,
  Hand,
  Star,
  Plus
} from 'lucide-react';
import api from '../services/api';
import LanguageToggle from '../components/LanguageToggle';
import Logo from '../components/Logo';
import { getLanguageOption } from '../utils/i18nRouting';
import '@styles/pages/public-tag.scss';

export interface EmergencyContactItem {
  name: string;
  phone: string;
  relation?: string;
  priority?: 'Primary' | 'Secondary' | 'Doctor' | 'Guardian' | string;
  verified?: boolean;
}

export interface TagScanResponse {
  tagCode?: string;
  childName: string;
  age?: number | string;
  dateOfBirth?: string;
  gender?: string;
  bloodType?: string;
  languages?: string;
  medicalInfo?: string | null;
  allergies?: string | null;
  emergencyNotes?: string | null;
  parentContact?: string;
  parentPhones?: string[];
  contacts?: EmergencyContactItem[];
  imageUrl?: string | null;
  photoUrl?: string | null;
  tagType?: string;
  status?: string;
  location?: string;
  emergencyContacts?: any[];
}

interface LocationDetails {
  lat: number;
  lng: number;
  shortCity: string;
  timestamp: string;
  accuracy?: number;
}

// Fallback high-fidelity demo data for testing or preview
const DEMO_TAG_DATA: TagScanResponse = {
  tagCode: 'KT-7842',
  childName: 'Maya Sinclair',
  age: 5,
  dateOfBirth: 'May 14, 2021',
  gender: 'Female',
  bloodType: 'O+',
  languages: 'English & Spanish',
  imageUrl: '/child_maya.jpg',
  allergies: '',
  medicalInfo: '',
  emergencyNotes: 'Maya is calm with gentle voices. If separated in a crowd, she knows to stay near a security or info counter. Please stay with her in a safe public area.',
  parentContact: 'Sarah Sinclair (Mother)',
  parentPhones: ['+1 (555) 234-8901', '+1 (555) 234-8902', '+1 (555) 901-4455'],
  contacts: [
    {
      name: 'Sarah Sinclair',
      phone: '+1 (555) 234-8901',
      relation: 'Mother',
      priority: 'Primary',
      verified: true
    },
    {
      name: 'David Sinclair',
      phone: '+1 (555) 234-8902',
      relation: 'Father',
      priority: 'Secondary',
      verified: true
    },
    {
      name: 'Dr. Evelyn Reed',
      phone: '+1 (555) 901-4455',
      relation: 'Pediatrician',
      priority: 'Doctor',
      verified: true
    }
  ],
  tagType: 'Silicone Safety Wristband',
  status: 'Active',
  location: 'Brooklyn Bridge Park, Pier 6'
};

export default function PublicTagProfilePage() {
  const { t, i18n } = useTranslation();
  const activeLang = getLanguageOption(i18n.resolvedLanguage || i18n.language).code;
  const { tagCode } = useParams<{ tagCode: string }>();
  const [data, setData] = useState<TagScanResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Real-time Geolocation State
  const [locationSent, setLocationSent] = useState(false);
  const [sendingLocation, setSendingLocation] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<LocationDetails | null>(null);

  // Interactive UI State
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [copiedTag, setCopiedTag] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Fetch tag details from API with graceful fallback for testing
  const fetchTagInfo = useCallback(async (codeToFetch: string) => {
    if (!codeToFetch) {
      setError(t('scanPage.errNoTagCode'));
      setLoading(false);
      return;
    }

    if (codeToFetch.toUpperCase() === 'DEMO') {
      setData(DEMO_TAG_DATA);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await api.get(`/tags/scan/${encodeURIComponent(codeToFetch)}`);
      const payload = res.data?.data || res.data;

      const childObj = payload.child || {};
      const normalizedChildName = payload.childName || childObj.name || payload.name || t('scanPage.defaultChildName');
      const normalizedImage = payload.photoUrl || payload.imageUrl || childObj.photoUrl || (codeToFetch.toUpperCase() === 'KT-7842' ? '/child_maya.jpg' : null);

      let normalizedContacts: EmergencyContactItem[] = [];
      if (Array.isArray(payload.contacts) && payload.contacts.length > 0) {
        normalizedContacts = payload.contacts;
      } else if (Array.isArray(payload.parentPhones) && payload.parentPhones.length > 0) {
        normalizedContacts = payload.parentPhones.map((phone: string, idx: number) => ({
          name: idx === 0 ? (payload.parentContact || t('scanPage.primaryGuardian')) : t('scanPage.alternateContact', { num: idx + 1 }),
          phone,
          relation: idx === 0 ? t('scanPage.relationMotherPrimary') : t('scanPage.relationEmergencyContact'),
          priority: idx === 0 ? 'Primary' : 'Secondary',
          verified: true
        }));
      } else if (payload.parentContact) {
        normalizedContacts = [{
          name: payload.parentContact,
          phone: payload.parentContact,
          relation: t('scanPage.relationGuardian'),
          priority: 'Primary',
          verified: true
        }];
      }

      setData({
        tagCode: payload.tagCode || codeToFetch,
        childName: normalizedChildName,
        age: payload.age || childObj.age || (codeToFetch.toUpperCase() === 'KT-7842' ? 5 : undefined),
        dateOfBirth: payload.dateOfBirth || childObj.dateOfBirth,
        gender: payload.gender || childObj.gender || (codeToFetch.toUpperCase() === 'KT-7842' ? 'Female' : undefined),
        bloodType: payload.bloodType || childObj.bloodType || (codeToFetch.toUpperCase() === 'KT-7842' ? 'O+' : undefined),
        languages: payload.languages || (codeToFetch.toUpperCase() === 'KT-7842' ? 'English & Spanish' : undefined),
        medicalInfo: payload.medicalInfo ?? childObj.medicalInfo ?? (codeToFetch.toUpperCase() === 'KT-7842' ? DEMO_TAG_DATA.medicalInfo : null),
        allergies: payload.allergies ?? childObj.allergies ?? (codeToFetch.toUpperCase() === 'KT-7842' ? DEMO_TAG_DATA.allergies : null),
        emergencyNotes: payload.emergencyNotes || (codeToFetch.toUpperCase() === 'KT-7842' ? DEMO_TAG_DATA.emergencyNotes : null),
        parentContact: payload.parentContact || (normalizedContacts[0]?.name),
        parentPhones: payload.parentPhones || normalizedContacts.map(c => c.phone),
        contacts: normalizedContacts.length > 0 ? normalizedContacts : (codeToFetch.toUpperCase() === 'KT-7842' ? DEMO_TAG_DATA.contacts : []),
        imageUrl: normalizedImage,
        tagType: payload.tagType || t('scanPage.defaultTagType'),
        status: payload.status || 'Active'
      });
    } catch (err: any) {
      if (codeToFetch.toUpperCase() === 'KT-7842') {
        setData(DEMO_TAG_DATA);
      } else {
        setError(
          err.response?.data?.message ||
          err.message ||
          t('scanPage.errNotFound')
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tagCode) {
      fetchTagInfo(tagCode);
    }
  }, [tagCode, fetchTagInfo]);

  // Handle sharing finder's location with parents
  const handleShareLocation = () => {
    if (!navigator.geolocation) {
      alert(t('scanPage.alertGeoUnsupported'));
      return;
    }

    setSendingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        let cleanCity = t('scanPage.gpsCurrentLocation');

        try {
          const geoRes = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          if (geoRes.ok) {
            const geoJson = await geoRes.json();
            const addr = geoJson.address || {};
            const streetPart = [addr.road, addr.house_number].filter(Boolean).join(' ')
              || addr.neighbourhood
              || addr.suburb
              || addr.quarter
              || '';
            const city = addr.city || addr.town || addr.village || addr.county || '';
            const country = addr.country || addr.state || '';
            cleanCity = [streetPart, city, country].filter(Boolean).join(', ') || t('scanPage.gpsNearbyPinpoint');
          }
        } catch {
          cleanCity = t('scanPage.gpsExactPinpoint');
        }

        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        setCurrentLocation({
          lat: latitude,
          lng: longitude,
          shortCity: cleanCity,
          timestamp: timeStr,
          accuracy: Math.round(accuracy)
        });

        // Log real scan incident to backend database
        try {
          await api.post('/tags/scan-location', {
            tagCode: tagCode || data?.tagCode,
            latitude,
            longitude,
            locationName: cleanCity,
            accuracy: position.coords?.accuracy || 10
          });
        } catch (postErr) {
          console.warn('Scan location logging:', postErr);
        }

        setTimeout(() => {
          setSendingLocation(false);
          setLocationSent(true);
        }, 600);
      },
      (_err) => {
        setSendingLocation(false);
        alert(t('scanPage.alertGeoFailed'));
      },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  };

  // Copy Tag Code
  const handleCopyTagCode = () => {
    if (data?.tagCode || tagCode) {
      navigator.clipboard?.writeText(data?.tagCode || tagCode || '');
      setCopiedTag(true);
      setTimeout(() => setCopiedTag(false), 2000);
    }
  };

  // Share Public Link
  const handleShareProfile = async () => {
    const currentUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: t('scanPage.shareTitle', { name: data?.childName || t('scanPage.defaultChildName') }),
          text: t('scanPage.shareText', { name: data?.childName || t('scanPage.defaultChildName') }),
          url: currentUrl,
        });
        return;
      } catch {
        // Fallback
      }
    }
    navigator.clipboard?.writeText(currentUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const primaryContact = data?.contacts && data.contacts.length > 0
    ? data.contacts[0]
    : null;

  const primaryPhone = primaryContact?.phone || (data?.parentPhones && data.parentPhones.length > 0 ? data.parentPhones[0] : null);

  const cleanPhoneForChat = primaryPhone ? primaryPhone.replace(/[^0-9]/g, '') : '';
  const prefilledEmergencyMsg = currentLocation
    ? t('scanPage.prefilledMsgWithLoc', { name: data?.childName || t('scanPage.yourChild'), location: currentLocation.shortCity })
    : t('scanPage.prefilledMsg', { name: data?.childName || t('scanPage.yourChild') });
  const whatsappUrl = `https://wa.me/${cleanPhoneForChat}?text=${encodeURIComponent(prefilledEmergencyMsg)}`;
  const smsUrl = `sms:${cleanPhoneForChat}?body=${encodeURIComponent(prefilledEmergencyMsg)}`;

  const childFirstName = (data?.childName || t('scanPage.defaultChildName'))
    .replace(/,/g, ' ')
    .trim()
    .split(/\s+/)[0] || t('scanPage.defaultChildName');

  const childInitials = (data?.childName || 'KT')
    .replace(/,/g, ' ')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || 'KT';

  const getContactInitials = (name: string) =>
    name
      .replace(/[_,-]+/g, ' ')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p.charAt(0).toUpperCase())
      .join('') || 'G';

  const subtitleParts: string[] = [];
  if (data?.age !== undefined && data?.age !== null) {
    subtitleParts.push(t('scanPage.yearsOldFull', { age: data.age }));
  }
  if (data?.languages) {
    subtitleParts.push(`${t('scanPage.speaks')} ${data.languages}`);
  }
  if (data?.gender) {
    subtitleParts.push(data.gender.charAt(0).toUpperCase() + data.gender.slice(1));
  }

  return (
    <div className="public-tag-page pure-emergency-view">
      <div className="mobile-app-shell">
        {/* Clean Top Brand Header (Logo + Share + Language Dropdown) */}
        <header className="scan-topbar">
          <Link to="/" className="scan-brand-link" aria-label="KiddiTag Home">
            <Logo variant="primary" height={35} />
          </Link>
          <div className="scan-topbar-actions">
            {data && (
              <button
                type="button"
                className="scan-icon-btn"
                onClick={handleShareProfile}
                title={t('scanPage.shareLinkTitle')}
                aria-label={t('scanPage.shareLinkTitle')}
              >
                {copiedLink ? <Check size={15} /> : <Share2 size={15} />}
              </button>
            )}
            <LanguageToggle />
          </div>
        </header>

        {/* Loading State */}
        {loading ? (
          <div className="fullscreen-state loading-state">
            <div className="loader-pulse-ring">
              <Loader2 size={40} className="spin" />
            </div>
            <h2>{t('scanPage.loadingTitle')}</h2>
            <p>{t('scanPage.loadingSubtitle')}</p>
          </div>
        ) : error && !data ? (
          <div className="fullscreen-state error-state">
            <div className="error-icon-box">
              <AlertTriangle size={36} />
            </div>
            <h2>{t('scanPage.errorTitle')}</h2>
            <p>{error}</p>
            <button
              type="button"
              className="btn-demo-trigger"
              onClick={() => {
                setData(DEMO_TAG_DATA);
                setError(null);
              }}
            >
              <Sparkles size={16} />
              <span>{t('scanPage.previewDemoBtn')}</span>
            </button>
          </div>
        ) : data ? (
          <main className="scan-cards-stack">
            {/* 1. Main Child Identity + Reassurance Banner + Primary Actions Card */}
            <section className="scan-card scan-hero-card">
              <div className="scan-avatar-circle">
                {data.imageUrl ? (
                  <img
                    src={data.imageUrl}
                    alt={data.childName}
                    className="scan-child-avatar-img"
                  />
                ) : (
                  <div className="scan-child-avatar-monogram" aria-label={data.childName}>
                    <span>{childInitials}</span>
                  </div>
                )}
              </div>

              <h1 className="hero-child-name">{data.childName}</h1>

              {subtitleParts.length > 0 && (
                <p className="hero-child-subtitle">{subtitleParts.join(' · ')}</p>
              )}

              {/* Highlight Pills (Allergy / Condition) */}
              {(data.allergies || data.medicalInfo) && (
                <div className="hero-highlight-pills">
                  {data.allergies && (
                    <span className="hero-pill-alert">
                      {data.allergies.length > 42 ? `${data.allergies.slice(0, 42)}…` : data.allergies}
                    </span>
                  )}
                  {data.medicalInfo && (
                    <span className="hero-pill-note">
                      {data.medicalInfo.length > 42 ? `${data.medicalInfo.slice(0, 42)}…` : data.medicalInfo}
                    </span>
                  )}
                </div>
              )}

              {/* Deep Navy Reassurance Banner above Primary Actions */}
              <div className="scan-thanks-banner">
                <div className="thanks-heart-icon" aria-hidden="true">
                  <Heart size={20} />
                </div>
                <div className="thanks-text-col">
                  <h2 className="thanks-title">
                    {t('scanPage.thankYouTitle', { name: childFirstName })}
                  </h2>
                  <p className="thanks-body">{t('scanPage.thankYouBody')}</p>
                </div>
              </div>

              {/* Primary Green Call Parent CTA */}
              {primaryPhone ? (
                <a
                  href={`tel:${primaryPhone.replace(/[^0-9+]/g, '')}`}
                  className="scan-btn-call-primary"
                  id="btn-call-primary"
                >
                  <PhoneCall size={18} />
                  <span>{t('scanPage.callChildParent', { name: childFirstName })}</span>
                </a>
              ) : (
                <div className="hero-call-disabled">
                  <HelpCircle size={18} />
                  <span>{t('scanPage.phoneHiddenPrivacy')}</span>
                </div>
              )}

              {/* Secondary Actions Row: Send Location + Square Message & WhatsApp */}
              <div className="scan-secondary-actions-row">
                <button
                  type="button"
                  className={`scan-btn-location-primary ${locationSent ? 'sent' : ''}`}
                  onClick={handleShareLocation}
                  disabled={sendingLocation}
                  id="btn-share-gps"
                >
                  {sendingLocation ? (
                    <>
                      <Loader2 size={18} className="spin" />
                      <span>{t('scanPage.pinpointingGps')}</span>
                    </>
                  ) : locationSent ? (
                    <>
                      <CheckCircle2 size={18} />
                      <span>{t('scanPage.gpsDispatched')}</span>
                    </>
                  ) : (
                    <>
                      <MapPin size={18} />
                      <span>{t('scanPage.sendMyLocationShort')}</span>
                    </>
                  )}
                </button>

                {primaryPhone && (
                  <>
                    <a
                      href={smsUrl}
                      className="scan-btn-soft scan-btn-icon-square"
                      title={t('scanPage.messageShort')}
                      aria-label={t('scanPage.messageShort')}
                    >
                      <MessageSquare size={20} />
                    </a>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="scan-btn-whatsapp scan-btn-icon-square"
                      title={t('scanPage.whatsappBtn')}
                      aria-label={t('scanPage.whatsappBtn')}
                    >
                      <svg
                        width="21"
                        height="21"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.59 5.96L0 24l6.3-1.65a11.87 11.87 0 0 0 5.76 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.17-3.47-8.42ZM12.07 21.8h-.01a9.88 9.88 0 0 1-5.04-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.88 9.88 0 0 1-1.52-5.25c0-5.46 4.44-9.9 9.91-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.88-9.9 9.88Zm5.43-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.06 2.88 1.21 3.08.15.2 2.09 3.19 5.06 4.47.71.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
                      </svg>
                    </a>
                  </>
                )}
              </div>

              {/* Dispatched GPS Live Card */}
              {locationSent && currentLocation && (
                <div className="gps-live-card">
                  <div className="gps-live-header">
                    <div className="gps-pin-icon">
                      <MapPin size={18} />
                    </div>
                    <div className="gps-live-text">
                      <strong className="gps-city-text">{currentLocation.shortCity}</strong>
                      <div className="gps-coords-text">
                        <span>{currentLocation.lat.toFixed(4)}°, {currentLocation.lng.toFixed(4)}°</span>
                        {currentLocation.accuracy && (
                          <span className="gps-accuracy-chip">±{currentLocation.accuracy}m</span>
                        )}
                        <span className="gps-time">
                          <Clock size={11} /> {currentLocation.timestamp}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="gps-card-actions">
                    <a
                      href={`https://www.google.com/maps?q=${currentLocation.lat},${currentLocation.lng}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-open-maps"
                    >
                      <ExternalLink size={13} />
                      <span>{t('scanPage.openInMaps')}</span>
                    </a>
                    <button
                      type="button"
                      className="btn-re-locate"
                      onClick={handleShareLocation}
                    >
                      {t('scanPage.updatePinpoint')}
                    </button>
                  </div>
                </div>
              )}

              {/* Subtle Privacy Note */}
              <div className="hero-privacy-note">
                <Lock size={12} />
                <span>{t('scanPage.privacyReassurance')}</span>
              </div>
            </section>

            {/* 3. Soft Peach/Red Medical Alert Card */}
            {(data.allergies || data.medicalInfo || data.bloodType) && (
              <section className="scan-card scan-medical-card">
                <div className="medical-card-header">
                  <div className="medical-alert-icon-box">
                    <AlertTriangle size={18} />
                  </div>
                  <h2 className="medical-card-title">{t('scanPage.medicalAlertHeading')}</h2>
                </div>

                {data.allergies && (
                  <p className="medical-card-lead">{data.allergies}</p>
                )}

                <div className="medical-kv-box">
                  {data.medicalInfo && (
                    <div className="medical-kv-row">
                      <span className="kv-label">{t('scanPage.medicalConditions')}</span>
                      <strong className="kv-value">{data.medicalInfo}</strong>
                    </div>
                  )}
                  {data.bloodType && (
                    <div className="medical-kv-row">
                      <span className="kv-label">{t('scanPage.bloodTypeLabel')}</span>
                      <strong className="kv-value">{data.bloodType}</strong>
                    </div>
                  )}
                  <div className="medical-kv-row">
                    <span className="kv-label">{t('scanPage.tagIdLabel')}</span>
                    <button
                      type="button"
                      className="kv-copy-btn"
                      onClick={handleCopyTagCode}
                      title={t('scanPage.copyTagTitle')}
                    >
                      <span>{data.tagCode || tagCode}</span>
                      {copiedTag ? <Check size={12} className="green" /> : <Copy size={12} />}
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn-call-emergency-outline"
                  onClick={() => setIsEmergencyModalOpen(true)}
                >
                  <Plus size={15} />
                  <span>{t('scanPage.callEmergencyServices')}</span>
                </button>
              </section>
            )}

            {/* 4. How to Help Child Feel Safe Card */}
            <section className="scan-card scan-safe-guide-card">
              <h2 className="scan-section-title">
                {t('scanPage.helpFeelSafeTitle', { name: childFirstName })}
              </h2>

              <ul className="safe-guide-list">
                {data.emergencyNotes && (
                  <li className="safe-guide-item">
                    <span className="safe-guide-icon">
                      <Star size={16} />
                    </span>
                    <p>{data.emergencyNotes}</p>
                  </li>
                )}
                <li className="safe-guide-item">
                  <span className="safe-guide-icon">
                    <Volume2 size={16} />
                  </span>
                  <p>
                    <Trans i18nKey="scanPage.step1" components={{ strong: <strong /> }} />
                  </p>
                </li>
                <li className="safe-guide-item">
                  <span className="safe-guide-icon">
                    <Hand size={16} />
                  </span>
                  <p>
                    <Trans i18nKey="scanPage.step2" components={{ strong: <strong /> }} />
                  </p>
                </li>
                <li className="safe-guide-item">
                  <span className="safe-guide-icon">
                    <ShieldCheck size={16} />
                  </span>
                  <p>
                    <Trans i18nKey="scanPage.step3" components={{ strong: <strong /> }} />
                  </p>
                </li>
              </ul>
            </section>

            {/* 5. Emergency Contacts Card */}
            {data.contacts && data.contacts.length > 0 && (
              <section className="scan-card scan-contacts-card">
                <h2 className="scan-section-title">{t('scanPage.emergencyContactsTitle')}</h2>
                <div className="scan-contacts-list">
                  {data.contacts.map((contact, idx) => (
                    <div key={idx} className="scan-contact-row">
                      <div className="scan-contact-avatar">
                        {getContactInitials(contact.name)}
                      </div>
                      <div className="scan-contact-info">
                        <strong className="scan-contact-name">{contact.name}</strong>
                        <span className="scan-contact-role">
                          {[contact.relation, idx === 0 ? t('scanPage.primaryGuardian') : contact.priority]
                            .filter(Boolean)
                            .filter((v, i, arr) => arr.indexOf(v) === i)
                            .join(' · ')}
                        </span>
                      </div>
                      <a
                        href={`tel:${contact.phone.replace(/[^0-9+]/g, '')}`}
                        className="scan-contact-call-circle"
                        title={t('scanPage.callTitle', { name: contact.name })}
                        aria-label={t('scanPage.callTitle', { name: contact.name })}
                      >
                        <PhoneCall size={17} />
                      </a>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 6. Soft Lavender "Can't reach anyone?" Callout */}
            <section className="scan-cant-reach-card">
              <div className="cant-reach-icon">
                <Shield size={18} />
              </div>
              <div className="cant-reach-text">
                <strong>{t('scanPage.cantReachTitle')}</strong>
                <p>{t('scanPage.cantReachBody', { name: childFirstName })}</p>
              </div>
            </section>
          </main>
        ) : null}

        {/* Minimal Privacy Footer */}
        <footer className="public-tag-footer">
          <p className="footer-privacy-line">{t('scanPage.finderPrivacyNote')}</p>
          <p className="footer-brand-line">
            {t('scanPage.protectedBy')}{' '}
            <Link to={`/${activeLang}`} className="footer-brand-link">
              KiddiTag
            </Link>
            {' · '}
            <Link to={`/${activeLang}/contact`} className="footer-report-link">
              {t('scanPage.reportProblem')}
            </Link>
          </p>
          <div className="footer-legal-row">
            <Link to={`/${activeLang}/privacy`} className="footer-legal-link">
              {t('footer.privacyPolicy')}
            </Link>
            <span className="footer-dot">·</span>
            <Link to={`/${activeLang}/terms`} className="footer-legal-link">
              {t('footer.termsOfService')}
            </Link>
            <span className="footer-dot">·</span>
            <Link to={`/${activeLang}/safeguard`} className="footer-legal-link">
              {t('footer.childSafeguard')}
            </Link>
          </div>
          <p className="footer-copyright-line">{t('footer.copyright')}</p>
        </footer>

        {/* EMERGENCY 911 CONFIRMATION MODAL */}
        {isEmergencyModalOpen && (
          <div className="emergency-modal-backdrop" onClick={() => setIsEmergencyModalOpen(false)}>
            <div className="emergency-dialog-card" onClick={(e) => e.stopPropagation()}>
              <div className="dialog-siren-icon">
                <Siren size={36} />
              </div>
              <h3>{t('scanPage.modal911Title')}</h3>
              <p>
                <Trans i18nKey="scanPage.modal911Desc" components={{ strong: <strong /> }} />
              </p>
              <div className="dialog-buttons-row">
                <button
                  type="button"
                  className="dialog-btn-cancel"
                  onClick={() => setIsEmergencyModalOpen(false)}
                >
                  {t('scanPage.cancel')}
                </button>
                <a
                  href="tel:911"
                  className="dialog-btn-call"
                  onClick={() => setIsEmergencyModalOpen(false)}
                >
                  <PhoneCall size={17} />
                  <span>{t('scanPage.call911Now')}</span>
                </a>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
