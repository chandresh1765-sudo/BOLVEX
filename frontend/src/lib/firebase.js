import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim(),
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim(),
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim(),
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim(),
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim(),
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim(),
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

export const isFirebaseConfigured = missingFirebaseVars.length === 0;

export const isGoogleAuthEnabled =
  isFirebaseConfigured &&
  import.meta.env.VITE_FIREBASE_GOOGLE_ENABLED === 'true';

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

  if (messages[code]) return messages[code];
  if (code) {
    return `Unable to complete the request right now (Firebase error: ${code}). Please try again.`;
  }
  return 'Unable to complete the request right now. Please try again.';
}
