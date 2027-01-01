import React, { createContext, useContext, useState } from 'react';
import { MY_ID, MockUser } from '@/stores/mockDataStore';

// TODO: Replace with a real sign-in when there is a backend. Until then, ask for a name only:
// a password box that checks nothing would invite people to type a real one.

interface MockAuthContextType {
  user: MockUser | null;
  isAuthenticated: boolean;
  enter: (displayName: string) => void;
  logout: () => void;
  updateProfile: (updates: Partial<MockUser>) => void;
}

const MockAuthContext = createContext<MockAuthContextType | undefined>(undefined);

const savedUser = (): MockUser | null => {
  try {
    return JSON.parse(localStorage.getItem('bytelink_user') || 'null');
  } catch {
    return null;
  }
};

export function MockAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<MockUser | null>(savedUser);

  const keep = (next: MockUser) => {
    setUser(next);
    localStorage.setItem('bytelink_user', JSON.stringify(next));
  };

  const enter = (displayName: string) =>
    keep({ user_id: MY_ID, display_name: displayName, university: '', major: '', skills: [] });

  const logout = () => {
    setUser(null);
    localStorage.removeItem('bytelink_user');
  };

  const updateProfile = (updates: Partial<MockUser>) => {
    if (user) keep({ ...user, ...updates });
  };

  return (
    <MockAuthContext.Provider value={{ user, isAuthenticated: !!user, enter, logout, updateProfile }}>
      {children}
    </MockAuthContext.Provider>
  );
}

export function useMockAuth() {
  const context = useContext(MockAuthContext);
  if (context === undefined) {
    throw new Error('useMockAuth must be used within a MockAuthProvider');
  }
  return context;
}
