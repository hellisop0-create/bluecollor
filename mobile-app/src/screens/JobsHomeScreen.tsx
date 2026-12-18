import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import type { User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { PostJobScreen } from './PostJobScreen';
import { ProfessionalJobsScreen } from './ProfessionalJobsScreen';

export function JobsHomeScreen({ user, onSignIn }: { user: User | null; onSignIn: () => void }) {
  const [role, setRole] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  useEffect(() => {
    let live = true;
    if (!user?.emailVerified) { setRole(null); return; }
    setChecking(true);
    Promise.all([getDoc(doc(db, 'users', user.uid)), getDoc(doc(db, 'professionals', user.uid))])
      .then(([profile, professional]) => { if (live) setRole(professional.exists() ? 'professional' : profile.data()?.role || 'customer'); })
      .catch(() => { if (live) setRole('customer'); })
      .finally(() => { if (live) setChecking(false); });
    return () => { live = false; };
  }, [user]);
  if (checking) return <View style={s.center}><ActivityIndicator color="#4DA3FF" /></View>;
  if (role === 'professional' && user) return <ProfessionalJobsScreen user={user} />;
  return <PostJobScreen user={user} onSignIn={onSignIn} />;
}
const s = StyleSheet.create({ center: { flex: 1, alignItems: 'center', justifyContent: 'center' } });