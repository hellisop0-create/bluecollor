import { initializeApp, getApps } from 'firebase/app';
import { getAuth, getReactNativePersistence, initializeAuth } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getFirestore } from 'firebase/firestore';
import config from '../../../firebase-applet-config.json';

const app = getApps().length ? getApps()[0] : initializeApp({
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || config.apiKey,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || config.authDomain,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || config.projectId,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || config.storageBucket,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || config.messagingSenderId,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || config.appId,
});

export const auth = (() => {
  try {
    return initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
  } catch {
    return getAuth(app);
  }
})();
export const db = getFirestore(app, config.firestoreDatabaseId);
