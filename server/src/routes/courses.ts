import { Router } from 'express';
import { Course, ICourse } from '../models/Course.js';
import { Enrollment } from '../models/Enrollment.js';
import { AuthenticatedRequest, optionalAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

function countCourseLessons(course: Pick<ICourse, 'modules'>): number {
  return course.modules.reduce((acc, mod) => acc + mod.lessons.length, 0);
}

router.get('/', optionalAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { search, category, level } = req.query as {
      search?: string;
      category?: string;
      level?: string;
    };

    const filter: Record<string, unknown> = {};
    if (category && category !== 'All') {
      filter.category = category;
    }
    if (level && level !== 'All') {
      filter.level = level;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { title: regex },
        { tagline: regex },
        { category: regex },
        { 'modules.title': regex },
        { 'modules.lessons.title': regex },
      ];
    }

    const courses = await Course.find(filter).sort({ createdAt: 1 }).lean();

    const enrollmentMap = new Map<
      string,
      { status: string; progressPercent: number; completedLessonsCount: number; lastAccessedLessonId?: string }
    >();

    if (req.user) {
      const enrollments = await Enrollment.find({ userId: req.user.userId }).lean();
      for (const enrollment of enrollments) {
        enrollmentMap.set(enrollment.courseId.toString(), {
          status: enrollment.status,
          progressPercent: enrollment.progressPercent,
          completedLessonsCount: enrollment.completedLessons.length,
          lastAccessedLessonId: enrollment.lastAccessedLessonId,
        });
      }
    }

    const payload = courses.map((course) => {
      const lessonCount = countCourseLessons(course);
      const moduleCount = course.modules.length;
      const topics = course.modules.flatMap((m) =>
        m.lessons.map((l) => ({ id: l.id, title: l.title, moduleTitle: m.title }))
      );

      return {
        id: course._id.toString(),
        title: course.title,
        slug: course.slug,
        tagline: course.tagline,
        category: course.category,
        level: course.level,
        instructor: course.instructor,
        durationMinutes: course.durationMinutes,
        rating: course.rating,
        enrolledCount: course.enrolledCount,
        lessonCount,
        moduleCount,
        topics,
        enrollment: enrollmentMap.get(course._id.toString()) ?? null,
      };
    });

    res.json({ courses: payload });
  } catch (err) {
    next(err);
  }
});

router.get('/:slug', optionalAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const course = await Course.findOne({ slug: req.params.slug }).lean();
    if (!course) {
      throw new AppError('Course not found.', 404);
    }

    let enrollment = null;
    if (req.user) {
      const found = await Enrollment.findOne({
        userId: req.user.userId,
        courseId: course._id,
      }).lean();

      if (found) {
        const notesMap: Record<string, { content: string; updatedAt: Date }> = {};
        for (const note of found.lessonNotes ?? []) {
          notesMap[note.lessonId] = { content: note.content, updatedAt: note.updatedAt };
        }

        enrollment = {
          id: found._id.toString(),
          courseId: found.courseId.toString(),
          completedLessons: found.completedLessons,
          lessonNotes: notesMap,
          progressPercent: found.progressPercent,
          lastAccessedLessonId: found.lastAccessedLessonId ?? null,
          status: found.status,
          enrolledAt: found.enrolledAt,
          updatedAt: found.updatedAt,
        };
      }
    }

    res.json({
      course: {
        id: course._id.toString(),
        title: course.title,
        slug: course.slug,
        tagline: course.tagline,
        category: course.category,
        level: course.level,
        instructor: course.instructor,
        durationMinutes: course.durationMinutes,
        rating: course.rating,
        enrolledCount: course.enrolledCount,
        lessonCount: countCourseLessons(course),
        modules: course.modules,
      },
      enrollment,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
