import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import {
  Home,
  Search,
  PlusCircle,
  MessageCircle,
  UserRound,
  Briefcase,
  CalendarCheck,
  Shield,
  Mail,
  Lock,
  ArrowRight,
  Check,
} from 'lucide-react-native';
import { auth, db } from './src/services/firebase';
import { ActivityScreen } from './src/screens/ActivityScreen';
import { ChatScreen } from './src/screens/ChatScreen';
import { JobsHomeScreen } from './src/screens/JobsHomeScreen';
import { NotificationsScreen } from './src/screens/NotificationsScreen';
import { PostJobScreen } from './src/screens/PostJobScreen';
import { ExploreScreen } from './src/screens/ExploreScreen';
import { ProfessionalApplicationScreen } from './src/screens/ProfessionalApplicationScreen';

WebBrowser.maybeCompleteAuthSession();

type Tab = 'Home' | 'Explore' | 'Post Job' | 'Jobs' | 'Bookings' | 'Chats' | 'Profile' | 'Admin';
type AuthMode = 'login' | 'register' | 'forgot';
type Role = 'customer' | 'professional' | 'admin';

const guestTabs: Tab[] = ['Home', 'Explore', 'Post Job', 'Chats', 'Profile'];

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [tab, setTab] = useState<Tab>('Home');
  const [role, setRole] = useState<Role>('customer');
  const [hasProfessionalProfile, setHasProfessionalProfile] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [signupRole, setSignupRole] = useState<'customer' | 'professional'>('customer');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const googleClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
  const [, googleResponse, googlePromptAsync] = Google.useIdTokenAuthRequest({
    webClientId: googleClientId,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
  });

  useEffect(() => {
    return onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setRole('customer');
        setHasProfessionalProfile(false);
        return;
      }
      try {
        const [profile, professional] = await Promise.all([
          getDoc(doc(db, 'users', nextUser.uid)),
          getDoc(doc(db, 'professionals', nextUser.uid)),
        ]);
        setHasProfessionalProfile(professional.exists());
        const profileRole = profile.data()?.role;
        if (profileRole === 'admin') setRole('admin');
        else if (profileRole === 'professional' || professional.exists()) setRole('professional');
        else setRole('customer');
      } catch {
        setRole('customer');
        setHasProfessionalProfile(false);
      }
    });
  }, []);

  useEffect(() => {
    if (googleResponse?.type !== 'success') return;
    const credential = GoogleAuthProvider.credential(googleResponse.params.id_token);
    setBusy(true);
    signInWithCredential(auth, credential)
      .then(async ({ user: googleUser }) => {
        await setDoc(doc(db, 'users', googleUser.uid), {
          uid: googleUser.uid,
          fullName: googleUser.displayName || 'Kaarshud member',
          email: googleUser.email || '',
          phone: '',
          photoUrl: googleUser.photoURL || '',
          country: 'France',
          role: signupRole,
          accountStatus: 'active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }, { merge: true });
      })
      .catch((authError) => setError(authError instanceof Error ? authError.message : 'Google sign-in failed.'))
      .finally(() => setBusy(false));
  }, [googleResponse, signupRole]);

  const tabs: Tab[] = role === 'professional'
    ? ['Home', 'Jobs', 'Chats', 'Bookings', 'Profile']
    : role === 'admin'
      ? ['Home', 'Explore', 'Admin', 'Chats', 'Profile']
      : user
        ? ['Home', 'Explore', 'Post Job', 'Chats', 'Profile']
        : guestTabs;

  const tabIcon: Record<Tab, React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>> = {
    Home,
    Explore: Search,
    'Post Job': PlusCircle,
    Jobs: Briefcase,
    Bookings: CalendarCheck,
    Chats: MessageCircle,
    Profile: UserRound,
    Admin: Shield,
  };

  const protectedTab = (next: Tab) => {
    if (!user && (next === 'Post Job' || next === 'Chats')) {
      setTab('Profile');
      setAuthMode('login');
      return;
    }
    setTab(next);
  };

  const signIn = async () => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch {
      setError('Email or password is incorrect.');
    } finally {
      setBusy(false);
    }
  };

  const register = async () => {
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim()) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(credential.user, { displayName: fullName.trim() });
      await setDoc(doc(db, 'users', credential.user.uid), {
        uid: credential.user.uid,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        country: 'France',
        photoUrl: credential.user.photoURL || '',
        role: signupRole,
        accountStatus: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await sendEmailVerification(credential.user);
      setNotice('Account created. Check your email and verify your address.');
      setAuthMode('login');
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : 'Unable to create account.');
    } finally {
      setBusy(false);
    }
  };

  const resetPassword = async () => {
    if (!email.trim()) {
      setError('Enter your email address.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setNotice('Password reset instructions have been sent to your email.');
    } catch {
      setError('Unable to send reset instructions.');
    } finally {
      setBusy(false);
    }
  };

  const authScreen = (
    <ScrollView contentContainerStyle={styles.authPage} keyboardShouldPersistTaps="handled">
      <View style={styles.authCard}>
        <Text style={styles.kicker}>{authMode === 'forgot' ? 'ACCOUNT RECOVERY' : authMode === 'register' ? 'JOIN KAARSHUD' : 'WELCOME BACK'}</Text>
        <Text style={styles.authHeading}>
          {authMode === 'forgot' ? 'Forgot Password' : authMode === 'register' ? 'Create an Account' : 'Sign in to continue'}
        </Text>
        <Text style={styles.authCopy}>
          {authMode === 'forgot'
            ? 'Enter your email to receive a password reset link.'
            : authMode === 'register'
              ? 'Join Kaarshud and get started today.'
              : 'Sign in to continue to Kaarshud.'}
        </Text>

        {authMode === 'register' && (
          <>
            <Text style={styles.fieldLabel}>I want to join as a</Text>
            <View style={styles.roleGrid}>
              {(['customer', 'professional'] as const).map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setSignupRole(item)}
                  style={[styles.roleCard, signupRole === item && styles.roleCardActive]}
                >
                  {signupRole === item && <View style={styles.roleCheck}><Check size={12} color="#FFFFFF" /></View>}
                  {item === 'customer' ? <UserRound size={22} color={signupRole === item ? '#2684FF' : '#9CA3AF'} /> : <Briefcase size={22} color={signupRole === item ? '#2684FF' : '#9CA3AF'} />}
                  <Text style={styles.roleTitle}>{item === 'customer' ? 'Client' : 'Worker'}</Text>
                  <Text style={styles.roleCopy}>{item === 'customer' ? 'I want to hire professionals.' : 'I want to find jobs.'}</Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              disabled={busy}
              onPress={() => void googlePromptAsync()}
              style={[styles.googleButton, busy && { opacity: 0.6 }]}
            >
              <Text style={styles.googleMark}>G</Text>
              <Text style={styles.googleText}>Continue with Google</Text>
            </Pressable>

            <View style={styles.divider}><View style={styles.dividerLine} /><Text style={styles.dividerText}>or with email</Text><View style={styles.dividerLine} /></View>

            <Text style={styles.fieldLabel}>Full Name</Text>
            <View style={styles.inputWrap}>
              <UserRound size={16} color="#9CA3AF" style={styles.inputIcon} />
              <TextInput value={fullName} onChangeText={setFullName} placeholder="Your full name" placeholderTextColor="#9CA3AF" style={styles.input} />
            </View>
            <Text style={styles.fieldLabel}>Phone Number</Text>
            <View style={styles.inputWrap}>
              <PhoneIcon />
              <TextInput value={phone} onChangeText={setPhone} placeholder="+33 6 12 34 56 78" placeholderTextColor="#9CA3AF" keyboardType="phone-pad" style={styles.input} />
            </View>
          </>
        )}

        {authMode !== 'register' && authMode === 'login' && (
          <Pressable
            disabled={busy}
            onPress={() => void googlePromptAsync()}
            style={[styles.googleButton, { marginTop: 4 }, busy && { opacity: 0.6 }]}
          >
            <Text style={styles.googleMark}>G</Text>
            <Text style={styles.googleText}>Continue with Google</Text>
          </Pressable>
        )}

        {authMode !== 'register' && authMode === 'login' && (
          <View style={styles.divider}><View style={styles.dividerLine} /><Text style={styles.dividerText}>or</Text><View style={styles.dividerLine} /></View>
        )}

        <Text style={styles.fieldLabel}>Email</Text>
        <View style={styles.inputWrap}>
          <Mail size={16} color="#9CA3AF" style={styles.inputIcon} />
          <TextInput value={email} onChangeText={setEmail} placeholder="name@example.com" placeholderTextColor="#9CA3AF" autoCapitalize="none" keyboardType="email-address" style={styles.input} />
        </View>

        {authMode !== 'forgot' && (
          <>
            <View style={styles.passwordLabelRow}>
              <Text style={styles.fieldLabelNoMargin}>Password</Text>
              {authMode === 'login' && <Pressable onPress={() => { setAuthMode('forgot'); setError(''); setNotice(''); }}><Text style={styles.linkText}>Forgot Password</Text></Pressable>}
            </View>
            <View style={styles.inputWrap}>
              <Lock size={16} color="#9CA3AF" style={styles.inputIcon} />
              <TextInput value={password} onChangeText={setPassword} placeholder={authMode === 'register' ? 'Min 6 characters' : 'Enter your password'} placeholderTextColor="#9CA3AF" secureTextEntry style={styles.input} />
            </View>
          </>
        )}

        {authMode === 'register' && (
          <>
            <Text style={styles.fieldLabel}>Confirm Password</Text>
            <View style={styles.inputWrap}>
              <Lock size={16} color="#9CA3AF" style={styles.inputIcon} />
              <TextInput value={confirmPassword} onChangeText={setConfirmPassword} placeholder="Repeat password" placeholderTextColor="#9CA3AF" secureTextEntry style={styles.input} />
            </View>
          </>
        )}

        {!!error && <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View>}
        {!!notice && <View style={styles.noticeBox}><Text style={styles.noticeText}>{notice}</Text></View>}

        <Pressable
          disabled={busy}
          onPress={() => void (authMode === 'register' ? register() : authMode === 'forgot' ? resetPassword() : signIn())}
          style={[styles.primaryButton, busy && { opacity: 0.6 }]}
        >
          {busy ? <ActivityIndicator color="#0D0E12" /> : (
            <>
              <Text style={styles.primaryButtonText}>
                {authMode === 'register' ? 'Create Account' : authMode === 'forgot' ? 'Send Reset Link' : 'Login'}
              </Text>
              <ArrowRight size={16} color="#0D0E12" />
            </>
          )}
        </Pressable>

        {authMode === 'forgot' && (
          <Pressable onPress={() => { setAuthMode('login'); setError(''); setNotice(''); }} style={styles.footerAction}>
            <Text style={styles.footerText}>Back to Login</Text>
          </Pressable>
        )}
        {authMode === 'login' && (
          <View style={styles.accountFooter}>
            <Pressable onPress={() => { setAuthMode('register'); setError(''); setNotice(''); }}>
              <Text style={styles.linkText}>Create an Account</Text>
            </Pressable>
          </View>
        )}
        {authMode === 'register' && (
          <View style={styles.accountFooter}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <Pressable onPress={() => { setAuthMode('login'); setError(''); setNotice(''); }}>
              <Text style={styles.linkText}>Log In</Text>
            </Pressable>
          </View>
        )}
      </View>
    </ScrollView>
  );

  const content = tab === 'Home'
    ? role === 'professional' && user && !hasProfessionalProfile
      ? <ProfessionalApplicationScreen user={user} onDone={() => setTab('Profile')} />
      : <JobsHomeScreen user={user} onSignIn={() => setTab('Profile')} />
    : tab === 'Explore'
      ? <ExploreScreen onPostJob={() => protectedTab('Post Job')} />
    : tab === 'Post Job'
      ? <PostJobScreen user={user} onSignIn={() => setTab('Profile')} />
    : tab === 'Jobs'
      ? <ActivityScreen user={user} kind="Jobs" />
    : tab === 'Bookings'
      ? <ActivityScreen user={user} kind="Bookings" />
    : tab === 'Chats'
      ? <ChatScreen user={user} />
    : tab === 'Admin'
      ? <ScrollView contentContainerStyle={styles.profilePage}><Text style={styles.kicker}>ADMINISTRATION</Text><Text style={styles.authHeading}>Admin dashboard</Text><Text style={styles.authCopy}>Use the web dashboard for full administration tools.</Text></ScrollView>
    : user
      ? <ScrollView contentContainerStyle={styles.profilePage}>
          <Text style={styles.kicker}>YOUR ACCOUNT</Text>
          <Text style={styles.authHeading}>{user.displayName || 'Your profile'}</Text>
          <Text style={styles.profileEmail}>{user.email}</Text>
          {role === 'professional' && !hasProfessionalProfile && (
            <ProfessionalApplicationScreen user={user} onDone={() => setHasProfessionalProfile(true)} />
          )}
          <NotificationsScreen user={user} />
          <Pressable style={styles.signOutButton} onPress={() => void signOut(auth)}><Text style={styles.signOutText}>Sign out</Text></Pressable>
        </ScrollView>
      : authScreen;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <Pressable style={styles.brand} onPress={() => setTab('Home')}>
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>K</Text></View>
          <Text style={styles.logo}>Kaarshud</Text>
        </Pressable>
        <View style={styles.language}><Text style={styles.languageText}>EN</Text></View>
      </View>
      <View style={styles.content}>{content}</View>
      <View style={styles.nav}>
        {tabs.map((item) => {
          const Icon = tabIcon[item];
          const active = tab === item;
          return (
            <Pressable key={item} onPress={() => protectedTab(item)} style={[styles.navItem, active && styles.activeNav]}>
              <Icon size={19} color={active ? '#2684FF' : '#9CA3AF'} strokeWidth={active ? 2.2 : 1.8} />
              <Text style={[styles.navText, active && styles.activeText]} numberOfLines={1}>{item}</Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

function PhoneIcon() {
  return <Text style={{ position: 'absolute', left: 14, zIndex: 2, color: '#9CA3AF', fontSize: 16 }}>#</Text>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0D0E12' },
  header: { height: 58, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: '#262932', backgroundColor: '#0D0E12', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandMark: { width: 34, height: 34, borderRadius: 9, backgroundColor: '#2684FF', alignItems: 'center', justifyContent: 'center' },
  brandMarkText: { color: '#FFFFFF', fontSize: 20, fontWeight: '900' },
  logo: { color: '#F8F9FA', fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  language: { width: 54, height: 40, borderWidth: 1, borderColor: '#262932', borderRadius: 12, backgroundColor: '#181A20', alignItems: 'center', justifyContent: 'center' },
  languageText: { color: '#F8F9FA', fontSize: 12, fontWeight: '700' },
  content: { flex: 1 },
  nav: { height: 68, flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#262932', backgroundColor: '#14161B', paddingHorizontal: 4, paddingTop: 6, paddingBottom: 8 },
  navItem: { flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center', marginHorizontal: 2, borderRadius: 12, gap: 2 },
  activeNav: { backgroundColor: '#21242C' },
  navText: { color: '#9CA3AF', fontSize: 9, width: '100%', textAlign: 'center' },
  activeText: { color: '#2684FF', fontWeight: '800' },
  authPage: { flexGrow: 1, paddingHorizontal: 14, paddingTop: 16, paddingBottom: 32 },
  authCard: { backgroundColor: '#181A20', borderWidth: 1, borderColor: '#262932', borderRadius: 20, padding: 20 },
  kicker: { color: '#2684FF', fontSize: 10, fontWeight: '800', letterSpacing: 1.2, marginBottom: 7 },
  authHeading: { color: '#F8F9FA', fontSize: 24, lineHeight: 31, fontWeight: '800', letterSpacing: -0.6 },
  authCopy: { color: '#9CA3AF', fontSize: 12, lineHeight: 18, marginTop: 5, marginBottom: 18 },
  roleGrid: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  roleCard: { flex: 1, minHeight: 116, borderWidth: 1, borderColor: '#262932', borderRadius: 14, padding: 12, position: 'relative' },
  roleCardActive: { borderWidth: 2, borderColor: '#2684FF', backgroundColor: 'rgba(38,132,255,0.08)' },
  roleCheck: { position: 'absolute', top: 9, right: 9, width: 18, height: 18, borderRadius: 9, backgroundColor: '#2684FF', alignItems: 'center', justifyContent: 'center' },
  roleTitle: { color: '#F8F9FA', fontSize: 13, fontWeight: '800', marginTop: 8 },
  roleCopy: { color: '#9CA3AF', fontSize: 10, lineHeight: 15, marginTop: 4 },
  googleButton: { minHeight: 44, borderWidth: 1, borderColor: '#262932', borderRadius: 12, backgroundColor: '#21242C', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 12 },
  googleMark: { color: '#4285F4', fontSize: 17, fontWeight: '900' },
  googleText: { color: '#F8F9FA', fontSize: 13, fontWeight: '700' },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 4, marginBottom: 12 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#262932' },
  dividerText: { color: '#9CA3AF', fontSize: 11, paddingHorizontal: 12 },
  fieldLabel: { color: '#9CA3AF', fontSize: 12, fontWeight: '600', marginTop: 10, marginBottom: 7 },
  fieldLabelNoMargin: { color: '#9CA3AF', fontSize: 12, fontWeight: '600' },
  passwordLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, marginBottom: 7 },
  inputWrap: { position: 'relative' },
  inputIcon: { position: 'absolute', left: 14, top: 15, zIndex: 2 },
  input: { height: 48, borderWidth: 1, borderColor: '#262932', borderRadius: 12, backgroundColor: '#14161B', color: '#F8F9FA', paddingLeft: 40, paddingRight: 14, fontSize: 13 },
  errorBox: { backgroundColor: 'rgba(239,83,80,0.10)', borderWidth: 1, borderColor: 'rgba(239,83,80,0.30)', borderRadius: 12, padding: 11, marginTop: 12 },
  errorText: { color: '#EF5350', fontSize: 12 },
  noticeBox: { backgroundColor: 'rgba(34,197,94,0.10)', borderWidth: 1, borderColor: 'rgba(34,197,94,0.30)', borderRadius: 12, padding: 11, marginTop: 12 },
  noticeText: { color: '#22C55E', fontSize: 12 },
  primaryButton: { height: 44, borderRadius: 12, backgroundColor: '#F8F9FA', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 14 },
  primaryButtonText: { color: '#0D0E12', fontSize: 13, fontWeight: '800' },
  linkText: { color: '#2684FF', fontSize: 12, fontWeight: '700' },
  footerAction: { alignItems: 'center', marginTop: 10 },
  footerText: { color: '#9CA3AF', fontSize: 12, textAlign: 'center' },
  accountFooter: { borderTopWidth: 1, borderTopColor: '#262932', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 16, paddingTop: 14 },
  profilePage: { flexGrow: 1, padding: 20, gap: 12 },
  profileEmail: { color: '#9CA3AF', fontSize: 13, marginBottom: 8 },
  signOutButton: { height: 48, borderWidth: 1, borderColor: '#262932', borderRadius: 12, backgroundColor: '#181A20', alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  signOutText: { color: '#EF5350', fontSize: 13, fontWeight: '800' },
});
