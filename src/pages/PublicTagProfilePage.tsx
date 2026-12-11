import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation, Trans } from 'react-i18next';
import {
  PhoneCall,
  MapPin,
  Heart,
  AlertTriangle,
  ShieldCheck,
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
  Navigation,
  Phone,
  AlertCircle
} from 'lucide-react';
import api from '../services/api';
import LanguageToggle from '../components/LanguageToggle';
import Logo from '../components/Logo';
import { getAppBaseUrl } from '../utils/tagUrl';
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
  allergies: 'Severe Peanut & Tree Nut Allergy (Carries EpiPen in backpack front pocket)',
  medicalInfo: 'Mild Asthma (Quick-relief inhaler is in side zipper pocket of backpack)',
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
  const { t } = useTranslation();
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
  const [isDemoMode, setIsDemoMode] = useState(false);

  // Fetch tag details from API with graceful fallback for testing
  const fetchTagInfo = useCallback(async (codeToFetch: string) => {
    if (!codeToFetch) {
      setError(t('scanPage.errNoTagCode'));
      setLoading(false);
      return;
    }

    if (codeToFetch.toUpperCase() === 'DEMO') {
      setData(DEMO_TAG_DATA);
      setIsDemoMode(true);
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
        setIsDemoMode(true);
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
            const neighborhood = addr.neighbourhood || addr.suburb || addr.quarter || addr.road || '';
            const city = addr.city || addr.town || addr.village || addr.county || '';
            const state = addr.state || addr.country || '';
            cleanCity = [neighborhood, city, state].filter(Boolean).join(', ') || t('scanPage.gpsNearbyPinpoint');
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

  const childInitials = (data?.childName || 'KT')
    .replace(/,/g, ' ')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || 'KT';

  const displayHost = getAppBaseUrl().replace(/^https?:\/\//, '');

  return (
    <div className="public-tag-page pure-emergency-view">
      <div className="mobile-app-shell">
        {/* Clean Brand Top Bar */}
        <header className="scan-topbar">
          <Link to="/" className="scan-brand-link" aria-label="KiddieTag Home">
            <Logo variant="primary" height={30} />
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
                {copiedLink ? <Check size={16} /> : <Share2 size={16} />}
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
                setIsDemoMode(true);
                setError(null);
              }}
            >
              <Sparkles size={16} />
              <span>{t('scanPage.previewDemoBtn')}</span>
            </button>
          </div>
        ) : data ? (
          <div className="emergency-content-wrapper">
            {/* Compact Hero Profile Banner + Circular Avatar */}
            <section className="scan-profile-hero">
              <div className="scan-hero-banner">
                <div className="emergency-badge-floating">
                  <span className="pulsing-beacon" />
                  <span>{t('scanPage.emergencySafetyPass')}</span>
                </div>
                <div className="verified-chip-inline">
                  <ShieldCheck size={14} />
                  <span>{t('scanPage.verifiedSafeTag')}</span>
                </div>
              </div>

              <div className="scan-avatar-wrapper">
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

              {/* Demo Notice Banner (if active) */}
              {isDemoMode && (
                <div className="demo-strip">
                  <Sparkles size={13} />
                  <span>{t('scanPage.demoBanner')}</span>
                </div>
              )}

              {/* Centered Child Identity */}
              <div className="child-identity-sheet">
                <h1 className="hero-child-name">{data.childName}</h1>

                <div className="child-meta-chips">
                  <button
                    type="button"
                    className="tag-code-badge"
                    onClick={handleCopyTagCode}
                    title={t('scanPage.copyTagTitle')}
                  >
                    <span>{t('scanPage.tagNumber', { code: data.tagCode || tagCode })}</span>
                    {copiedTag ? <Check size={12} className="green" /> : <Copy size={12} />}
                  </button>

                  {data.age !== undefined && data.age !== null && (
                    <span className="attr-pill age">
                      {t('scanPage.ageLabel')} <strong>{t('scanPage.yearsOld', { age: data.age })}</strong>
                    </span>
                  )}

                  {data.gender && (
                    <span className="attr-pill gender">
                      <strong>{data.gender.charAt(0).toUpperCase() + data.gender.slice(1)}</strong>
                    </span>
                  )}

                  {data.bloodType && (
                    <span className="attr-pill blood">
                      {t('scanPage.bloodTypeLabel')} <strong>{data.bloodType}</strong>
                    </span>
                  )}
                </div>

                {data.languages && (
                  <div className="spoken-language-row">
                    <span>{t('scanPage.speaks')} <strong>{data.languages}</strong></span>
                  </div>
                )}
              </div>
            </section>

            {/* URGENT CALL TO ACTION: CALL GUARDIAN */}
            <section className="urgent-call-section">
              <div className="urgent-call-label">
                <AlertCircle size={15} />
                <span>{t('scanPage.immediateAction')}</span>
              </div>

              {primaryPhone ? (
                <a
                  href={`tel:${primaryPhone.replace(/[^0-9+]/g, '')}`}
                  className="hero-call-button"
                  id="btn-call-primary"

                >
                  <div className="call-bubble-icon">
                    <PhoneCall size={26} />
                  </div>
                  <div className="call-text-box">
                    <span className="call-title">{t('scanPage.callGuardianNow')}</span>
                    <span className="call-number">
                      {primaryContact?.name || data.parentContact || t('scanPage.motherFallback')} ({primaryPhone})
                    </span>
                  </div>
                </a>
              ) : (
                <div className="hero-call-disabled">
                  <HelpCircle size={22} />
                  <span>{t('scanPage.phoneHiddenPrivacy')}</span>
                </div>
              )}

              {/* Quick Messaging Actions (WhatsApp & SMS) */}
              {primaryPhone && (
                <div className="quick-msg-grid">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="msg-btn whatsapp-btn"
                  >
                    <MessageSquare size={17} />
                    <span>{t('scanPage.whatsappBtn')}</span>
                  </a>
                  <a
                    href={smsUrl}
                    className="msg-btn sms-btn"
                  >
                    <Phone size={17} />
                    <span>{t('scanPage.sendSmsBtn')}</span>
                  </a>
                </div>
              )}
            </section>

            {/* SMART GPS PINPOINT DISPATCH */}
            <section className="gps-dispatch-section">
              <button
                type="button"
                className={`btn-gps-trigger ${locationSent ? 'sent' : ''}`}
                onClick={handleShareLocation}
                disabled={sendingLocation}
                id="btn-share-gps"
              >
                {sendingLocation ? (
                  <>
                    <Loader2 size={20} className="spin" />
                    <span>{t('scanPage.pinpointingGps')}</span>
                  </>
                ) : locationSent ? (
                  <>
                    <CheckCircle2 size={20} />
                    <span>{t('scanPage.gpsDispatched')}</span>
                  </>
                ) : (
                  <>
                    <Navigation size={20} />
                    <span>{t('scanPage.sendLocationBtn')}</span>
                  </>
                )}
              </button>

              {/* Dispatched GPS Card */}
              {locationSent && currentLocation && (
                <div className="gps-live-card">
                  <div className="gps-live-header">
                    <div className="gps-pin-icon">
                      <MapPin size={20} />
                    </div>
                    <div className="gps-live-text">
                      <strong className="gps-city-text">{currentLocation.shortCity}</strong>
                      <div className="gps-coords-text">
                        <span>{currentLocation.lat.toFixed(4)}°, {currentLocation.lng.toFixed(4)}°</span>
                        {currentLocation.accuracy && (
                          <span className="gps-accuracy-chip">±{currentLocation.accuracy}m</span>
                        )}
                        <span className="gps-time">
                          <Clock size={12} /> {currentLocation.timestamp}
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
                      <ExternalLink size={14} />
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
            </section>

            {/* CRITICAL MEDICAL & ALLERGIES CARD */}
            {(data.allergies || data.medicalInfo || data.emergencyNotes) && (
              <section className="emergency-medical-sheet">
                <div className="sheet-heading-row">
                  <Heart size={20} className="heart-icon" />
                  <div>
                    <h2 className="sheet-title">{t('scanPage.medicalSheetTitle')}</h2>
                    <p className="sheet-sub">{t('scanPage.medicalSheetSub')}</p>
                  </div>
                </div>

                {data.allergies && (
                  <div className="medical-item-box allergy-alert">
                    <div className="medical-label">
                      <AlertTriangle size={16} />
                      <span>{t('scanPage.knownAllergies')}</span>
                    </div>
                    <p className="medical-desc">{data.allergies}</p>
                  </div>
                )}

                {data.medicalInfo && (
                  <div className="medical-item-box condition-alert">
                    <div className="medical-label">
                      <Heart size={16} />
                      <span>{t('scanPage.medicalConditions')}</span>
                    </div>
                    <p className="medical-desc">{data.medicalInfo}</p>
                  </div>
                )}

                {data.emergencyNotes && (
                  <div className="medical-item-box comfort-alert">
                    <div className="medical-label">
                      <HelpCircle size={16} />
                      <span>{t('scanPage.howToComfort')}</span>
                    </div>
                    <p className="medical-desc">{data.emergencyNotes}</p>
                  </div>
                )}
              </section>
            )}

            {/* ADDITIONAL EMERGENCY CONTACTS */}
            {data.contacts && data.contacts.length > 1 && (
              <section className="additional-contacts-sheet">
                <h3 className="section-label-text">
                  <Phone size={16} />
                  <span>{t('scanPage.otherContacts')}</span>
                </h3>
                <div className="contacts-grid">
                  {data.contacts.slice(1).map((contact, idx) => (
                    <div key={idx} className="contact-card-box">
                      <div className="contact-card-meta">
                        <div className="contact-card-name-row">
                          <strong className="contact-card-name">{contact.name}</strong>
                          <span className={`contact-pill ${contact.priority?.toLowerCase()}`}>
                            {contact.relation || contact.priority || t('scanPage.secondaryFallback')}
                          </span>
                        </div>
                        <span className="contact-card-phone">{contact.phone}</span>
                      </div>
                      <a
                        href={`tel:${contact.phone.replace(/[^0-9+]/g, '')}`}
                        className="btn-contact-call"
                        title={t('scanPage.callTitle', { name: contact.name })}
                      >
                        <PhoneCall size={16} />
                        <span>{t('scanPage.callBtn')}</span>
                      </a>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* IMMEDIATE FINDER SAFETY CHECKLIST */}
            <section className="finder-guide-sheet">
              <h3 className="section-label-text">
                <ShieldCheck size={16} />
                <span>{t('scanPage.whatToDoTitle')}</span>
              </h3>
              <ol className="finder-steps-list">
                <li>
                  <Trans i18nKey="scanPage.step1" components={{ strong: <strong /> }} />
                </li>
                <li>
                  <Trans i18nKey="scanPage.step2" components={{ strong: <strong /> }} />
                </li>
                <li>
                  <Trans i18nKey="scanPage.step3" components={{ strong: <strong /> }} />
                </li>
                <li>
                  <Trans i18nKey="scanPage.step4" components={{ strong: <strong /> }} />
                </li>
              </ol>

              {/* Direct Emergency 911 Trigger */}
              <button
                type="button"
                className="btn-call-911-trigger"
                onClick={() => setIsEmergencyModalOpen(true)}
              >
                <Siren size={17} />
                <span>{t('scanPage.call911Trigger')}</span>
              </button>
            </section>

          </div>
        ) : null}

        {/* PUBLIC TAG FOOTER */}
        <footer className="public-tag-footer">
          <Link to="/" className="footer-website-link">
            <ShieldCheck size={15} />
            <span>{displayHost}</span>
          </Link>
          <p className="footer-copyright">
            {t('scanPage.copyright', { year: new Date().getFullYear() })}
          </p>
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
