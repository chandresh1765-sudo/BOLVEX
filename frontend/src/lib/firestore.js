import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';

const USERS_COLLECTION = 'users';
const SESSIONS_SUBCOLLECTION = 'practiceSessions';

function assertDbReady() {
  if (!isFirebaseConfigured || !db) {
    const error = new Error('Cloud Firestore is not configured.');
    error.code = 'firestore/not-configured';
    throw error;
  }
}

function assertValidUid(uid) {
  if (!uid || typeof uid !== 'string' || !uid.trim()) {
    const error = new Error('A valid authenticated user ID is required.');
    error.code = 'firestore/invalid-uid';
    throw error;
  }
  return uid.trim();
}

function toIsoString(value) {
  if (!value) return null;
  if (typeof value === 'string') return value;
  if (typeof value.toDate === 'function') {
    return value.toDate().toISOString();
  }
  if (value instanceof Date) return value.toISOString();
  return null;
}

function mapSessionDoc(snapshot) {
  const data = snapshot.data() || {};
  return {
    id: snapshot.id,
    ...data,
    completedAt: toIsoString(data.completedAt) || toIsoString(data.createdAt),
    createdAt: toIsoString(data.createdAt),
  };
}

export function getFirestoreErrorMessage(error) {
  const code = error?.code || '';

  const messages = {
    'permission-denied':
      'Access to your cloud data was denied. Check that your Firestore security rules are published for authenticated users.',
    unavailable:
      'Cloud Firestore is temporarily unavailable. Your session data is kept locally until connection is restored.',
    'failed-precondition':
      'A Firestore index or database precondition is missing. Check your Firebase Console.',
    unauthenticated:
      'Please sign in again to access your saved cloud data.',
    'resource-exhausted':
      'Firestore request quota has been reached temporarily. Please try again later.',
    'firestore/not-configured':
      'Cloud Firestore is not configured yet. Using local browser storage instead.',
  };

  return messages[code] || 'Unable to sync with Cloud Firestore right now.';
}

/**
 * Ensures `users/{uid}` exists for the authenticated user without overwriting
 * the original `createdAt` timestamp on subsequent logins.
 */
