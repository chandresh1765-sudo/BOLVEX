import app from './app.js';
import { env } from './config/env.js';
import { isFirebaseAdminConfigured } from './config/firebaseAdmin.js';

function bootstrap() {
  if (!isFirebaseAdminConfigured()) {
    console.warn(
      '[BOLVEX API] Firebase Admin credentials are not set. Protected endpoints will return 503 until configured.'
    );
  }

  app.listen(env.port, () => {
    console.log(`[BOLVEX API] Server listening on http://localhost:${env.port}`);
  });
}

bootstrap();
