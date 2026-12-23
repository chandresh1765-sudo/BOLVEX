import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  mongoUri: process.env.MONGODB_URI?.trim() || '',
  firebaseProjectId: process.env.FIREBASE_PROJECT_ID?.trim() || '',
  firebaseClientEmail: process.env.FIREBASE_CLIENT_EMAIL?.trim() || '',
  // Support escaped newlines from .env strings
  firebasePrivateKey: process.env.FIREBASE_PRIVATE_KEY
    ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
    : '',
};
