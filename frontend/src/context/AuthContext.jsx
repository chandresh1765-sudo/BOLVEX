import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  auth,
  googleProvider,
  invalidFirebaseVars,
  isFirebaseConfigured,
  isGoogleAuthEnabled,
  missingFirebaseVars,
} from '../lib/firebase';
import { ensureUserProfile, updateUserProfileName } from '../lib/firestore';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [, setProfileTick] = useState(0);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
      // Ensure profile document exists in Cloud Firestore for returning/signed-in users
      if (firebaseUser) {
        ensureUserProfile(firebaseUser).catch((err) => {
          console.warn('[BOLVEX] Firestore profile sync skipped:', err?.code || err?.message);
        });
      }
    });

    return () => unsubscribe();
  }, []);

  const signIn = useCallback(async (email, password) => {
    if (!auth) {
      throw Object.assign(new Error('Firebase is not configured.'), {
        code: 'app/not-configured',
      });
    }
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    ensureUserProfile(credential.user, { providerOverride: 'password' }).catch((err) => {
      console.warn('[BOLVEX] Firestore profile sync skipped:', err?.code || err?.message);
    });
    return credential.user;
  }, []);

  const signUp = useCallback(async (fullName, email, password) => {
    if (!auth) {
      throw Object.assign(new Error('Firebase is not configured.'), {
        code: 'app/not-configured',
      });
    }
    const credential = await createUserWithEmailAndPassword(
      auth,
      email.trim(),
      password
    );
    await updateProfile(credential.user, {
      displayName: fullName.trim(),
    });
    await credential.user.reload();
    const freshUser = auth.currentUser || credential.user;
    setUser(freshUser);
    setProfileTick((t) => t + 1);
    ensureUserProfile(freshUser, { providerOverride: 'password' }).catch((err) => {
      console.warn('[BOLVEX] Firestore profile sync skipped:', err?.code || err?.message);
    });
    return freshUser;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    console.log('[BOLVEX Auth] signInWithGoogle() called', {
      hasAuth: Boolean(auth),
      hasGoogleProvider: Boolean(googleProvider),
      isFirebaseConfigured,
      isGoogleAuthEnabled,
    });

    if (!auth || !googleProvider) {
      const err = Object.assign(new Error('Google sign-in is not configured.'), {
        code: 'auth/operation-not-allowed',
      });
      console.error('[BOLVEX Auth] Missing auth or googleProvider', err);
      throw err;
    }

    console.log('[BOLVEX Auth] Invoking signInWithPopup...');
    const credential = await signInWithPopup(auth, googleProvider);
    console.log('[BOLVEX Auth] signInWithPopup succeeded', {
      uid: credential.user?.uid,
      providerId: credential.providerId,
    });

    // Save user profile (name, email, createdAt) to Cloud Firestore using Auth UID
    console.log('[BOLVEX Auth] Syncing user profile to Firestore...');
    await ensureUserProfile(credential.user, { providerOverride: 'google.com' }).catch((err) => {
      console.warn('[BOLVEX Auth] Firestore Google profile sync skipped:', err?.code || err?.message);
    });
    console.log('[BOLVEX Auth] Google login flow completed');
    return credential.user;
  }, []);

  const resetPassword = useCallback(async (email) => {
    if (!auth) {
      throw Object.assign(new Error('Firebase is not configured.'), {
        code: 'app/not-configured',
      });
    }
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const updateDisplayName = useCallback(async (newName) => {
    if (!auth?.currentUser) {
      throw new Error('No authenticated user found.');
    }
    await updateProfile(auth.currentUser, { displayName: newName.trim() });
    await auth.currentUser.reload();
    setUser(auth.currentUser);
    setProfileTick((t) => t + 1);
    updateUserProfileName(auth.currentUser.uid, newName.trim()).catch((err) => {
      console.warn('[BOLVEX] Firestore profile name update skipped:', err?.code || err?.message);
    });
    return auth.currentUser;
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    if (!auth?.currentUser) {
      throw new Error('No authenticated user found.');
    }
    await sendEmailVerification(auth.currentUser);
  }, []);

  const getIdToken = useCallback(async () => {
    if (!auth?.currentUser) return null;
    return auth.currentUser.getIdToken();
  }, []);

  const logout = useCallback(async () => {
    if (!auth) return;
    await signOut(auth);
  }, []);

  const value = {
    user,
    loading,
    isFirebaseConfigured,
    isGoogleAuthEnabled,
    missingFirebaseVars,
    invalidFirebaseVars,
    signIn,
    signUp,
    signInWithGoogle,
    resetPassword,
    updateDisplayName,
    resendVerificationEmail,
    getIdToken,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
}
