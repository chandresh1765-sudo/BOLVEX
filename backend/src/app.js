import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { isDatabaseReady } from './config/db.js';
import { isFirebaseAdminConfigured } from './config/firebaseAdmin.js';
import studentRoutes from './routes/studentRoutes.js';

const app = express();

const allowedOrigins = env.clientOrigin
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS policy.'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '64kb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'bolvex-api',
    databaseConnected: isDatabaseReady(),
    firebaseAdminConfigured: isFirebaseAdminConfigured(),
  });
});

app.use('/api/me', studentRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

// Centralized error handler — never expose internal stack traces to clients
app.use((err, _req, res, _next) => {
  console.error('[BOLVEX API] Unhandled error:', err.message);
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

export default app;
