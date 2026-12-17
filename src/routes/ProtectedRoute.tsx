import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types/marketplace';
import { CardSkeleton } from '../components/common/Feedback';

export function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}) {
  const { firebaseUser, effectiveRole, isAdmin, authReady, loadingProfile } = useAuth();
  const location = useLocation();

  if (!authReady || loadingProfile) {
    return (
      <div className="max-w-[960px] mx-auto px-4 py-12">
        <CardSkeleton rows={4} />
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const hasAccess =
      isAdmin || (effectiveRole !== null && effectiveRole !== 'admin' && allowedRoles.includes(effectiveRole));
    if (!hasAccess) {
      return <Navigate to="/" replace />;
    }
  }

  return <>{children}</>;
}
