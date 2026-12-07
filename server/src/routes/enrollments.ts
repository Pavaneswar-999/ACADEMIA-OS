import { Router } from 'express';
import { Course, ICourse, LessonType } from '../models/Course.js';
import { Enrollment, IEnrollment } from '../models/Enrollment.js';
import { User } from '../models/User.js';
import { AuthenticatedRequest, requireAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  buildHeatmapWindow,
  computeStreakDays,
  updateActivityForToday,
} from '../utils/activity.js';

const router = Router();

interface OrderedLessonMeta {
  id: string;
  title: string;
  moduleTitle: string;
  durationMinutes: number;
  type: LessonType;
  videoUrl?: string;
  videoTitle?: string;
}

function getOrderedLessonIds(course: Pick<ICourse, 'modules'>): OrderedLessonMeta[] {
  return course.modules.flatMap((mod) =>
    mod.lessons.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      moduleTitle: mod.title,
      durationMinutes: lesson.durationMinutes,
      type: lesson.type,
      videoUrl: lesson.videoUrl,
      videoTitle: lesson.videoTitle,
    }))
  );
}

function serializeNotesMap(enrollment: Pick<IEnrollment, 'lessonNotes'>) {
  const notesMap: Record<string, { content: string; updatedAt: Date }> = {};
  for (const note of enrollment.lessonNotes ?? []) {
    notesMap[note.lessonId] = { content: note.content, updatedAt: note.updatedAt };
  }
  return notesMap;
}

function serializeEnrollment(enrollment: IEnrollment) {
  return {
    id: enrollment._id.toString(),
    courseId: enrollment.courseId.toString(),
    completedLessons: enrollment.completedLessons,
    lessonNotes: serializeNotesMap(enrollment),
    progressPercent: enrollment.progressPercent,
    lastAccessedLessonId: enrollment.lastAccessedLessonId ?? null,
    status: enrollment.status,
    enrolledAt: enrollment.enrolledAt,
    updatedAt: enrollment.updatedAt,
  };
}

