import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from './config/db.js';
import { User } from './models/User.js';
import { Course } from './models/Course.js';
import { Enrollment } from './models/Enrollment.js';
import { SEED_COURSES } from './data/seedCourses.js';
import { addDaysUtc, computeStreakDays, toUtcDateKey } from './utils/activity.js';

function buildRealisticActivityLog(referenceDate: Date = new Date()) {
  // 14-day window with realistic activity counts, including a 4-day streak ending yesterday (-4, -3, -2, -1)
  // so the dashboard opens with "4 Days" and completing a lesson today immediately advances it to "5 Days".
  const pattern: Array<{ offset: number; count: number }> = [
    { offset: -13, count: 1 },
    { offset: -12, count: 2 },
    { offset: -10, count: 1 },
    { offset: -9, count: 3 },
    { offset: -7, count: 2 },
    { offset: -6, count: 1 },
    { offset: -4, count: 2 },
    { offset: -3, count: 1 },
    { offset: -2, count: 3 },
    { offset: -1, count: 2 },
  ];

  return pattern.map(({ offset, count }) => ({
    date: toUtcDateKey(addDaysUtc(referenceDate, offset)),
    count,
  }));
}

export async function runSeed() {
  const now = new Date();
  const studentPasswordHash = await bcrypt.hash('student123', 10);
  const instructorPasswordHash = await bcrypt.hash('instructor123', 10);

  const initialActivityLog = buildRealisticActivityLog(now);
  const initialStreak = computeStreakDays(initialActivityLog, now);
  const yesterday = addDaysUtc(now, -1);

  const student = await User.findOneAndUpdate(
    { email: 'student@academia.dev' },
    {
      $setOnInsert: {
        name: 'Alex Rivera',
        email: 'student@academia.dev',
        passwordHash: studentPasswordHash,
        role: 'student',
        streakDays: initialStreak,
        lastActiveDate: yesterday,
        activityLog: initialActivityLog,
      },
    },
    { upsert: true, new: true }
  );

  await User.findOneAndUpdate(
    { email: 'lead@academia.dev' },
    {
      $setOnInsert: {
        name: 'Elena Rostova',
        email: 'lead@academia.dev',
        passwordHash: instructorPasswordHash,
        role: 'instructor',
        streakDays: 0,
        activityLog: [],
      },
    },
    { upsert: true, new: true }
  );

  const seededCourseDocs = [];
  for (const courseInput of SEED_COURSES) {
    const durationMinutes = courseInput.modules.reduce(
      (sum, mod) => sum + mod.lessons.reduce((lSum, lesson) => lSum + lesson.durationMinutes, 0),
      0
    );

    const course = await Course.findOneAndUpdate(
      { slug: courseInput.slug },
      {
        $set: {
          title: courseInput.title,
          slug: courseInput.slug,
          tagline: courseInput.tagline,
          category: courseInput.category,
          level: courseInput.level,
          instructor: courseInput.instructor,
          durationMinutes,
          rating: courseInput.rating,
          modules: courseInput.modules,
        },
        $setOnInsert: {
          enrolledCount: courseInput.enrolledCount,
        },
      },
      { upsert: true, new: true }
    );
    seededCourseDocs.push(course);
  }

  // Course 1: 12 lessons -> 8 completed = 67% (~65% progress, in-progress)
  const fullStackCourse = seededCourseDocs.find(
    (c) => c.slug === 'modern-fullstack-react-19-node'
  );
  if (fullStackCourse) {
    const allLessonIds = fullStackCourse.modules.flatMap((m) => m.lessons.map((l) => l.id));
    const completedLessons = allLessonIds.slice(0, 8);
    const progressPercent = Math.round((completedLessons.length / allLessonIds.length) * 100);

    await Enrollment.findOneAndUpdate(
      { userId: student._id, courseId: fullStackCourse._id },
      {
        $setOnInsert: {
          userId: student._id,
          courseId: fullStackCourse._id,
          completedLessons,
          lessonNotes: [
            {
              lessonId: allLessonIds[8],
              content:
                'Remember: separate empty states (0 courses enrolled) from network error states with explicit Retry controls.',
              updatedAt: addDaysUtc(now, -1),
            },
            {
              lessonId: allLessonIds[0],
              content:
                'DTO rule: compute progressPercent and streakDays strictly on the server so client state never drifts.',
              updatedAt: addDaysUtc(now, -4),
            },
          ],
          progressPercent,
          lastAccessedLessonId: allLessonIds[8],
          status: 'in-progress',
          enrolledAt: addDaysUtc(now, -13),
        },
      },
      { upsert: true, new: true }
    );
  }

  // Course 6: 7 lessons -> 7 completed = 100% (completed)
  const designSystemsCourse = seededCourseDocs.find(
    (c) => c.slug === 'design-systems-component-architecture'
  );
  if (designSystemsCourse) {
    const allLessonIds = designSystemsCourse.modules.flatMap((m) => m.lessons.map((l) => l.id));

    await Enrollment.findOneAndUpdate(
      { userId: student._id, courseId: designSystemsCourse._id },
      {
        $setOnInsert: {
          userId: student._id,
          courseId: designSystemsCourse._id,
          completedLessons: allLessonIds,
          progressPercent: 100,
          lastAccessedLessonId: allLessonIds[allLessonIds.length - 1],
          status: 'completed',
          enrolledAt: addDaysUtc(now, -14),
        },
      },
      { upsert: true, new: true }
    );
  }

  const [userCount, courseCount, enrollmentCount] = await Promise.all([
    User.countDocuments(),
    Course.countDocuments(),
    Enrollment.countDocuments(),
  ]);

  console.log(
    `Seed complete (idempotent): users=${userCount}, courses=${courseCount}, enrollments=${enrollmentCount}`
  );
}

async function main() {
  try {
    await connectDB();
    await runSeed();
  } catch (err) {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

main();
