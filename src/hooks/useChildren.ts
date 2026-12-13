import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export interface ChildItem {
  id: number;
  name: string;
  firstName?: string | null;
  lastName?: string | null;
  dateOfBirth?: string;
  gender?: string | null;
  bloodType?: string | null;
  languages?: string | null;
  allergySeverity?: string | null;
  conditions?: string | null;
  emergencyInstructions?: string | null;
  medicalInfo?: string;
  allergies?: string;
  photoUrl?: string;
  tags?: any[];
  contacts?: Array<{
    id: number;
    name: string;
    relationship?: string | null;
    phoneNumber: string;
    priority?: string;
  }>;
}

export interface CreateChildPayload {
  name?: string;
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  gender?: string;
  bloodType?: string;
  languages?: string;
  allergySeverity?: string;
  conditions?: string;
  emergencyInstructions?: string;
  medicalInfo?: string;
  allergies?: string;
  photoUrl?: string;
}

export interface UpdateChildPayload {
  name?: string;
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  gender?: string;
  bloodType?: string;
  languages?: string;
  allergySeverity?: string;
  conditions?: string;
  emergencyInstructions?: string;
  photoUrl?: string;
  medicalInfo?: string;
  allergies?: string;
}

export const useChildren = () => {
  const { isAuthenticated } = useAuth();
  const [children, setChildren] = useState<ChildItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchChildren = useCallback(async () => {
    if (!isAuthenticated) {
      setChildren([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/children');
      const data = res.data;
      const list = Array.isArray(data) ? data : (data?.data || []);
      setChildren(list);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch children');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const createChild = useCallback(async (
    input: string | CreateChildPayload,
    dateOfBirth: string = '2020-01-01',
    photoUrl?: string
  ): Promise<ChildItem> => {
    try {
      const payload: CreateChildPayload =
        typeof input === 'string'
          ? { name: input, dateOfBirth, photoUrl }
          : {
              ...input,
              name: input.name || [input.firstName, input.lastName].filter(Boolean).join(' ').trim(),
              dateOfBirth: input.dateOfBirth || dateOfBirth,
            };

      const res = await api.post('/children', payload);
      const created = res.data?.data || res.data;
      await fetchChildren();
      return created;
    } catch (err: any) {
      throw new Error(err.message || 'Failed to create child');
    }
  }, [fetchChildren]);

  const updateChild = useCallback(async (id: number, data: UpdateChildPayload): Promise<ChildItem> => {
    try {
      const res = await api.put(`/children/${id}`, data);
      const updated = res.data?.data || res.data;
      await fetchChildren();
      return updated;
    } catch (err: any) {
      throw new Error(err.message || 'Failed to update child');
    }
  }, [fetchChildren]);

  const deleteChild = useCallback(async (id: number): Promise<void> => {
    try {
      await api.delete(`/children/${id}`);
      await fetchChildren();
    } catch (err: any) {
      throw new Error(err.message || 'Failed to delete child');
    }
  }, [fetchChildren]);

  useEffect(() => {
    fetchChildren();
  }, [fetchChildren]);

  return {
    children,
    loading,
    error,
    fetchChildren,
    createChild,
    updateChild,
    deleteChild,
  };
};

export default useChildren;
