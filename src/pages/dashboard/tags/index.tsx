import { useState, useMemo, useEffect } from 'react';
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
  RefreshCw
} from 'lucide-react';
import { generateTagCode } from '../../../utils/tagUrl';
import { useDashboardContext } from '../context';
import { initialChildrenData } from '../mockData';
import TagsCard from './TagCard';
import TagTable from './TagTable';
import TagQrModal from './TagQrModal';
import TagScanSimulatorModal from './TagScanSimulatorModal';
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
  const { t } = useTranslation();
  const ctx = useDashboardContext();
  const childrenData = ctx?.childrenData || initialChildrenData;
  const onOpenActivation = propOpenActivation || ctx?.onOpenActivation;

  // Custom Hooks
  const { isAuthenticated } = useAuth();
  const { tags: apiTags, loading, error, createTag, updateTag, deleteTag } = useTags();
  const { children, createChild } = useChildren();

  // Local Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [tagCode, setTagCode] = useState(() => generateTagCode());
  const [childId, setChildId] = useState('');
  const [newChildName, setNewChildName] = useState('');
  const [adding, setAdding] = useState(false);

  // Default selected child
  useEffect(() => {
    if (children.length > 0 && !childId) {
      setChildId(String(children[0].id));
    } else if (children.length === 0 && !childId) {
      setChildId('__new__');
    }
  }, [children, childId]);

  // Add tag handler using custom hook
  const handleAddTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tagCode) return;

    setAdding(true);
    try {
      let targetChildId = childId;

      // If user chose to create a new child or has no children
      if ((targetChildId === '__new__' || !targetChildId) && newChildName.trim()) {
        const createdChild = await createChild(newChildName.trim());
        if (createdChild?.id) {
          targetChildId = String(createdChild.id);
        } else {
          alert(t('dashTags.errors.createChildFailed'));
          setAdding(false);
          return;
        }
      }

      if (!targetChildId || targetChildId === '__new__') {
        alert(t('dashTags.errors.selectOrEnterChild'));
        setAdding(false);
        return;
      }

      const codeToUse = tagCode.trim() || generateTagCode();
      await createTag(codeToUse, Number(targetChildId));
      setShowAddForm(false);
      setTagCode(generateTagCode());
      setNewChildName('');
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
  const [selectedSimulateTag, setSelectedSimulateTag] = useState<TagWithChild | null>(null);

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
          onClick={() => setShowAddForm(prev => !prev)}
          title={t('dashTags.registerTitle')}
        >
          <Plus size={16} />
          <span>{showAddForm ? t('dashTags.closeForm') : t('dashTags.registerAnother')}</span>
        </button>
      </div>

      {error && <p style={{ color: 'red', marginBottom: 12 }}>{error}</p>}

      {/* ADD TAG FORM */}
      {showAddForm && (
        <div style={{
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: 14,
          padding: 24,
          marginBottom: 28,
          boxShadow: '0 4px 12px rgba(0,0,0,0.04)'
        }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, color: '#1e293b' }}>
            {t('dashTags.form.title')}
          </h3>
          <form onSubmit={handleAddTag} style={{ display: 'flex', gap: 16, alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 240px' }}>
              <label style={{ fontSize: 13, fontWeight: 500, display: 'block', marginBottom: 6, color: '#475569' }}>
                {t('dashTags.form.tagCodeLabel')}
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  className="input-field"
                  placeholder="16-digit tag ID"
                  value={tagCode}
                  onChange={e => setTagCode(e.target.value)}
                  required
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid #cbd5e1', fontFamily: 'monospace' }}
                />
                <button
                  type="button"
                  onClick={() => setTagCode(generateTagCode())}
                  title="Generate new 16-digit ID"
                  style={{
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid #cbd5e1',
                    background: '#f8fafc',
                    color: '#475569',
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
            
            <div style={{ flex: '1 1 220px' }}>
              <label style={{ fontSize: 13, fontWeight: 500, display: 'block', marginBottom: 6, color: '#475569' }}>
                {t('dashTags.form.assignToChild')}
              </label>
              {children.length > 0 ? (
                <>
                  <select
                    value={childId}
                    onChange={e => setChildId(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 8,
                      border: '1px solid #cbd5e1',
                      background: '#fff',
                      color: '#1e293b',
                      fontSize: 14,
                      outline: 'none'
                    }}
                  >
                    {children.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                    <option value="__new__">{t('dashTags.form.registerNewChildOption')}</option>
                  </select>

                  {childId === '__new__' && (
                    <input
                      placeholder={t('dashTags.form.newChildPlaceholder')}
                      value={newChildName}
                      onChange={e => setNewChildName(e.target.value)}
                      required
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 8,
                        border: '1px solid #cbd5e1',
                        marginTop: 8
                      }}
                    />
                  )}
                </>
              ) : (
                <input
                  placeholder={t('dashTags.form.childNamePlaceholder')}
                  value={newChildName}
                  onChange={e => setNewChildName(e.target.value)}
                  required
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid #cbd5e1' }}
                />
              )}
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="submit"
                className="btn-primary"
                disabled={adding}
                style={{ height: 42, padding: '0 20px', borderRadius: 8 }}
              >
                {adding ? t('dashTags.form.saving') : t('dashTags.form.saveTag')}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowAddForm(false)}
                style={{ height: 42, padding: '0 18px', borderRadius: 8, background: '#f1f5f9', border: 'none', color: '#64748b' }}
              >
                {t('dashTags.form.cancel')}
              </button>
            </div>
          </form>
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
              onSimulateScan={(t) => setSelectedSimulateTag({ ...t, childName: tag.childName, childAvatar: tag.childAvatar })}
              onDelete={handleDelete}
              onToggleActive={handleToggleActive}
            />
          ))}
        </div>
      ) : (
        <TagTable 
          tags={filteredTags}
          onInspectQr={(t) => setSelectedInspectTag(filteredTags.find((item) => item.id === t.id) || null)}
          onSimulateScan={(t) => setSelectedSimulateTag(filteredTags.find((item) => item.id === t.id) || null)}
        />
      )}

      {/* 5. INTERACTIVE QR INSPECT MODAL */}
      {selectedInspectTag && (
        <TagQrModal 
          tag={selectedInspectTag}
          childName={selectedInspectTag.childName}
          childAvatar={selectedInspectTag.childAvatar}
          onClose={() => setSelectedInspectTag(null)}
          onSimulateScan={(t) => setSelectedSimulateTag({ ...t, childName: selectedInspectTag.childName, childAvatar: selectedInspectTag.childAvatar })}
        />
      )}

      {/* 6. INTERACTIVE SCAN SIMULATOR MODAL */}
      {selectedSimulateTag && (
        <TagScanSimulatorModal 
          tag={selectedSimulateTag}
          childName={selectedSimulateTag.childName}
          childAvatar={selectedSimulateTag.childAvatar}
          onClose={() => setSelectedSimulateTag(null)}
        />
      )}
    </div>
  );
}
