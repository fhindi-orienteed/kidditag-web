import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export type PlanId = 'free' | 'family' | 'advance';
export type BillingCycle = 'monthly' | 'yearly';

export interface BillingStatus {
  accountId: number;
  plan: PlanId;
  billingCycle: BillingCycle;
  subscriptionStatus: string;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  hasActiveSubscription: boolean;
  hasPaddleCustomer: boolean;
  paddleEnv: 'sandbox' | 'production';
  paddleConfigured: boolean;
  prices: {
    family: { monthly: string; yearly: string };
    advance: { monthly: string; yearly: string };
  };
}

export function useBilling() {
  const { isAuthenticated } = useAuth();
  const [billing, setBilling] = useState<BillingStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBilling = useCallback(async () => {
    if (!isAuthenticated) {
      setBilling(null);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/billing/status');
      setBilling(res.data?.data || res.data || null);
    } catch (err: any) {
      setError(err.message || 'Failed to load billing status');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchBilling();
  }, [fetchBilling]);

  const switchPlan = useCallback(async (plan: PlanId, billingCycle: BillingCycle) => {
    const res = await api.post('/billing/switch-plan', { plan, billingCycle });
    const data = res.data?.data || res.data;
    if (!data?.requiresCheckout) {
      await fetchBilling();
    }
    return data as {
      requiresCheckout?: boolean;
      priceId?: string;
      accountId?: number;
      plan?: PlanId;
      billingCycle?: BillingCycle;
      cancelAtPeriodEnd?: boolean;
    };
  }, [fetchBilling]);

  const cancelSubscription = useCallback(async () => {
    const res = await api.post('/billing/cancel');
    await fetchBilling();
    return res.data?.data || res.data;
  }, [fetchBilling]);

  const openCustomerPortal = useCallback(async () => {
    const res = await api.post('/billing/portal-session');
    const data = res.data?.data || res.data;
    if (data?.url) {
      window.open(data.url, '_blank', 'noopener,noreferrer');
    }
    return data;
  }, []);

  return {
    billing,
    loading,
    error,
    fetchBilling,
    switchPlan,
    cancelSubscription,
    openCustomerPortal,
  };
}
