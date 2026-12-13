import { useState, useCallback, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export interface ContactItem {
  id: number;
  name: string;
  firstName?: string | null;
  lastName?: string | null;
  relationship?: string | null;
  phoneNumber: string;
  mobileNumber?: string | null;
  email?: string | null;
  whatsapp?: string | null;
  street?: string | null;
  city?: string | null;
  state?: string | null;
  postalCode?: string | null;
  country?: string | null;
  notes?: string | null;
  priority?: 'Primary' | 'Secondary' | 'Doctor' | 'Other';
  userId?: number | null;
  childId?: number | null;
  children?: Array<{ id: number; name: string; relationship?: string | null }>;
  createdAt?: string;
}

export interface ContactPayload {
  name: string;
  firstName?: string;
  lastName?: string;
  relationship?: string;
  phoneNumber: string;
  mobileNumber?: string;
  email?: string;
  whatsapp?: string;
  street?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  notes?: string;
  priority?: string;
}

export interface ChildContactLinkPayload {
  contactId: number;
  relationship?: string;
}

export const useContacts = (initialChildId?: number) => {
  const { isAuthenticated } = useAuth();
  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchContacts = useCallback(async (childId?: number) => {
    if (!isAuthenticated) {
      setContacts([]);
      return;
    }

    const targetChildId = childId ?? initialChildId;
    const endpoint = targetChildId ? `/contacts/child/${targetChildId}` : '/contacts';

    try {
      setLoading(true);
      setError(null);
      const res = await api.get(endpoint);
      const data = res.data;
      const list = Array.isArray(data) ? data : (data?.data || []);
      setContacts(list);
    } catch (err: any) {
      setError(err.message || 'Failed to load emergency contacts');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, initialChildId]);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  const createContact = useCallback(async (data: ContactPayload) => {
    try {
      setError(null);
      const res = await api.post('/contacts', data);
      const created = res.data?.data || res.data;
      await fetchContacts();
      return created;
    } catch (err: any) {
      throw new Error(err.message || 'Failed to add contact');
    }
  }, [fetchContacts]);

  const addContact = useCallback(async (childId: number, data: ContactPayload) => {
    try {
      setError(null);
      const res = await api.post(`/contacts/child/${childId}`, data);
      const created = res.data?.data || res.data;
      await fetchContacts(childId);
      return created;
    } catch (err: any) {
      throw new Error(err.message || 'Failed to add contact');
    }
  }, [fetchContacts]);

  const updateContact = useCallback(async (
    contactId: number,
    data: Partial<ContactPayload>,
    childId?: number
  ) => {
    try {
      setError(null);
      const res = await api.put(`/contacts/${contactId}`, data);
      const updated = res.data?.data || res.data;
      await fetchContacts(childId);
      return updated;
    } catch (err: any) {
      throw new Error(err.message || 'Failed to update contact');
    }
  }, [fetchContacts]);

  const deleteContact = useCallback(async (contactId: number, childId?: number) => {
    try {
      setError(null);
      await api.delete(`/contacts/${contactId}`);
      await fetchContacts(childId);
    } catch (err: any) {
      throw new Error(err.message || 'Failed to delete contact');
    }
  }, [fetchContacts]);

  const syncChildContacts = useCallback(async (childId: number, contactsPayload: ChildContactLinkPayload[]) => {
    try {
      setError(null);
      const res = await api.put(`/contacts/child/${childId}/links`, { contacts: contactsPayload });
      await fetchContacts();
      return res.data?.data || res.data;
    } catch (err: any) {
      throw new Error(err.message || 'Failed to link contacts');
    }
  }, [fetchContacts]);

  return {
    contacts,
    loading,
    error,
    fetchContacts,
    createContact,
    addContact,
    updateContact,
    deleteContact,
    syncChildContacts,
  };
};
