import { useState, useMemo, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  Plus, 
  LayoutGrid, 
  Table2, 
  Search, 
  X, 
  Tag as TagIcon, 
  ShieldCheck, 
  Activity, 
  Zap,
  Loader2,
  RefreshCw,
  ChevronDown,
  Check,
  QrCode,
  Radio,
  Droplets
} from 'lucide-react';
import { generateTagCode } from '../../../utils/tagUrl';
import { useDashboardContext } from '../context';
import { initialChildrenData } from '../mockData';
import TagsCard from './TagCard';
import TagTable from './TagTable';
import TagQrModal from './TagQrModal';
import { type TagWithChild } from './tagUtils';
import { useAuth } from '../../../context/AuthContext';
import { useTags } from '../../../hooks/useTags';
import { useChildren } from '../../../hooks/useChildren';
import '@styles/pages/tags.scss';

type LayoutMode = 'grid' | 'table';
type SortOption = 'recent' | 'scans-desc' | 'id-asc' | 'type-asc';

interface TagsPageProps {
  onBackToLanding?: () => void;
  onOpenActivation?: () => void;
}

export default function TagsPage({ onOpenActivation: propOpenActivation }: TagsPageProps) {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const ctx = useDashboardContext();
  const childrenData = ctx?.childrenData || initialChildrenData;
  const onOpenActivation = propOpenActivation || ctx?.onOpenActivation;

  // Custom Hooks
  const { isAuthenticated } = useAuth();
  const { tags: apiTags, loading, error, createTag, updateTag, deleteTag } = useTags();
  const { children } = useChildren();

  // Local Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [tagCode, setTagCode] = useState(() => generateTagCode());
  const [childId, setChildId] = useState('');
  const [childDropdownOpen, setChildDropdownOpen] = useState(false);
  const childDropdownRef = useRef<HTMLDivElement>(null);
  const [selectedTechs, setSelectedTechs] = useState<string[]>(['QR', 'NFC', 'IP68', '0-BATT']);
  const [adding, setAdding] = useState(false);

  const TECH_OPTIONS = [
    { id: 'QR', labelEn: 'QR Code', labelAr: 'رمز QR', icon: QrCode, color: '#582be8' },
    { id: 'NFC', labelEn: 'Passive NFC', labelAr: 'NFC لاسلكي', icon: Radio, color: '#7c3aed' },
    { id: 'IP68', labelEn: 'IP68 Waterproof', labelAr: 'مقاوم للماء IP68', icon: Droplets, color: '#0d9488' },
    { id: '0-BATT', labelEn: 'Zero Battery', labelAr: 'بدون بطارية', icon: Zap, color: '#d97706' },
  ] as const;

  const toggleTech = (techId: string) => {
    setSelectedTechs((prev) =>
      prev.includes(techId) ? prev.filter((item) => item !== techId) : [...prev, techId]
    );
  };

  // Default selected child
  useEffect(() => {
    if (children.length > 0 && !children.some((c) => String(c.id) === childId)) {
      setChildId(String(children[0].id));
    } else if (children.length === 0) {
      setChildId('');
    }
  }, [children, childId]);

  // Close custom child dropdown on outside click
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (childDropdownRef.current && !childDropdownRef.current.contains(e.target as Node)) {
        setChildDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const getChildAgeLabel = (dob?: string) => {
    if (!dob) return '';
    const birth = new Date(dob);
    if (Number.isNaN(birth.getTime())) return '';
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    if (age < 0) return '';
    return isArabic ? `${age} سنوات` : `${age} yrs`;
  };

  const selectedChildOption = children.find((c) => String(c.id) === childId) || null;

  // Add tag handler using custom hook
  const handleAddTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tagCode || !childId) return;

    setAdding(true);
    try {
      await createTag(tagCode, Number(childId), selectedTechs);
      setShowAddForm(false);
      setChildDropdownOpen(false);
      setTagCode(generateTagCode());
      setSelectedTechs(['QR', 'NFC', 'IP68', '0-BATT']);
    } catch (err: any) {
      alert(err.message || t('dashTags.errors.addTagFailed'));
    } finally {
      setAdding(false);
    }
  };

  // Delete tag handler using custom hook
  const handleDelete = async (id: number | string) => {
    if (!confirm(t('dashTags.confirmDelete'))) return;
    try {
      await deleteTag(id);
    } catch (err: any) {
      alert(err.message || t('dashTags.errors.deleteTagFailed'));
    }
  };

  // Toggle active tag handler using custom hook
  const handleToggleActive = async (id: number | string, isActive: boolean) => {
    try {
      await updateTag(id, { isActive });
    } catch (err: any) {
      alert(err.message || t('dashTags.errors.updateTagFailed'));
    }
  };

  // Layout mode state
  const [layoutMode, setLayoutMode] = useState<LayoutMode>(() => {
    try {
      const saved = localStorage.getItem('kidditag_tags_layout_mode');
      return saved === 'table' ? 'table' : 'grid';
    } catch {
      return 'grid';
    }
  });

  const handleSetLayoutMode = (mode: LayoutMode) => {
    setLayoutMode(mode);
    try {
      localStorage.setItem('kidditag_tags_layout_mode', mode);
    } catch {
      // ignore
    }
  };

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [childFilter, setChildFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('recent');

  // Modals state
  const [selectedInspectTag, setSelectedInspectTag] = useState<TagWithChild | null>(null);

  // Compile all tags with child metadata (prefer real API tags when authenticated, fallback to mock only if guest)
  const allTagsWithChild: (TagWithChild & { apiId?: number })[] = useMemo(() => {
    if (isAuthenticated) {
      return apiTags.map((tag) => {
        const latestScan = tag.lastScan || tag.scans?.[0] || null;
        const scansCount = tag.scansCount ?? tag._count?.scans ?? (latestScan ? 1 : 0);
        const locationLabel = latestScan
          ? (latestScan.locationName?.trim() || `${latestScan.latitude.toFixed(4)}, ${latestScan.longitude.toFixed(4)}`)
          : t('dashTags.defaultLocation');
        const lastScanLabel = latestScan
          ? new Date(latestScan.createdAt).toLocaleString([], {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })
          : new Date(tag.createdAt).toLocaleDateString();

        return {
          id: tag.tagCode,
          apiId: tag.id,
          type: t('dashTags.defaultType'),
          color: t('dashTags.defaultColor'),
          status: tag.isActive ? 'Active' : 'Inactive',
          scans: scansCount,
          lastScan: lastScanLabel,
          location: locationLabel,
          latitude: latestScan?.latitude ?? null,
          longitude: latestScan?.longitude ?? null,
          technologies: tag.technologies
            ? tag.technologies.split(',').map((s) => s.trim()).filter(Boolean)
            : ['NFC', 'IP68', '0-BATT'],
          childName: tag.child?.name || t('dashTags.defaultChildName'),
          childAvatar: '👧',
        };
      });
    }

    const list: TagWithChild[] = [];
    Object.values(childrenData).forEach((child) => {
      child.tags.forEach((tag) => {
        list.push({
          ...tag,
          childName: child.name,
          childAvatar: child.avatar,
        });
      });
    });
    return list;
  }, [apiTags, childrenData, isAuthenticated, t]);

  // Filtered & Sorted Tags
  const filteredTags = useMemo(() => {
    return allTagsWithChild
      .filter((tag) => {
        // Child filter
        if (childFilter !== 'all') {
          if (tag.childName.toLowerCase() !== childFilter.toLowerCase()) {
            return false;
          }
        }

        // Status filter
        if (statusFilter !== 'all' && tag.status.toLowerCase() !== statusFilter.toLowerCase()) {
          return false;
        }

        // Search query filter
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchesId = tag.id.toLowerCase().includes(q);
          const matchesType = tag.type.toLowerCase().includes(q);
          const matchesColor = tag.color.toLowerCase().includes(q);
          const matchesLocation = (tag.location || '').toLowerCase().includes(q);
          const matchesChild = tag.childName.toLowerCase().includes(q);
          if (!matchesId && !matchesType && !matchesColor && !matchesLocation && !matchesChild) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'scans-desc') {
          return b.scans - a.scans;
        }
        if (sortBy === 'id-asc') {
          return a.id.localeCompare(b.id);
        }
        if (sortBy === 'type-asc') {
          return a.type.localeCompare(b.type);
        }
        return 0;
      });
  }, [allTagsWithChild, childFilter, statusFilter, searchQuery, sortBy]);

  // Overall metric statistics
  const totalTagsCount = allTagsWithChild.length;
  const activeTagsCount = allTagsWithChild.filter((t) => t.status === 'Active').length;
  const totalScansCount = allTagsWithChild.reduce((acc, t) => acc + (t.scans || 0), 0);

  const resetFilters = () => {
    setSearchQuery('');
    setChildFilter('all');
    setStatusFilter('all');
    setSortBy('recent');
  };

  return (
    <div className="dash-view-container">
      {/* 1. HEADER ROW: TITLE & ACTION */}
      <div className="dash-section-headline-row">
        <div>
          <h2 className="dash-section-h2">{t('dashTags.title', { count: allTagsWithChild.length })}</h2>
          <p className="dash-card-sub">
            {t('dashTags.subtitle')}
          </p>
        </div>
        <button
          className="btn-primary"
          onClick={() => {
            setTagCode(generateTagCode());
            setShowAddForm(true);
          }}
          title={t('dashTags.registerTitle')}
        >
          <Plus size={16} />
          <span>{t('dashTags.registerAnother')}</span>
        </button>
      </div>

      {error && <p style={{ color: 'red', marginBottom: 12 }}>{error}</p>}

      {/* REGISTER NEW TAG MODAL */}
      {showAddForm && (
        <div
          className="modal-overlay"
          onClick={() => setShowAddForm(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="modal-content-card"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: 480, width: '100%', padding: 26, borderRadius: 20 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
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
                  <TagIcon size={18} />
                </div>
                <h3 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 700, color: '#140d3a' }}>
                  {t('dashTags.form.title')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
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

            <form onSubmit={handleAddTag} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ fontSize: '0.84rem', fontWeight: 600, display: 'block', marginBottom: 6, color: '#140d3a' }}>
                  {t('dashTags.form.tagCodeLabel')}
                </label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    className="input-field"
                    value={tagCode}
                    readOnly
                    aria-readonly="true"
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 10,
                      border: '1px solid #e7e2f5',
                      background: '#f8f7fc',
                      color: '#140d3a',
                      fontFamily: 'monospace',
                      fontWeight: 700,
                      fontSize: '0.94rem',
                      letterSpacing: '0.04em',
                      cursor: 'default',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setTagCode(generateTagCode())}
                    title={isArabic ? 'توليد رمز جديد' : 'Generate new 16-digit ID'}
                    aria-label={isArabic ? 'توليد رمز جديد' : 'Generate new 16-digit ID'}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: '1px solid #e4d8ff',
                      background: '#f4f0ff',
                      color: '#582be8',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <RefreshCw size={15} />
                  </button>
                </div>
              </div>

              <div ref={childDropdownRef} style={{ position: 'relative' }}>
                <label style={{ fontSize: '0.84rem', fontWeight: 600, display: 'block', marginBottom: 6, color: '#140d3a' }}>
                  {t('dashTags.form.assignToChild')}
                </label>
                {children.length > 0 ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setChildDropdownOpen((prev) => !prev)}
                      aria-haspopup="listbox"
                      aria-expanded={childDropdownOpen}
                      style={{
                        width: '100%',
                        padding: '9px 12px',
                        borderRadius: 12,
                        border: childDropdownOpen ? '1.5px solid #582be8' : '1px solid #e7e2f5',
                        background: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        cursor: 'pointer',
                        textAlign: 'start',
                      }}
                    >
                      {selectedChildOption ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                          {selectedChildOption.photoUrl ? (
                            <img
                              src={selectedChildOption.photoUrl}
                              alt={selectedChildOption.name}
                              style={{
                                width: 34,
                                height: 34,
                                borderRadius: '50%',
                                objectFit: 'cover',
                                border: '1.5px solid #e4d8ff',
                                flexShrink: 0,
                              }}
                            />
                          ) : (
                            <span
                              style={{
                                width: 34,
                                height: 34,
                                borderRadius: '50%',
                                background: '#f4f0ff',
                                color: '#582be8',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 800,
                                fontSize: '0.86rem',
                                flexShrink: 0,
                              }}
                            >
                              {selectedChildOption.name.charAt(0).toUpperCase()}
                            </span>
                          )}
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#140d3a', lineHeight: 1.2 }}>
                              {selectedChildOption.name}
                            </div>
                            {getChildAgeLabel(selectedChildOption.dateOfBirth) && (
                              <div style={{ fontSize: '0.75rem', color: '#8d89a5', marginTop: 2 }}>
                                {getChildAgeLabel(selectedChildOption.dateOfBirth)}
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <span style={{ color: '#8d89a5', fontSize: '0.88rem' }}>
                          {isArabic ? 'اختر طفلاً...' : 'Select a child...'}
                        </span>
                      )}
                      <ChevronDown
                        size={16}
                        style={{
                          color: '#8d89a5',
                          flexShrink: 0,
                          transform: childDropdownOpen ? 'rotate(180deg)' : 'none',
                          transition: 'transform 0.15s ease',
                        }}
                      />
                    </button>

                    {childDropdownOpen && (
                      <div
                        role="listbox"
                        style={{
                          position: 'absolute',
                          top: 'calc(100% + 6px)',
                          left: 0,
                          right: 0,
                          background: '#ffffff',
                          border: '1px solid #e7e2f5',
                          borderRadius: 14,
                          boxShadow: '0 14px 34px rgba(20, 13, 58, 0.14)',
                          padding: 6,
                          maxHeight: 220,
                          overflowY: 'auto',
                          zIndex: 50,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 3,
                        }}
                      >
                        {children.map((c) => {
                          const isSelected = String(c.id) === childId;
                          const ageLabel = getChildAgeLabel(c.dateOfBirth);
                          return (
                            <button
                              key={c.id}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onClick={() => {
                                setChildId(String(c.id));
                                setChildDropdownOpen(false);
                              }}
                              style={{
                                width: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 10,
                                padding: '8px 10px',
                                borderRadius: 10,
                                border: 'none',
                                background: isSelected ? '#f4f0ff' : 'transparent',
                                cursor: 'pointer',
                                textAlign: 'start',
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                                {c.photoUrl ? (
                                  <img
                                    src={c.photoUrl}
                                    alt={c.name}
                                    style={{
                                      width: 34,
                                      height: 34,
                                      borderRadius: '50%',
                                      objectFit: 'cover',
                                      border: '1.5px solid #e4d8ff',
                                      flexShrink: 0,
                                    }}
                                  />
                                ) : (
                                  <span
                                    style={{
                                      width: 34,
                                      height: 34,
                                      borderRadius: '50%',
                                      background: '#f4f0ff',
                                      color: '#582be8',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      fontWeight: 800,
                                      fontSize: '0.86rem',
                                      flexShrink: 0,
                                    }}
                                  >
                                    {c.name.charAt(0).toUpperCase()}
                                  </span>
                                )}
                                <div style={{ minWidth: 0 }}>
                                  <div style={{ fontWeight: 700, fontSize: '0.88rem', color: isSelected ? '#582be8' : '#140d3a' }}>
                                    {c.name}
                                  </div>
                                  {ageLabel && (
                                    <div style={{ fontSize: '0.74rem', color: '#8d89a5' }}>
                                      {ageLabel}
                                    </div>
                                  )}
                                </div>
                              </div>
                              {isSelected && <Check size={15} style={{ color: '#582be8', flexShrink: 0 }} />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </>
                ) : (
                  <div
                    style={{
                      padding: '12px 14px',
                      borderRadius: 10,
                      background: '#faf9fe',
                      border: '1px solid #e7e2f5',
                      fontSize: '0.84rem',
                      color: '#595573',
                    }}
                  >
                    {isArabic ? 'يرجى إضافة ملف طفل أولاً من صفحة الأطفال. ' : 'Please add a child profile first from the Children page. '}
                    <Link to="/dashboard/children" style={{ color: '#582be8', fontWeight: 700 }}>
                      {isArabic ? 'الذهاب للأطفال' : 'Go to Children'}
                    </Link>
                  </div>
                )}
              </div>

              {/* Supported Technology Checkboxes */}
              <div>
                <label style={{ fontSize: '0.84rem', fontWeight: 600, display: 'block', marginBottom: 8, color: '#140d3a' }}>
                  {isArabic ? 'التقنيات المدعومة' : 'Supported Technology'}
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {TECH_OPTIONS.map((tech) => {
                    const Icon = tech.icon;
                    const checked = selectedTechs.includes(tech.id);
                    return (
                      <label
                        key={tech.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '9px 11px',
                          borderRadius: 10,
                          border: checked ? '1.5px solid #582be8' : '1px solid #e7e2f5',
                          background: checked ? '#f4f0ff' : '#ffffff',
                          color: checked ? '#140d3a' : '#595573',
                          fontSize: '0.82rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          userSelect: 'none',
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleTech(tech.id)}
                          style={{ accentColor: '#582be8', width: 15, height: 15, cursor: 'pointer' }}
                        />
                        <Icon size={14} style={{ color: tech.color, flexShrink: 0 }} />
                        <span>{isArabic ? tech.labelAr : tech.labelEn}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setShowAddForm(false);
                    setChildDropdownOpen(false);
                  }}
                >
                  {t('dashTags.form.cancel')}
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={adding || !childId}
                >
                  {adding && <Loader2 size={14} className="spin" />}
                  <span>{adding ? t('dashTags.form.saving') : t('dashTags.form.saveTag')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. SUMMARY METRICS RIBBON (4 KPI Cards) */}
      <div className="dash-tags-summary-ribbon">
        <div className="tags-summary-card">
          <div className="tags-summary-icon-box purple">
            <TagIcon size={22} />
          </div>
          <div className="tags-summary-meta">
            <span className="tags-summary-value">{totalTagsCount}</span>
            <span className="tags-summary-label">{t('dashTags.summary.totalTags')}</span>
          </div>
        </div>

        <div className="tags-summary-card">
          <div className="tags-summary-icon-box green">
            <ShieldCheck size={22} />
          </div>
          <div className="tags-summary-meta">
            <span className="tags-summary-value">{t('dashTags.summary.activeCount', { count: activeTagsCount })}</span>
            <span className="tags-summary-label">{t('dashTags.summary.protectedStatus')}</span>
          </div>
        </div>

        <div className="tags-summary-card">
          <div className="tags-summary-icon-box blue">
            <Activity size={22} />
          </div>
          <div className="tags-summary-meta">
            <span className="tags-summary-value">{totalScansCount}</span>
            <span className="tags-summary-label">{t('dashTags.summary.totalScans')}</span>
          </div>
        </div>

        <div className="tags-summary-card">
          <div className="tags-summary-icon-box amber">
            <Zap size={22} />
          </div>
          <div className="tags-summary-meta">
            <span className="tags-summary-value">{t('dashTags.summary.passiveNfc')}</span>
            <span className="tags-summary-label">{t('dashTags.summary.zeroBattery')}</span>
          </div>
        </div>
      </div>

      {/* 3. CONTROLS BAR: SEARCH, CHILD FILTER, STATUS, SORT & VIEW SWITCHER */}
      <div className="dash-tags-controls-bar">
        {/* Left Side: Search & Child Selection */}
        <div className="dash-tags-controls-left">
          <div className="tags-search-input-wrapper">
            <Search size={16} className="tags-search-icon" />
            <input 
              type="text"
              className="tags-search-input"
              placeholder={t('dashTags.controls.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button 
                className="tags-search-clear-btn" 
                onClick={() => setSearchQuery('')}
                title={t('dashTags.controls.clearSearch')}
                aria-label={t('dashTags.controls.clearSearch')}
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="tags-filter-pill-group">
            <button 
              type="button"
              className={`tags-filter-pill-btn ${childFilter === 'all' ? 'active' : ''}`}
              onClick={() => setChildFilter('all')}
            >
              <span>{t('dashTags.controls.allChildren')}</span>
              <span className="tags-filter-count-badge">{allTagsWithChild.length}</span>
            </button>

            {children.map(c => (
              <button 
                key={c.id}
                type="button"
                className={`tags-filter-pill-btn ${childFilter.toLowerCase() === c.name.toLowerCase() ? 'active' : ''}`}
                onClick={() => setChildFilter(c.name)}
              >
                <span>👧 {c.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right Side: Status Filter, Sort By & Layout Switcher */}
        <div className="dash-tags-controls-right">
          <div className="tags-select-wrapper">
            <select 
              className="tags-filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label={t('dashTags.controls.filterByStatus')}
            >
              <option value="all">{t('dashTags.controls.allStatus')}</option>
              <option value="active">{t('dashTags.controls.activeOnly')}</option>
              <option value="pending">{t('dashTags.controls.pendingOnly')}</option>
              <option value="inactive">{t('dashTags.controls.inactiveOnly')}</option>
            </select>
          </div>

          <div className="tags-select-wrapper">
            <select 
              className="tags-filter-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label={t('dashTags.controls.sortTags')}
            >
              <option value="recent">{t('dashTags.controls.sortRecent')}</option>
              <option value="scans-desc">{t('dashTags.controls.sortScans')}</option>
              <option value="id-asc">{t('dashTags.controls.sortId')}</option>
              <option value="type-asc">{t('dashTags.controls.sortType')}</option>
            </select>
          </div>

          <div className="tags-layout-switcher" role="radiogroup" aria-label={t('dashTags.controls.layoutMode')}>
            <button 
              type="button"
              role="radio"
              aria-checked={layoutMode === 'grid'}
              className={`tags-layout-btn ${layoutMode === 'grid' ? 'active' : ''}`}
              onClick={() => handleSetLayoutMode('grid')}
              title={t('dashTags.controls.gridTitle')}
            >
              <LayoutGrid size={15} />
              <span>{t('dashTags.controls.grid')}</span>
            </button>

            <button 
              type="button"
              role="radio"
              aria-checked={layoutMode === 'table'}
              className={`tags-layout-btn ${layoutMode === 'table' ? 'active' : ''}`}
              onClick={() => handleSetLayoutMode('table')}
              title={t('dashTags.controls.tableTitle')}
            >
              <Table2 size={15} />
              <span>{t('dashTags.controls.table')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4. MAIN VIEW CONTENT (GRID OR TABLE) */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
          <Loader2 size={32} className="spin" style={{ color: 'var(--brand-purple)' }} />
        </div>
      ) : filteredTags.length === 0 ? (
        <div className="tags-empty-state">
          <div className="tags-empty-icon-wrap">
            <TagIcon size={28} />
          </div>
          <h3 className="tags-empty-title">{t('dashTags.empty.title')}</h3>
          <p className="tags-empty-sub">
            {searchQuery 
              ? t('dashTags.empty.searchNoMatch', { query: searchQuery })
              : t('dashTags.empty.filterNoMatch')}
          </p>
          <button className="btn-secondary" onClick={resetFilters}>
            {t('dashTags.empty.resetFilters')}
          </button>
        </div>
      ) : layoutMode === 'grid' ? (
        <div className="dash-cards-grid-3">
          {filteredTags.map((tag) => (
            <TagsCard 
              key={tag.id} 
              tag={tag}
              childName={tag.childName}
              childAvatar={tag.childAvatar}
              onInspectQr={(t) => setSelectedInspectTag({ ...t, childName: tag.childName, childAvatar: tag.childAvatar })}
              onDelete={handleDelete}
              onToggleActive={handleToggleActive}
            />
          ))}
        </div>
      ) : (
        <TagTable 
          tags={filteredTags}
          onInspectQr={(t) => setSelectedInspectTag(filteredTags.find((item) => item.id === t.id) || null)}
        />
      )}

      {/* 5. INTERACTIVE QR INSPECT MODAL */}
      {selectedInspectTag && (
        <TagQrModal 
          tag={selectedInspectTag}
          childName={selectedInspectTag.childName}
          childAvatar={selectedInspectTag.childAvatar}
          onClose={() => setSelectedInspectTag(null)}
        />
      )}
    </div>
  );
}
