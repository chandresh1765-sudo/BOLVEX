import { Router } from 'express';
import { isDatabaseReady } from '../config/db.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { Student } from '../models/Student.js';
import {
  practiceConfigSchema,
  updateProfileSchema,
} from '../validators/studentValidators.js';

const router = Router();

// Every route below requires a valid Firebase ID token and scopes strictly to req.user.uid
router.use(requireAuth);

function requireDatabase(req, res, next) {
  if (!isDatabaseReady()) {
    return res.status(503).json({
      error: 'Database is not connected on the server.',
      code: 'DATABASE_UNAVAILABLE',
    });
  }
  return next();
}

async function getOrCreateStudent(authUser) {
  return Student.findOneAndUpdate(
    { firebaseUid: authUser.uid },
    {
      $setOnInsert: {
        firebaseUid: authUser.uid,
        email: authUser.email,
        fullName: authUser.name,
      },
    },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    }
  ).lean();
}

// GET /api/me — Authenticated student overview (profile, empty/real performance, saved config)
router.get('/', requireDatabase, async (req, res, next) => {
  try {
    const student = await getOrCreateStudent(req.user);

    return res.json({
      profile: {
        fullName: student.fullName || req.user.name,
        email: student.email || req.user.email,
        emailVerified: req.user.emailVerified,
        createdAt: student.createdAt,
      },
      practiceConfig: student.practiceConfig,
      performance: {
        totalSessions: student.performance?.totalSessions ?? 0,
        totalPracticeMinutes: student.performance?.totalPracticeMinutes ?? 0,
        lastPracticeDate: student.performance?.lastPracticeDate ?? null,
        overallProgress: student.performance?.overallProgress ?? null,
      },
    });
  } catch (error) {
    return next(error);
  }
});

// PUT /api/me/profile — Update authenticated student's display name
router.put('/profile', requireDatabase, async (req, res, next) => {
  try {
    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid profile data.',
        code: 'VALIDATION_ERROR',
      });
    }

    const student = await Student.findOneAndUpdate(
      { firebaseUid: req.user.uid },
      {
        $set: { fullName: parsed.data.fullName },
        $setOnInsert: {
          firebaseUid: req.user.uid,
          email: req.user.email,
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).lean();

    return res.json({
      profile: {
        fullName: student.fullName,
        email: student.email,
      },
    });
  } catch (error) {
    return next(error);
  }
});

// GET /api/me/preferences — Load authenticated student's saved practice config
router.get('/preferences', requireDatabase, async (req, res, next) => {
  try {
    const student = await getOrCreateStudent(req.user);
    return res.json({ practiceConfig: student.practiceConfig });
  } catch (error) {
    return next(error);
  }
});

// PUT /api/me/preferences — Persist authenticated student's practice config
router.put('/preferences', requireDatabase, async (req, res, next) => {
  try {
    const parsed = practiceConfigSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid practice configuration.',
        code: 'VALIDATION_ERROR',
      });
    }

    const student = await Student.findOneAndUpdate(
      { firebaseUid: req.user.uid },
      {
        $set: {
          practiceConfig: {
            ...parsed.data,
            customTopic: parsed.data.customTopic.trim(),
          },
        },
        $setOnInsert: {
          firebaseUid: req.user.uid,
          email: req.user.email,
          fullName: req.user.name,
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).lean();

    return res.json({ practiceConfig: student.practiceConfig });
  } catch (error) {
    return next(error);
  }
});

export default router;
