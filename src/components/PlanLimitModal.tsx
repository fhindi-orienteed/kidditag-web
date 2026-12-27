import { ArrowRight, CheckCircle2, Sparkles, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { PlanId } from '../hooks/useBilling';
import { getLanguageOption } from '../utils/i18nRouting';

export type PlanResourceType = 'children' | 'tags' | 'contacts';

export const PLAN_LIMITS: Record<PlanId, Record<PlanResourceType, number | null>> = {
  free: { children: 1, tags: 1, contacts: 2 },
  family: { children: 10, tags: 10, contacts: 20 },
  advance: { children: null, tags: null, contacts: null },
};

export function getPlanLimit(plan: PlanId | undefined, resource: PlanResourceType): number | null {
  const key: PlanId = plan && plan in PLAN_LIMITS ? plan : 'free';
  return PLAN_LIMITS[key][resource];
}

export function isAtPlanLimit(
  plan: PlanId | undefined,
  resource: PlanResourceType,
  currentCount: number
): boolean {
  const limit = getPlanLimit(plan, resource);
  return limit !== null && currentCount >= limit;
}

interface PlanLimitModalProps {
  open: boolean;
  onClose: () => void;
  plan: PlanId;
  resource: PlanResourceType;
  currentCount: number;
  maxAllowed: number;
}

export default function PlanLimitModal({
  open,
  onClose,
  plan,
  resource,
  currentCount,
  maxAllowed,
}: PlanLimitModalProps) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const activeLang = getLanguageOption(i18n.resolvedLanguage || i18n.language).code;

  if (!open) return null;

  const planName = t(`dashboard.planNames.${plan}`, { defaultValue: plan });
  const resourceName = t(`planLimit.resources.${resource}`);
  const recommendedPlanTitle =
    plan === 'free' ? t('planLimit.upgradeFamilyTitle') : t('planLimit.upgradeAdvanceTitle');
  const recommendedPlanDesc =
    plan === 'free' ? t('planLimit.upgradeFamilyDesc') : t('planLimit.upgradeAdvanceDesc');

  const handleUpgrade = () => {
    onClose();
    navigate(`/${activeLang}/dashboard/settings?tab=plan`);
  };

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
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
          maxWidth: 460,
          background: '#ffffff',
          borderRadius: 22,
          padding: 28,
          boxShadow: '0 24px 60px rgba(20, 13, 58, 0.24)',
          border: '1px solid #e7e2f5',
          position: 'relative',
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t('dashboard.cancel')}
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
            width: 54,
            height: 54,
            borderRadius: 16,
            background: 'linear-gradient(135deg, #f4f0ff 0%, #e9e0ff 100%)',
            border: '1px solid #ddd6fe',
            color: '#582be8',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 16,
          }}
        >
          <Sparkles size={26} />
        </div>

        <h3
          style={{
            margin: '0 0 8px',
            fontSize: '1.28rem',
            fontWeight: 800,
            color: '#140d3a',
          }}
        >
          {t('planLimit.title')}
        </h3>

        <p
          style={{
            margin: '0 0 18px',
            fontSize: '0.92rem',
            color: '#595573',
            lineHeight: 1.55,
          }}
        >
          {t('planLimit.message', {
            current: currentCount,
            max: maxAllowed,
            resource: resourceName,
            plan: planName,
          })}
        </p>

        {/* Usage Pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 14px',
            borderRadius: 12,
            background: '#fff5f5',
            border: '1px solid #fed7d7',
            marginBottom: 16,
            fontSize: '0.84rem',
            fontWeight: 700,
            color: '#c53030',
          }}
        >
          <span>{resourceName}</span>
          <span>
            {currentCount} / {maxAllowed}
          </span>
        </div>

        {/* Upgrade Highlight Box */}
        <div
          style={{
            padding: '14px 16px',
            borderRadius: 14,
            background: 'linear-gradient(135deg, #f7f4ff 0%, #effcf6 100%)',
            border: '1px solid #e4d8ff',
            marginBottom: 22,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: '0.9rem',
              fontWeight: 800,
              color: '#140d3a',
              marginBottom: 4,
            }}
          >
            <CheckCircle2 size={16} color="#0ea76b" />
            <span>{recommendedPlanTitle}</span>
          </div>
          <p
            style={{
              margin: 0,
              fontSize: '0.82rem',
              color: '#595573',
              lineHeight: 1.45,
            }}
          >
            {recommendedPlanDesc}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            onClick={onClose}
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
            {t('planLimit.laterBtn')}
          </button>

          <button
            type="button"
            onClick={handleUpgrade}
            className="btn-primary"
            style={{
              flex: 1.4,
              height: 44,
              borderRadius: 12,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 7,
              fontSize: '0.88rem',
              fontWeight: 700,
            }}
          >
            <span>{t('planLimit.upgradeBtn')}</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
