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
  isFirebaseConfigured,
  isGoogleAuthEnabled,
  missingFirebaseVars,
} from '../lib/firebase';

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
    setUser(auth.currentUser);
    setProfileTick((t) => t + 1);
    return auth.currentUser || credential.user;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (!auth || !googleProvider) {
      throw Object.assign(new Error('Google sign-in is not configured.'), {
        code: 'auth/operation-not-allowed',
      });
    }
    const credential = await signInWithPopup(auth, googleProvider);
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
