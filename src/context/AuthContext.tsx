import React, { createContext, useContext, useState, useEffect, useMemo, type ReactNode } from 'react';
import type { User } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  displayName: string;
  initials: string;
  login: (token: string, user: User) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function isJwtExpired(jwt: string | null): boolean {
  if (!jwt) return true;
  try {
    const parts = jwt.split('.');
    if (parts.length !== 3) return false;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    if (typeof payload.exp !== 'number') return false;
    return payload.exp * 1000 <= Date.now();
  } catch {
    return false;
  }
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => {
    const saved = localStorage.getItem('token');
    if (saved && isJwtExpired(saved)) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return null;
    }
    return saved;
  });
  const [user, setUser] = useState<User | null>(() => {
    const savedToken = localStorage.getItem('token');
    if (!savedToken || isJwtExpired(savedToken)) return null;
    try {
      const saved = localStorage.getItem('user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const isAuthenticated = Boolean(token);

  const login = (newToken: string, newUser: User) => {
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  const updateUser = (updatedFields: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, ...updatedFields };
      localStorage.setItem('user', JSON.stringify(updated));
      return updated;
    });
  };

  // Compute clean display name
  const displayName = useMemo(() => {
    if (!user) return 'Sarah Sinclair';
    const fullFromParts = [user.firstName, user.lastName].filter(Boolean).join(' ').trim();
    if (fullFromParts) return fullFromParts;
    if (user.name) return user.name;
    const raw = user.userName || user.email || 'User';
    const cleaned = raw.includes('@') ? raw.split('@')[0] : raw;
    return cleaned.replace(/_/g, ' ').replace(/\./g, ' ');
  }, [user]);

  // Compute 2-character initials
  const initials = useMemo(() => {
    if (!displayName) return 'SS';
    const parts = displayName.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return displayName.slice(0, 2).toUpperCase();
  }, [displayName]);

  // Sync state if another tab modifies localStorage or if the session expires in this tab
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'token') {
        setToken(e.newValue);
      }
      if (e.key === 'user') {
        try {
          setUser(e.newValue ? JSON.parse(e.newValue) : null);
        } catch {
          setUser(null);
        }
      }
    };

    const handleSessionExpired = () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setToken(null);
      setUser(null);
    };

    const checkExpiryOnFocus = () => {
      const current = localStorage.getItem('token');
      if (current && isJwtExpired(current)) {
        handleSessionExpired();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('kidditag:session-expired', handleSessionExpired);
    window.addEventListener('focus', checkExpiryOnFocus);
    document.addEventListener('visibilitychange', checkExpiryOnFocus);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('kidditag:session-expired', handleSessionExpired);
      window.removeEventListener('focus', checkExpiryOnFocus);
      document.removeEventListener('visibilitychange', checkExpiryOnFocus);
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        displayName,
        initials,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
