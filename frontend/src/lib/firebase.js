import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

function cleanEnvValue(value) {
  if (!value) return '';
  let cleaned = String(value).trim();
  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }
  return cleaned;
}

const firebaseConfig = {
  apiKey: cleanEnvValue(import.meta.env.VITE_FIREBASE_API_KEY),
  authDomain: cleanEnvValue(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN),
  projectId: cleanEnvValue(import.meta.env.VITE_FIREBASE_PROJECT_ID),
  storageBucket: cleanEnvValue(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET),
  messagingSenderId: cleanEnvValue(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID),
  appId: cleanEnvValue(import.meta.env.VITE_FIREBASE_APP_ID),
};

const REQUIRED_ENV_KEYS = [
  ['VITE_FIREBASE_API_KEY', firebaseConfig.apiKey],
  ['VITE_FIREBASE_AUTH_DOMAIN', firebaseConfig.authDomain],
  ['VITE_FIREBASE_PROJECT_ID', firebaseConfig.projectId],
  ['VITE_FIREBASE_APP_ID', firebaseConfig.appId],
];

export const missingFirebaseVars = REQUIRED_ENV_KEYS.filter(([, value]) => !value).map(
  ([key]) => key
);

// Catch accidentally pasted placeholder phrases or malformed values (e.g. spaces/wrong format)
export const invalidFirebaseVars = [];
if (firebaseConfig.apiKey && (/\s/.test(firebaseConfig.apiKey) || !firebaseConfig.apiKey.startsWith('AIza'))) {
  invalidFirebaseVars.push('VITE_FIREBASE_API_KEY');
}
if (firebaseConfig.authDomain && (/\s/.test(firebaseConfig.authDomain) || !firebaseConfig.authDomain.includes('.'))) {
  invalidFirebaseVars.push('VITE_FIREBASE_AUTH_DOMAIN');
}
if (firebaseConfig.projectId && !/^[a-z0-9-]+$/i.test(firebaseConfig.projectId)) {
  invalidFirebaseVars.push('VITE_FIREBASE_PROJECT_ID');
}
if (firebaseConfig.appId && !/^\d+:\d+:[a-z]+:[0-9a-f]+$/i.test(firebaseConfig.appId)) {
  invalidFirebaseVars.push('VITE_FIREBASE_APP_ID');
}

export const isFirebaseConfigured =
  missingFirebaseVars.length === 0 && invalidFirebaseVars.length === 0;

export const isGoogleAuthEnabled =
  isFirebaseConfigured &&
  cleanEnvValue(import.meta.env.VITE_FIREBASE_GOOGLE_ENABLED) === 'true';

let app = null;
let auth = null;
let db = null;
let googleProvider = null;

if (isFirebaseConfigured) {
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
  auth = getAuth(app);
  db = getFirestore(app);
  if (isGoogleAuthEnabled) {
    googleProvider = new GoogleAuthProvider();
    googleProvider.setCustomParameters({ prompt: 'select_account' });
  }
}

export { app, auth, db, googleProvider };

export function getFirebaseErrorMessage(error) {
  const code = error?.code || '';

  const messages = {
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/user-disabled': 'This account has been disabled. Contact support for help.',
    'auth/user-not-found': 'No account matches those credentials. Check your email and password.',
    'auth/wrong-password': 'Incorrect email or password. Please try again.',
    'auth/invalid-credential': 'Incorrect email or password. Please check your details and try again.',
    'auth/email-already-in-use': 'An account with this email already exists. Try signing in instead.',
    'auth/weak-password': 'Choose a stronger password (at least 8 characters with letters and a number).',
    'auth/too-many-requests': 'Too many attempts. Please wait a few minutes and try again.',
    'auth/network-request-failed': 'Network error. Check your internet connection and try again.',
    'auth/popup-closed-by-user': 'Google sign-in was cancelled before completing.',
    'auth/cancelled-popup-request': 'Google sign-in was cancelled before completing.',
    'auth/popup-blocked': 'Your browser blocked the sign-in popup. Allow popups for this site and try again.',
    'auth/unauthorized-domain':
      'This site is not authorized for Firebase Authentication. Add its hostname in Firebase Console → Authentication → Settings → Authorized domains.',
    'auth/operation-not-allowed':
      'Google sign-in is not enabled yet. Turn it on in Firebase Console → Authentication → Sign-in method → Google.',
    'auth/account-exists-with-different-credential':
      'An account already exists with this email using a different sign-in method.',
    'auth/requires-recent-login': 'For your security, please sign out and sign in again to complete this action.',
  };

  const rawMessage = error?.message || '';
  if (messages[code]) return messages[code];
  if (code || rawMessage) {
    return `${code ? `[${code}] ` : ''}${rawMessage || 'Authentication failed. Please try again.'}`;
  }
  return 'Unable to complete the request right now. Please try again.';
}
