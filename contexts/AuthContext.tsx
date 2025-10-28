'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AuthData, getAuthCookies, clearAuthCookies } from '@/lib/auth';

interface AuthContextType {
  authData: AuthData | null;
  setAuthData: (data: AuthData | null) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authData, setAuthDataState] = useState<AuthData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for saved authentication on mount
    const checkAuth = () => {
      try {
        const savedAuth = getAuthCookies();
        if (savedAuth && savedAuth.email && savedAuth.role && savedAuth.authToken) {
          console.log('Found saved auth:', savedAuth);
          setAuthDataState(savedAuth);
        } else {
          console.log('No valid auth found');
          setAuthDataState(null);
        }
      } catch (error) {
        console.error('Error checking auth:', error);
        setAuthDataState(null);
      } finally {
        setIsLoading(false);
      }
    };

    // Small delay to ensure cookies are available
    if (typeof window !== 'undefined') {
      setTimeout(checkAuth, 100);
    } else {
      setIsLoading(false);
    }
  }, []);

  const setAuthData = (data: AuthData | null) => {
    setAuthDataState(data);
  };

  const logout = () => {
    clearAuthCookies();
    setAuthDataState(null);
    // Force a page reload to restart the app flow
    window.location.reload();
  };

  const isAuthenticated = !!authData;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ authData, setAuthData, logout, isAuthenticated, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};