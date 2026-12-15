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
  hasStripeCustomer: boolean;
  stripeConfigured: boolean;
  prices: {
    family: { monthly: string; yearly: string };
    advance: { monthly: string; yearly: string };
  };
}

export interface StripePaymentMethodItem {
  id: string;
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
  holderName: string;
  isDefault: boolean;
}

export function useBilling() {
  const { isAuthenticated } = useAuth();
  const [billing, setBilling] = useState<BillingStatus | null>(null);
  const [paymentMethods, setPaymentMethods] = useState<StripePaymentMethodItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [paymentMethodsLoading, setPaymentMethodsLoading] = useState(false);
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

  const fetchPaymentMethods = useCallback(async () => {
    if (!isAuthenticated) {
      setPaymentMethods([]);
      return;
    }
    try {
      setPaymentMethodsLoading(true);
      const res = await api.get('/billing/payment-methods');
      const list = res.data?.data || res.data || [];
      setPaymentMethods(Array.isArray(list) ? list : []);
    } catch {
      setPaymentMethods([]);
    } finally {
      setPaymentMethodsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchBilling();
    fetchPaymentMethods();
  }, [fetchBilling, fetchPaymentMethods]);

  const switchPlan = useCallback(async (plan: PlanId, billingCycle: BillingCycle) => {
    const res = await api.post('/billing/switch-plan', { plan, billingCycle });
    const data = res.data?.data || res.data;
    if (!data?.requiresCheckout) {
      await fetchBilling();
    }
    return data as {
      requiresCheckout?: boolean;
      checkoutUrl?: string;
      sessionId?: string;
      plan?: PlanId;
      billingCycle?: BillingCycle;
      cancelAtPeriodEnd?: boolean;
    };
  }, [fetchBilling]);

  const verifyCheckout = useCallback(async (sessionId?: string | null) => {
    try {
      setLoading(true);
      const res = await api.post('/billing/verify-checkout', {
        sessionId: sessionId || undefined,
      });
      const data = res.data?.data || res.data || null;
      if (data) {
        setBilling(data);
      }
      return data as BillingStatus | null;
    } catch {
      await fetchBilling();
      return null;
    } finally {
      setLoading(false);
    }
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
      window.location.href = data.url;
    }
    return data;
  }, []);

  const startAddCardSession = useCallback(async () => {
    const res = await api.post('/billing/setup-session');
    const data = res.data?.data || res.data;
    if (data?.url) {
      window.location.href = data.url;
    }
    return data;
  }, []);

  const setDefaultPaymentMethod = useCallback(async (id: string) => {
    await api.post(`/billing/payment-methods/${encodeURIComponent(id)}/default`);
    await fetchPaymentMethods();
  }, [fetchPaymentMethods]);

  const removePaymentMethod = useCallback(async (id: string) => {
    await api.delete(`/billing/payment-methods/${encodeURIComponent(id)}`);
    await fetchPaymentMethods();
  }, [fetchPaymentMethods]);

  return {
    billing,
    paymentMethods,
    loading,
    paymentMethodsLoading,
    error,
    fetchBilling,
    fetchPaymentMethods,
    switchPlan,
    verifyCheckout,
    cancelSubscription,
    openCustomerPortal,
    startAddCardSession,
    setDefaultPaymentMethod,
    removePaymentMethod,
  };
}
