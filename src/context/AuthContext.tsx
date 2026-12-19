import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '../services/firebase/config';
import {
  checkIsAdmin,
  ensureUserProfile,
  getUserProfile,
  logoutUser,
} from '../services/auth/authService';
import { getProfessionalProfile } from '../services/professionals/professionalService';
import { ProfessionalProfile, UserAccount, UserRole } from '../types/marketplace';

interface AuthContextValue {
  firebaseUser: User | null;
  userProfile: UserAccount | null;
  professionalProfile: ProfessionalProfile | null;
  isAdmin: boolean;
  effectiveRole: UserRole | null;
  authReady: boolean;
  loadingProfile: boolean;
  refreshProfile: () => Promise<void>;
  setPendingSignupRole: (role: 'customer' | 'professional') => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const PENDING_ROLE_KEY = 'blue_collor_pending_role';
const LAST_VERIFIED_ROLE_KEY = 'blue_collor_last_verified_role';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserAccount | null>(null);
  const [professionalProfile, setProfessionalProfile] = useState<ProfessionalProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const setPendingSignupRole = useCallback((role: 'customer' | 'professional') => {
    try {
      localStorage.setItem(PENDING_ROLE_KEY, role);
    } catch {
      // ignore
    }
  }, []);

  const loadUserDetails = useCallback(async (user: User | null) => {
    if (!user) {
      setUserProfile(null);
      setProfessionalProfile(null);
      setIsAdmin(false);
      setLoadingProfile(false);
      return;
    }

    setLoadingProfile(true);
    try {
      const adminStatus = await checkIsAdmin(user);
      setIsAdmin(adminStatus);

      let profile = await getUserProfile(user.uid);
      if (profile) {
        try {
          localStorage.removeItem(PENDING_ROLE_KEY);
        } catch {
          // ignore
        }
      }
      if (!profile && user.emailVerified) {
        let intendedRole: 'customer' | 'professional' | null = null;
        try {
          const saved = localStorage.getItem(PENDING_ROLE_KEY);
          if (saved === 'professional' || saved === 'customer') intendedRole = saved;
        } catch {
          // ignore
        }
        if (intendedRole) {
          await user.getIdToken(true);
          profile = await ensureUserProfile(user, { role: intendedRole });
          try {
            localStorage.removeItem(PENDING_ROLE_KEY);
          } catch {
            // ignore
          }
        }
      }
      setUserProfile(profile);
      try {
        if (profile?.role) {
          localStorage.setItem(LAST_VERIFIED_ROLE_KEY, profile.role);
        } else {
          localStorage.removeItem(LAST_VERIFIED_ROLE_KEY);
        }
      } catch {
        // ignore storage restrictions
      }

      if (profile?.role === 'professional' || !profile) {
        try {
          const pro = await getProfessionalProfile(user.uid);
          setProfessionalProfile(pro);
        } catch {
          setProfessionalProfile(null);
        }
      } else {
        setProfessionalProfile(null);
      }
    } catch (error) {
      console.error('Error loading user context:', error);
    } finally {
      setLoadingProfile(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      void loadUserDetails(user);
    });
    return unsub;
  }, [loadUserDetails]);

  const refreshProfile = useCallback(async () => {
    await loadUserDetails(auth.currentUser);
  }, [loadUserDetails]);

  const signOut = useCallback(async () => {
    await logoutUser();
    setUserProfile(null);
    setProfessionalProfile(null);
    setIsAdmin(false);
    try {
      localStorage.removeItem(LAST_VERIFIED_ROLE_KEY);
    } catch {
      // ignore storage restrictions
    }
  }, []);

  const effectiveRole: UserRole | null = isAdmin
    ? 'admin'
    : professionalProfile ? 'professional' : userProfile?.role || null;

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        userProfile,
        professionalProfile,
        isAdmin,
        effectiveRole,
        authReady,
        loadingProfile,
        refreshProfile,
        setPendingSignupRole,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
