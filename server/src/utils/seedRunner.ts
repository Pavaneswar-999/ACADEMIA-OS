import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Course } from '../models/Course.js';
import { Enrollment } from '../models/Enrollment.js';
import { SEED_COURSES } from '../data/seedCourses.js';
import { addDaysUtc, computeStreakDays, toUtcDateKey } from './activity.js';

function buildRealisticActivityLog(referenceDate: Date = new Date()) {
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

  return { userCount, courseCount, enrollmentCount };
}

export async function ensureSeeded(): Promise<void> {
  const [courseCount, demoStudent] = await Promise.all([
    Course.countDocuments(),
    User.findOne({ email: 'student@academia.dev' }).select('_id').lean(),
  ]);

  if (courseCount === 0 || !demoStudent) {
    const stats = await runSeed();
    console.log(
      `Auto-seed complete: users=${stats.userCount}, courses=${stats.courseCount}, enrollments=${stats.enrollmentCount}`
    );
  }
}
