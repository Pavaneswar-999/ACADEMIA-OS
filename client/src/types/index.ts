export type CourseCategory =
  | 'Frontend Engineering'
  | 'Distributed Systems'
  | 'UI/UX Architecture'
  | 'Cloud & DevOps'
  | 'Algorithms & DSA';

export type CourseLevel = 'Foundational' | 'Intermediate' | 'Advanced';
export type LessonType = 'article' | 'video' | 'exercise';
export type EnrollmentStatus = 'enrolled' | 'in-progress' | 'completed';

export interface ActivityDay {
  date: string;
  count: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'instructor';
  streakDays: number;
  lastActiveDate: string | null;
  activityLog: ActivityDay[];
  heatmap: ActivityDay[];
}

export interface Instructor {
  name: string;
  title: string;
  avatarUrl: string;
}

export interface CourseTopicRef {
  id: string;
  title: string;
  moduleTitle: string;
}

export interface CourseEnrollmentBadge {
  status: EnrollmentStatus;
  progressPercent: number;
  completedLessonsCount: number;
  lastAccessedLessonId?: string;
}

export interface CourseSummary {
  id: string;
  title: string;
  slug: string;
  tagline: string;
  category: CourseCategory;
  level: CourseLevel;
  instructor: Instructor;
  durationMinutes: number;
  rating: number;
  enrolledCount: number;
  lessonCount: number;
  moduleCount: number;
  topics: CourseTopicRef[];
  enrollment: CourseEnrollmentBadge | null;
}

export interface LessonCheckpoint {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  title: string;
  durationMinutes: number;
  type: LessonType;
  videoUrl?: string;
  videoTitle?: string;
  keyTakeaways?: string[];
  checkpoint?: LessonCheckpoint;
  contentMarkdown: string;
}

export interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface CourseDetail {
  id: string;
  title: string;
  slug: string;
  tagline: string;
  category: CourseCategory;
  level: CourseLevel;
  instructor: Instructor;
  durationMinutes: number;
  rating: number;
  enrolledCount: number;
  lessonCount: number;
  modules: Module[];
}

export interface LessonNoteEntry {
  content: string;
  updatedAt: string;
}

export interface EnrollmentRecord {
  id: string;
  courseId: string;
  completedLessons: string[];
  lessonNotes?: Record<string, LessonNoteEntry>;
  progressPercent: number;
  lastAccessedLessonId: string | null;
  status: EnrollmentStatus;
  enrolledAt: string;
  updatedAt: string;
}

export interface EnrichedEnrollment {
  id: string;
  courseId: string;
  slug: string;
  title: string;
  tagline: string;
  category: CourseCategory;
  level: CourseLevel;
  instructor: Instructor;
  durationMinutes: number;
  rating: number;
  totalLessons: number;
  completedLessons: string[];
  completedCount: number;
  notesCount?: number;
  progressPercent: number;
  lastAccessedLessonId: string | null;
  currentLesson: {
    id: string;
    title: string;
    moduleTitle: string;
    durationMinutes: number;
    type?: LessonType;
    videoUrl?: string;
    videoTitle?: string;
  } | null;
  status: EnrollmentStatus;
  enrolledAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  activeCoursesCount: number;
  completedCoursesCount: number;
  totalLessonsCompleted: number;
  totalLessonsAcrossEnrolled: number;
  aggregateCompletionPercent: number;
  streakDays: number;
  lastActiveDate: string | null;
  heatmap: ActivityDay[];
}

export interface DashboardResponse {
  enrollments: EnrichedEnrollment[];
  resumeCourse: EnrichedEnrollment | null;
  stats: DashboardStats;
}