router.get('/me', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.userId;
    const [user, enrollments] = await Promise.all([
      User.findById(userId),
      Enrollment.find({ userId }).sort({ updatedAt: -1 }).lean(),
    ]);

    if (!user) {
      throw new AppError('User account not found.', 404);
    }

    const courseIds = enrollments.map((e) => e.courseId);
    const courses = await Course.find({ _id: { $in: courseIds } }).lean();
    const courseMap = new Map(courses.map((c) => [c._id.toString(), c]));

    let totalLessonsCompleted = 0;
    let totalLessonsAcrossEnrolled = 0;
    let completedCoursesCount = 0;

    const enrichedEnrollments = enrollments
      .map((enrollment) => {
        const course = courseMap.get(enrollment.courseId.toString());
        if (!course) return null;

        const orderedLessons = getOrderedLessonIds(course);
        const totalLessons = orderedLessons.length;
        const completedSet = new Set(enrollment.completedLessons);

        totalLessonsCompleted += enrollment.completedLessons.length;
        totalLessonsAcrossEnrolled += totalLessons;
        if (enrollment.status === 'completed') {
          completedCoursesCount += 1;
        }

        const nextIncompleteLesson =
          orderedLessons.find((l) => !completedSet.has(l.id)) ??
          orderedLessons[orderedLessons.length - 1] ??
          null;

        const lastAccessedLesson =
          orderedLessons.find((l) => l.id === enrollment.lastAccessedLessonId) ??
          nextIncompleteLesson;

        const currentLesson =
          lastAccessedLesson && !completedSet.has(lastAccessedLesson.id)
            ? lastAccessedLesson
            : nextIncompleteLesson;

        return {
          id: enrollment._id.toString(),
          courseId: course._id.toString(),
          slug: course.slug,
          title: course.title,
          tagline: course.tagline,
          category: course.category,
          level: course.level,
          instructor: course.instructor,
          durationMinutes: course.durationMinutes,
          rating: course.rating,
          totalLessons,
          completedLessons: enrollment.completedLessons,
          completedCount: enrollment.completedLessons.length,
          notesCount: enrollment.lessonNotes?.length ?? 0,
          progressPercent: enrollment.progressPercent,
          lastAccessedLessonId: enrollment.lastAccessedLessonId ?? currentLesson?.id ?? null,
          currentLesson,
          status: enrollment.status,
          enrolledAt: enrollment.enrolledAt,
          updatedAt: enrollment.updatedAt,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    const aggregateCompletionPercent =
      totalLessonsAcrossEnrolled > 0
        ? Math.round((totalLessonsCompleted / totalLessonsAcrossEnrolled) * 100)
        : 0;

    const streakDays = computeStreakDays(user.activityLog);
    if (user.streakDays !== streakDays) {
      user.streakDays = streakDays;
      await user.save();
    }

    const resumeTarget =
      enrichedEnrollments.find((e) => e.status === 'in-progress') ??
      enrichedEnrollments.find((e) => e.status === 'enrolled') ??
      enrichedEnrollments[0] ??
      null;

    res.json({
      enrollments: enrichedEnrollments,
      resumeCourse: resumeTarget,
      stats: {
        activeCoursesCount: enrichedEnrollments.length,
        completedCoursesCount,
        totalLessonsCompleted,
        totalLessonsAcrossEnrolled,
        aggregateCompletionPercent,
        streakDays,
        lastActiveDate: user.lastActiveDate ?? null,
        heatmap: buildHeatmapWindow(user.activityLog, 30),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/:courseId', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.userId;
    const courseId = String(req.params.courseId);

    const course = await Course.findById(courseId);
    if (!course) {
      throw new AppError('Course not found.', 404);
    }

    const existing = await Enrollment.findOne({ userId, courseId: course._id });
    if (existing) {
      res.json({
        enrollment: serializeEnrollment(existing),
        alreadyEnrolled: true,
      });
      return;
    }

    const firstLessonId = course.modules[0]?.lessons[0]?.id;
    const enrollment = await Enrollment.create({
      userId,
      courseId: course._id,
      completedLessons: [],
      lessonNotes: [],
      progressPercent: 0,
      lastAccessedLessonId: firstLessonId,
      status: 'enrolled',
    });

    await Course.updateOne({ _id: course._id }, { $inc: { enrolledCount: 1 } });

    res.status(201).json({
      enrollment: serializeEnrollment(enrollment),
      alreadyEnrolled: false,
    });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/:courseId/lessons/:lessonId/toggle',
  requireAuth,
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const userId = req.user!.userId;
      const courseId = String(req.params.courseId);
      const lessonId = String(req.params.lessonId);

      const [course, user] = await Promise.all([
        Course.findById(courseId),
        User.findById(userId),
      ]);

      if (!course) {
        throw new AppError('Course not found.', 404);
      }
      if (!user) {
        throw new AppError('User account not found.', 404);
      }

      const orderedLessons = getOrderedLessonIds(course);
      const lessonExists = orderedLessons.some((l) => l.id === lessonId);
      if (!lessonExists) {
        throw new AppError('Lesson not found in this course.', 404);
      }

      let enrollment = await Enrollment.findOne({ userId, courseId: course._id });
      if (!enrollment) {
        enrollment = await Enrollment.create({
          userId,
          courseId: course._id,
          completedLessons: [],
          lessonNotes: [],
          progressPercent: 0,
          lastAccessedLessonId: lessonId,
          status: 'enrolled',
        });
        await Course.updateOne({ _id: course._id }, { $inc: { enrolledCount: 1 } });
      }

      const completedSet = new Set(enrollment.completedLessons);
      let activityDelta = 0;

      if (completedSet.has(lessonId)) {
        completedSet.delete(lessonId);
        activityDelta = -1;
      } else {
        completedSet.add(lessonId);
        activityDelta = 1;
      }

      const totalLessons = orderedLessons.length;
      const completedLessons = orderedLessons
        .filter((l) => completedSet.has(l.id))
        .map((l) => l.id);

      const progressPercent =
        totalLessons > 0 ? Math.round((completedLessons.length / totalLessons) * 100) : 0;

      let status: 'enrolled' | 'in-progress' | 'completed' = 'enrolled';
      if (totalLessons > 0 && completedLessons.length >= totalLessons) {
        status = 'completed';
      } else if (completedLessons.length > 0) {
        status = 'in-progress';
      }

      const currentIdx = orderedLessons.findIndex((l) => l.id === lessonId);
      const nextLesson =
        activityDelta > 0
          ? orderedLessons.slice(currentIdx + 1).find((l) => !completedSet.has(l.id)) ??
            orderedLessons.find((l) => !completedSet.has(l.id)) ??
            orderedLessons[currentIdx]
          : orderedLessons[currentIdx];

      enrollment.completedLessons = completedLessons;
      enrollment.progressPercent = progressPercent;
      enrollment.status = status;
      enrollment.lastAccessedLessonId = nextLesson?.id ?? lessonId;
      await enrollment.save();

      const now = new Date();
      user.activityLog = updateActivityForToday(user.activityLog, activityDelta, now);
      user.streakDays = computeStreakDays(user.activityLog, now);
      if (activityDelta > 0) {
        user.lastActiveDate = now;
      }
      await user.save();

      res.json({
        completed: completedSet.has(lessonId),
        enrollment: serializeEnrollment(enrollment),
        userStats: {
          streakDays: user.streakDays,
          lastActiveDate: user.lastActiveDate ?? null,
          activityLog: user.activityLog,
          heatmap: buildHeatmapWindow(user.activityLog, 30, now),
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.put(
  '/:courseId/lessons/:lessonId/notes',
  requireAuth,
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const userId = req.user!.userId;
      const courseId = String(req.params.courseId);
      const lessonId = String(req.params.lessonId);
      const { content } = req.body as { content?: unknown };

      if (typeof content !== 'string') {
        throw new AppError('Note content must be a string.', 400);
      }

      const trimmed = content.trim();
      if (trimmed.length > 10000) {
        throw new AppError('Study note cannot exceed 10,000 characters.', 400);
      }

      const course = await Course.findById(courseId);
      if (!course) {
        throw new AppError('Course not found.', 404);
      }

      const orderedLessons = getOrderedLessonIds(course);
      if (!orderedLessons.some((l) => l.id === lessonId)) {
        throw new AppError('Lesson not found in this course.', 404);
      }

      let enrollment = await Enrollment.findOne({ userId, courseId: course._id });
      if (!enrollment) {
        enrollment = await Enrollment.create({
          userId,
          courseId: course._id,
          completedLessons: [],
          lessonNotes: [],
          progressPercent: 0,
          lastAccessedLessonId: lessonId,
          status: 'enrolled',
        });
        await Course.updateOne({ _id: course._id }, { $inc: { enrolledCount: 1 } });
      }

      const now = new Date();
      const existingIdx = enrollment.lessonNotes.findIndex((n) => n.lessonId === lessonId);
      if (!trimmed) {
        if (existingIdx >= 0) {
          enrollment.lessonNotes.splice(existingIdx, 1);
        }
      } else if (existingIdx >= 0) {
        enrollment.lessonNotes[existingIdx].content = trimmed;
        enrollment.lessonNotes[existingIdx].updatedAt = now;
      } else {
        enrollment.lessonNotes.push({
          lessonId,
          content: trimmed,
          updatedAt: now,
        });
      }

      enrollment.lastAccessedLessonId = lessonId;
      await enrollment.save();

      res.json({
        lessonId,
        content: trimmed,
        updatedAt: now,
        enrollment: serializeEnrollment(enrollment),
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
