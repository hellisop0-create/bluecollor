import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db, googleProvider } from '../firebase/config';
import { handleFirestoreError, OperationType } from '../firebase/errors';
import { BOOTSTRAP_ADMIN_EMAIL, MARKET_CONFIG } from '../../config/marketplace';
import { UserAccount, UserRole } from '../../types/marketplace';
import { sanitizeText, VALIDATION_LIMITS } from '../../utils/validation';

function mapAuthError(error: unknown): Error {
  const code = (error as { code?: string })?.code || '';
  switch (code) {
    case 'auth/operation-not-allowed':
      return new Error(
        'Email/Password sign-in is not yet enabled in Firebase Console. Use Google Sign-In or enable Email/Password under Authentication > Sign-in method.'
      );
    case 'auth/email-already-in-use':
      return new Error('An account with this email already exists. Try signing in instead.');
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return new Error('Invalid email or password. Please check your credentials and try again.');
    case 'auth/weak-password':
      return new Error('Password must be at least 6 characters.');
    case 'auth/popup-closed-by-user':
      return new Error('Google sign-in was cancelled before completion.');
    case 'auth/too-many-requests':
      return new Error('Too many attempts. Please wait a moment and try again.');
    default:
      return error instanceof Error ? error : new Error('Authentication failed.');
  }
}

export async function signInWithGoogleAccount(): Promise<User> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    throw mapAuthError(error);
  }
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  try {
    const result = await signInWithEmailAndPassword(auth, email.trim(), password);
    return result.user;
  } catch (error) {
    throw mapAuthError(error);
  }
}

export async function registerWithEmail(params: {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  location?: string;
  country?: string;
  postcode?: string;
  photoUrl?: string;
  role: 'customer' | 'professional';
}): Promise<User> {
  try {
    const cred = await createUserWithEmailAndPassword(auth, params.email.trim(), params.password);
    await updateProfile(cred.user, {
      displayName: sanitizeText(params.fullName, VALIDATION_LIMITS.fullNameMax),
      photoURL: params.photoUrl || undefined,
    });
    try {
      await sendEmailVerification(cred.user);
    } catch {
      // Verification email is best-effort if SMTP limits apply
    }
    if (cred.user.emailVerified) {
      await ensureUserProfile(cred.user, {
        fullName: params.fullName,
        phone: params.phone,
        location: params.location,
        country: params.country,
        postcode: params.postcode,
        photoUrl: params.photoUrl,
        role: params.role,
      });
    }
    return cred.user;
  } catch (error) {
    throw mapAuthError(error);
  }
}

export async function sendPasswordReset(email: string): Promise<void> {
  try {
    await sendPasswordResetEmail(auth, email.trim());
  } catch (error) {
    throw mapAuthError(error);
  }
}

export async function logoutUser(): Promise<void> {
  await signOut(auth);
}

export async function checkIsAdmin(user: User): Promise<boolean> {
  if (user.email === BOOTSTRAP_ADMIN_EMAIL && user.emailVerified) {
    return true;
  }
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function getUserProfile(uid: string): Promise<UserAccount | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return snap.data() as UserAccount;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function ensureUserProfile(
  user: User,
  overrides?: {
    fullName?: string;
    phone?: string;
    location?: string;
    country?: string;
    postcode?: string;
    photoUrl?: string;
    role?: 'customer' | 'professional';
  }
): Promise<UserAccount> {
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserAccount;
    }

    const desiredRole: UserRole = overrides?.role === 'professional' ? 'professional' : 'customer';
    const fullName = sanitizeText(
      overrides?.fullName || user.displayName || user.email?.split('@')[0] || 'Blue Collor Member',
      VALIDATION_LIMITS.fullNameMax
    );

    const payload = {
      uid: user.uid,
      fullName: fullName.length >= 2 ? fullName : 'Blue Collor Member',
      email: sanitizeText(user.email || '', VALIDATION_LIMITS.emailMax),
      phone: sanitizeText(overrides?.phone || '', VALIDATION_LIMITS.phoneMax),
      photoUrl: sanitizeText(overrides?.photoUrl || user.photoURL || '', 1000),
      location: sanitizeText(overrides?.location || '', VALIDATION_LIMITS.locationMax),
      country: sanitizeText(overrides?.country || MARKET_CONFIG.defaultCountry, 80),
      postcode: sanitizeText(overrides?.postcode || '', 20),
      role: desiredRole,
      accountStatus: 'active' as const,
      fcmTokens: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(ref, payload);
    const created = await getDoc(ref);
    return created.data() as UserAccount;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserProfile(
  uid: string,
  updates: {
    fullName?: string;
    phone?: string;
    location?: string;
    country?: string;
    postcode?: string;
    photoUrl?: string;
  }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const sanitized: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (updates.fullName !== undefined) {
      sanitized.fullName = sanitizeText(updates.fullName, VALIDATION_LIMITS.fullNameMax);
    }
    if (updates.phone !== undefined) {
      sanitized.phone = sanitizeText(updates.phone, VALIDATION_LIMITS.phoneMax);
    }
    if (updates.location !== undefined) {
      sanitized.location = sanitizeText(updates.location, VALIDATION_LIMITS.locationMax);
    }
    if (updates.country !== undefined) {
      sanitized.country = sanitizeText(updates.country, 80);
    }
    if (updates.postcode !== undefined) {
      sanitized.postcode = sanitizeText(updates.postcode, 20);
    }
    if (updates.photoUrl !== undefined) {
      sanitized.photoUrl = sanitizeText(updates.photoUrl, 1000);
    }
    await updateDoc(doc(db, 'users', uid), sanitized);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
