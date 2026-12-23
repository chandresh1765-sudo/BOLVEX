import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { isFirebaseAdminConfigured } from './config/firebaseAdmin.js';
import studentRoutes from './routes/studentRoutes.js';

const app = express();

const allowedOrigins = env.clientOrigin
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter((o) => Boolean(o) && o !== '*');

const corsOptions = {
  origin(origin, callback) {
    // Allow non-browser / same-origin requests with no Origin header
    if (!origin) {
      return callback(null, true);
    }

    const normalizedOrigin = origin.trim().replace(/\/+$/, '');
    if (allowedOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }

    const corsError = new Error('Origin not allowed by CORS policy.');
    corsError.status = 403;
    return callback(corsError);
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  credentials: true,
  optionsSuccessStatus: 204,
};

app.use(
  helmet({
    // API is consumed cross-origin by the separate frontend deployment
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(cors(corsOptions));
// Explicitly handle OPTIONS preflight requests in Express 5
app.options('/{*splat}', cors(corsOptions));
app.use(express.json({ limit: '64kb' }));

app.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'bolvex-api',
    health: '/api/health',
  });
});

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'bolvex-api',
    authMode: 'firebase',
    firebaseAdminConfigured: isFirebaseAdminConfigured(),
  });
});

app.use('/api/me', studentRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

// Centralized error handler — never expose internal stack traces to clients
app.use((err, _req, res, _next) => {
  if (err.status === 403) {
    return res.status(403).json({ error: err.message });
  }
  console.error('[BOLVEX API] Unhandled error:', err.message);
  return res.status(500).json({ error: 'An unexpected server error occurred.' });
});

export default app;
