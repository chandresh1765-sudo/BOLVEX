import mongoose from 'mongoose';
import { env } from './env.js';

let isConnected = false;

export function isDatabaseConfigured() {
  return Boolean(env.mongoUri);
}

export function isDatabaseReady() {
  return isConnected && mongoose.connection.readyState === 1;
}

export async function connectDatabase() {
  if (!isDatabaseConfigured()) {
    console.warn(
      '[BOLVEX API] MONGODB_URI is not set. Database persistence is disabled until configured.'
    );
    return false;
  }

  try {
    await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    console.log('[BOLVEX API] Connected to MongoDB.');
    return true;
  } catch (error) {
    isConnected = false;
    console.error('[BOLVEX API] MongoDB connection failed:', error.message);
    return false;
  }
}