export async function ensureUserProfile(firebaseUser, { providerOverride } = {}) {
  assertDbReady();
  const uid = assertValidUid(firebaseUser?.uid);
  const userRef = doc(db, USERS_COLLECTION, uid);

  const existingSnap = await getDoc(userRef);
  const name =
    (firebaseUser.displayName || '').trim() ||
    (firebaseUser.email ? firebaseUser.email.split('@')[0] : 'Student');
  const email = (firebaseUser.email || '').trim().toLowerCase();
  const provider =
    providerOverride ||
    firebaseUser.providerData?.[0]?.providerId ||
    'unknown';

  if (!existingSnap.exists()) {
    const profileData = {
      uid,
      name,
      email,
      photoURL: firebaseUser.photoURL || null,
      provider,
      createdAt: firebaseUser.metadata?.creationTime
        ? new Date(firebaseUser.metadata.creationTime)
        : serverTimestamp(),
      lastLoginAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(userRef, profileData);
    return {
      uid,
      name,
      email,
      photoURL: profileData.photoURL,
      provider,
      isNew: true,
    };
  }

  const updates = {
    email,
    lastLoginAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  // Preserve custom saved display name if Auth doesn't supply one
  if (firebaseUser.displayName?.trim()) {
    updates.name = firebaseUser.displayName.trim();
  }
  if (firebaseUser.photoURL !== undefined) {
    updates.photoURL = firebaseUser.photoURL || null;
  }

  await updateDoc(userRef, updates);
  const currentData = existingSnap.data() || {};
  return {
    uid,
    name: updates.name || currentData.name || name,
    email,
    photoURL: updates.photoURL ?? currentData.photoURL ?? null,
    provider: currentData.provider || provider,
    createdAt: toIsoString(currentData.createdAt),
    isNew: false,
  };
}

/**
 * Fetches the authenticated user's profile document from `users/{uid}`.
 */
export async function getUserProfile(uid) {
  assertDbReady();
  const safeUid = assertValidUid(uid);
  const snap = await getDoc(doc(db, USERS_COLLECTION, safeUid));
  if (!snap.exists()) return null;
  const data = snap.data() || {};
  return {
    uid: safeUid,
    ...data,
    createdAt: toIsoString(data.createdAt),
    lastLoginAt: toIsoString(data.lastLoginAt),
    updatedAt: toIsoString(data.updatedAt),
  };
}

/**
 * Updates the user's display name in `users/{uid}`.
 */
export async function updateUserProfileName(uid, fullName) {
  assertDbReady();
  const safeUid = assertValidUid(uid);
  const cleaned = (fullName || '').trim();
  if (cleaned.length < 2) {
    throw new Error('Full name must be at least 2 characters.');
  }

  const userRef = doc(db, USERS_COLLECTION, safeUid);
  await updateDoc(userRef, {
    uid: safeUid,
    name: cleaned,
    updatedAt: serverTimestamp(),
  });
  return { uid: safeUid, name: cleaned };
}

/**
 * Saves the authenticated user's latest practice configuration on `users/{uid}`.
 */
export async function saveUserPracticeConfig(uid, practiceConfig) {
  assertDbReady();
  const safeUid = assertValidUid(uid);
  const userRef = doc(db, USERS_COLLECTION, safeUid);
  await updateDoc(userRef, {
    uid: safeUid,
    practiceConfig,
    updatedAt: serverTimestamp(),
  });
  return practiceConfig;
}

/**
 * Saves a completed camera practice session under
 * `users/{uid}/practiceSessions/{sessionId}`.
 */
export async function savePracticeSession(uid, sessionData) {
  assertDbReady();
  const safeUid = assertValidUid(uid);

  const sessionsRef = collection(db, USERS_COLLECTION, safeUid, SESSIONS_SUBCOLLECTION);
  const payload = {
    uid: safeUid,
    topic: String(sessionData.topic || 'General Presentation').slice(0, 160),
    topicCategory: String(sessionData.topicCategory || sessionData.topic || 'General Presentation').slice(0, 80),
    language: String(sessionData.language || 'English').slice(0, 32),
    languageLevel: String(sessionData.languageLevel || '').slice(0, 32),
    plannedMinutes: Number(sessionData.plannedMinutes) || 0,
    elapsedSeconds: Math.max(0, Number(sessionData.elapsedSeconds) || 0),
    sentencesPractised: Math.max(0, Number(sessionData.sentencesPractised) || 0),
    repeatCount: Math.max(0, Number(sessionData.repeatCount) || 0),
    speakingSeconds: Math.max(0, Number(sessionData.speakingSeconds) || 0),
    wpm: Math.max(0, Number(sessionData.wpm) || 0),
    fillerCount: Math.max(0, Number(sessionData.fillerCount) || 0),
    eyeContactPercent:
      typeof sessionData.eyeContactPercent === 'number'
        ? Math.max(0, Math.min(100, Math.round(sessionData.eyeContactPercent)))
        : null,
    enabledModules: Array.isArray(sessionData.enabledModules)
      ? sessionData.enabledModules.map(String)
      : [],
    scores: sessionData.scores || null,
    feedback: sessionData.feedback || null,
    completedAt: sessionData.completedAt || new Date().toISOString(),
    createdAt: serverTimestamp(),
  };

  const docRef = await addDoc(sessionsRef, payload);
  return {
    id: docRef.id,
    ...payload,
    createdAt: payload.completedAt,
  };
}

/**
 * Loads the authenticated user's previous practice sessions ordered newest first.
 */
export async function getUserPracticeSessions(uid, maxEntries = 100) {
  assertDbReady();
  const safeUid = assertValidUid(uid);
  const sessionsRef = collection(db, USERS_COLLECTION, safeUid, SESSIONS_SUBCOLLECTION);
  const q = query(
    sessionsRef,
    orderBy('completedAt', 'desc'),
    limit(Math.max(1, Math.min(200, Number(maxEntries) || 100)))
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map(mapSessionDoc);
}

/**
 * Deletes a single practice session belonging to the authenticated user.
 */
export async function deletePracticeSession(uid, sessionId) {
  assertDbReady();
  const safeUid = assertValidUid(uid);
  if (!sessionId || typeof sessionId !== 'string') {
    throw new Error('A valid session ID is required.');
  }
  await deleteDoc(doc(db, USERS_COLLECTION, safeUid, SESSIONS_SUBCOLLECTION, sessionId));
}
