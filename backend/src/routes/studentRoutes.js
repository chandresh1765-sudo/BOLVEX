import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import {
  practiceConfigSchema,
  updateProfileSchema,
} from '../validators/studentValidators.js';

const router = Router();

// Every route below requires a valid Firebase ID token and scopes strictly to req.user.uid
router.use(requireAuth);

// GET /api/me — Authenticated student overview backed by Firebase Auth (no MongoDB required)
router.get('/', (req, res) => {
  return res.json({
    profile: {
      uid: req.user.uid,
      fullName: req.user.name,
      email: req.user.email,
      emailVerified: req.user.emailVerified,
    },
    // Null tells the frontend to preserve its per-UID localStorage practice preferences
    practiceConfig: null,
    performance: {
      totalSessions: 0,
      totalPracticeMinutes: 0,
      lastPracticeDate: null,
      overallProgress: null,
    },
    storage: 'client',
  });
});

// PUT /api/me/profile — Validate display name updates (persisted client-side via Firebase Auth)
router.put('/profile', (req, res) => {
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid profile data.',
      code: 'VALIDATION_ERROR',
    });
  }

  return res.json({
    profile: {
      uid: req.user.uid,
      fullName: parsed.data.fullName,
      email: req.user.email,
    },
  });
});

// GET /api/me/preferences — Preferences are stored per Firebase UID in localStorage for now
router.get('/preferences', (_req, res) => {
  return res.json({
    practiceConfig: null,
    storage: 'client',
  });
});

// PUT /api/me/preferences — Validate practice config payload without requiring MongoDB
router.put('/preferences', (req, res) => {
  const parsed = practiceConfigSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid practice configuration.',
      code: 'VALIDATION_ERROR',
    });
  }

  return res.json({
    practiceConfig: {
      ...parsed.data,
      customTopic: parsed.data.customTopic.trim(),
    },
    storage: 'client',
  });
});

export default router;
