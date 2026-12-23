import { getFirebaseAdminAuth } from '../config/firebaseAdmin.js';

export async function requireAuth(req, res, next) {
  const adminAuth = getFirebaseAdminAuth();
  if (!adminAuth) {
    return res.status(503).json({
      error: 'Authentication verification is not configured on the server.',
      code: 'AUTH_NOT_CONFIGURED',
    });
  }

  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Missing or invalid authorization token.',
      code: 'UNAUTHORIZED',
    });
  }

  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).json({
      error: 'Authorization token is empty.',
      code: 'UNAUTHORIZED',
    });
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = {
      uid: decoded.uid,
      email: decoded.email || '',
      name: decoded.name || '',
      emailVerified: Boolean(decoded.email_verified),
    };
    return next();
  } catch {
    return res.status(401).json({
      error: 'Invalid or expired session token.',
      code: 'INVALID_TOKEN',
    });
  }
}
