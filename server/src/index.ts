import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { createApp } from './app.js';
import { ensureSeeded } from './utils/seedRunner.js';

async function start() {
  try {
    await connectDB();
    await ensureSeeded();
    const app = createApp();
    app.listen(env.port, () => {
      console.log(`Academia server listening on http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('Failed to start Academia server:', err);
    process.exit(1);
  }
}

start();
