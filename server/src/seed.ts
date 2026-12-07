import { connectDB, disconnectDB } from './config/db.js';
import { runSeed } from './utils/seedRunner.js';

async function main() {
  try {
    await connectDB();
    const { userCount, courseCount, enrollmentCount } = await runSeed();
    console.log(
      `Seed complete (idempotent): users=${userCount}, courses=${courseCount}, enrollments=${enrollmentCount}`
    );
  } catch (err) {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

main();
