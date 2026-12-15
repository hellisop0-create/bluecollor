import React from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { LoginPage } from './LoginPage';

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const mode = searchParams.get('mode');

  if (mode === 'register-pro') {
    return <Navigate to="/apply-pro" replace />;
  }
  if (mode === 'register-customer') {
    return <Navigate to="/register" replace />;
  }

  return <LoginPage />;
}
