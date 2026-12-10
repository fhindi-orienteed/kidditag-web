import { useState } from 'react';
import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

interface PricingProps {
  onOpenActivation?: () => void;
}

export default function Pricing(_props: PricingProps) {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const { t } = useTranslation();
  const navigate = useNavigate();

  const freeFeatures = t('pricingDetails.explorerFeatures', { returnObjects: true }) as string[];
  const familyFeatures = t('pricingDetails.familyFeatures', { returnObjects: true }) as string[];
  const advanceFeatures = t('pricingDetails.advanceFeatures', { returnObjects: true }) as string[];

  return (
    <section className="pricing-section" id="pricing">
      <div className="container">
        {/* Header */}
        <div className="section-header">
          <h2 className="section-title">{t('pricing.title')}</h2>
          <p className="section-desc">{t('pricing.desc')}</p>
        </div>

        {/* Billing Cycle Toggle */}
        <div className="billing-toggle-wrapper">
          <div className="billing-toggle-container">
            <button
              className={`billing-toggle-btn ${billingCycle === 'monthly' ? 'active' : ''}`}
              onClick={() => setBillingCycle('monthly')}
            >
              {t('pricing.monthly')}
            </button>
            <button
              className={`billing-toggle-btn ${billingCycle === 'yearly' ? 'active' : ''}`}
              onClick={() => setBillingCycle('yearly')}
            >
              {t('pricing.yearly')}{' '}
              <span className="badge-save" style={{ marginInlineStart: 6 }}>
                {t('pricing.savePercent')}
              </span>
            </button>
          </div>
        </div>

        {/* Pricing Cards (3 Plans: Free, Family, Advance) */}
        <div className="pricing-grid">
          {/* Plan 1: Free */}
          <div className="pricing-card">
            <h3 className="pricing-plan-name">{t('pricing.explorer.name')}</h3>
            <p className="pricing-plan-desc">{t('pricing.explorer.desc')}</p>

            <div className="pricing-price-row">
              <span className="price-amount">{t('pricingDetails.freeLabel')}</span>
              <span className="price-period" style={{ marginInlineStart: 8 }}>
                {t('pricing.foreverWithTag')}
              </span>
            </div>

            <button
              className="btn-secondary pricing-cta-btn"
              onClick={() => navigate('/auth/register')}
              id="plan-free-btn"
            >
              {t('pricing.getStarted')}
            </button>

            <ul className="pricing-features-list">
              {Array.isArray(freeFeatures) &&
                freeFeatures.map((feat, idx) => (
                  <li key={idx} className="pricing-feature-item">
                    <Check size={18} />
                    <span dangerouslySetInnerHTML={{ __html: feat }} />
                  </li>
                ))}
            </ul>
          </div>

          {/* Plan 2: Family (Featured) */}
          <div className="pricing-card featured">
            <span className="featured-badge-top">{t('pricingDetails.bestValue')}</span>
            <h3 className="pricing-plan-name">{t('pricingDetails.familyCareName')}</h3>
            <p className="pricing-plan-desc">{t('pricingDetails.familyCareDesc')}</p>

            <div className="pricing-price-row">
              <span className="price-currency">$</span>
              <span className="price-amount">{billingCycle === 'monthly' ? '1.99' : '19.99'}</span>
              <span className="price-period">
                {billingCycle === 'monthly'
                  ? t('pricing.perMonth')
                  : t('pricingDetails.perYearBilled')}
              </span>
            </div>

            <button
              className="btn-primary pricing-cta-btn"
              onClick={() => navigate('/auth/register')}
              id="plan-family-btn"
            >
              {t('pricing.getStarted')}
            </button>

            <ul className="pricing-features-list">
              {Array.isArray(familyFeatures) &&
                familyFeatures.map((feat, idx) => (
                  <li key={idx} className="pricing-feature-item">
                    <Check size={18} />
                    <span dangerouslySetInnerHTML={{ __html: feat }} />
                  </li>
                ))}
            </ul>
          </div>

          {/* Plan 3: Advance (Schools & Commercial) */}
          <div className="pricing-card">
            <h3 className="pricing-plan-name">{t('pricingDetails.advanceName')}</h3>
            <p className="pricing-plan-desc">{t('pricingDetails.advanceDesc')}</p>

            <div className="pricing-price-row">
              <span className="price-currency">$</span>
              <span className="price-amount">{billingCycle === 'monthly' ? '9.99' : '99.99'}</span>
              <span className="price-period">
                {billingCycle === 'monthly'
                  ? t('pricing.perMonth')
                  : t('pricingDetails.perYearBilled')}
              </span>
            </div>

            <button
              className="btn-secondary pricing-cta-btn"
              onClick={() => navigate('/auth/register')}
              id="plan-advance-btn"
            >
              {t('pricing.getStarted')}
            </button>

            <ul className="pricing-features-list">
              {Array.isArray(advanceFeatures) &&
                advanceFeatures.map((feat, idx) => (
                  <li key={idx} className="pricing-feature-item">
                    <Check size={18} />
                    <span dangerouslySetInnerHTML={{ __html: feat }} />
                  </li>
                ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
