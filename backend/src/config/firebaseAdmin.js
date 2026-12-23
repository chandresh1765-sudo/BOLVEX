import admin from 'firebase-admin';
import { env } from './env.js';

let firebaseAuth = null;

export function isFirebaseAdminConfigured() {
  return Boolean(
    env.firebaseProjectId && env.firebaseClientEmail && env.firebasePrivateKey
  );
}

export function getFirebaseAdminAuth() {
  if (firebaseAuth) return firebaseAuth;

  if (!isFirebaseAdminConfigured()) {
    return null;
  }

  if (admin.apps.length === 0) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: env.firebaseProjectId,
        clientEmail: env.firebaseClientEmail,
        privateKey: env.firebasePrivateKey,
      }),
    });
  }

  firebaseAuth = admin.auth();
  return firebaseAuth;
}
