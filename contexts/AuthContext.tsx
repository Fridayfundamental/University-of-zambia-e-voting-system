
import React, { createContext, useState, useContext, useMemo, useCallback, useEffect } from 'react';
import { User } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<User | null>;
  voterLogin: (studentId: string, passcode: string) => Promise<User | null>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = sessionStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (username: string, password: string): Promise<User | null> => {
    setLoading(true);
    try {
      // Admin-only login
      const loggedInUser = await api.login(username, password);
      if (loggedInUser) {
        setUser(loggedInUser);
        sessionStorage.setItem('user', JSON.stringify(loggedInUser));
        return loggedInUser;
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, []);
  
  const voterLogin = useCallback(async (studentId: string, passcode: string): Promise<User | null> => {
    setLoading(true);
    try {
      const loggedInVoter = await api.authenticateVoter(studentId, passcode);
      if (loggedInVoter) {
        setUser(loggedInVoter);
        sessionStorage.setItem('user', JSON.stringify(loggedInVoter));
        return loggedInVoter;
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    sessionStorage.removeItem('user');
  }, []);

  const value = useMemo(() => ({ user, loading, login, voterLogin, logout }), [user, loading, login, voterLogin, logout]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
