'use client';

import React, { useState, useEffect } from 'react';
import { SplashScreen } from '@/components/SplashScreen';
import { LoginForm } from '@/components/LoginForm';
import { OtpForm } from '@/components/OtpForm';
import { Dashboard } from '@/components/Dashboard';
import { useAuth } from '@/contexts/AuthContext';

type AppState = 'splash' | 'login' | 'otp' | 'dashboard';

export default function Home() {
  const [appState, setAppState] = useState<AppState>('splash');
  const [email, setEmail] = useState('');
  const { authData, setAuthData, isAuthenticated, isLoading } = useAuth();

  // Don't render anything while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  useEffect(() => {
    // If user is already authenticated, go directly to dashboard
    if (isAuthenticated && authData) {
      console.log('User is authenticated, going to dashboard');
      setAppState('dashboard');
    }
  }, [isAuthenticated, authData]);

  const handleSplashComplete = () => {
    if (isAuthenticated) {
      setAppState('dashboard');
    } else {
      setAppState('login');
    }
  };

  const handleLoginSuccess = (userEmail: string) => {
    setEmail(userEmail);
    setAppState('otp');
  };

  const handleOtpSuccess = (authData: { email: string; role: string; authToken: string }) => {
    setAuthData(authData);
    setAppState('dashboard');
  };

  const handleBackToLogin = () => {
    setAppState('login');
    setEmail('');
  };

  switch (appState) {
    case 'splash':
      return <SplashScreen onComplete={handleSplashComplete} />;
    
    case 'login':
      return <LoginForm onSuccess={handleLoginSuccess} />;
    
    case 'otp':
      return (
        <OtpForm
          email={email}
          onSuccess={handleOtpSuccess}
          onBack={handleBackToLogin}
        />
      );
    
    case 'dashboard':
      return <Dashboard />;
    
    default:
      return <SplashScreen onComplete={handleSplashComplete} />;
  }
}