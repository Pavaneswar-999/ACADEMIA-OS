import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { createApp } from './app.js';

async function start() {
  try {
    await connectDB();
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
