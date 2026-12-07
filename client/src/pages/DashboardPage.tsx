import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  Layers,
  NotebookPen,
  Play,
  RefreshCw,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { ActivityHeatmap } from '../components/ActivityHeatmap';
import { useAuth } from '../context/AuthContext';
import { api, ApiError } from '../lib/api';
import type { DashboardResponse } from '../types';

type CourseFilterTab = 'All' | 'In Progress' | 'Completed';

function formatHours(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function ProgressRing({ percent }: { percent: number }) {
  const size = 56;
  const strokeWidth = 5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, percent)) / 100) * circumference;

  return (
    <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255, 255, 255, 0.22)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#B7D3C4"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-500"
        />
      </svg>
      <span className="absolute font-mono text-xs font-semibold text-[#FFFFFF] tabular-nums">
        {percent}%
      </span>
    </div>
  );
}

export function DashboardPage() {
  const { user, syncUserStats, setActiveCourse } = useAuth();
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<CourseFilterTab>('All');
  const [inlinePreviewActive, setInlinePreviewActive] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.getMyEnrollments();
      setData(response);
      if (response.resumeCourse) {
        setActiveCourse({
          title: response.resumeCourse.title,
          slug: response.resumeCourse.slug,
        });
      }
      syncUserStats({
        streakDays: response.stats.streakDays,
        lastActiveDate: response.stats.lastActiveDate,
        activityLog: user?.activityLog ?? [],
        heatmap: response.stats.heatmap,
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  }, [syncUserStats, setActiveCourse, user?.activityLog]);

  useEffect(() => {
    loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredEnrollments = useMemo(() => {
    if (!data) return [];
    if (tab === 'In Progress') {
      return data.enrollments.filter((e) => e.status === 'in-progress' || e.status === 'enrolled');
    }
    if (tab === 'Completed') {
      return data.enrollments.filter((e) => e.status === 'completed');
    }
    return data.enrollments;
  }, [data, tab]);

  const tabCounts = useMemo(() => {
    if (!data) return { All: 0, 'In Progress': 0, Completed: 0 };
    return {
      All: data.enrollments.length,
      'In Progress': data.enrollments.filter((e) => e.status !== 'completed').length,
      Completed: data.enrollments.filter((e) => e.status === 'completed').length,
    };
  }, [data]);

  return (
    <AppShell breadcrumbs={[{ label: 'Dashboard' }]}>
      <div className="mx-auto w-full max-w-[1520px] px-5 py-6 sm:px-8 sm:py-8 lg:px-10">
        {/* Editorial Page Heading */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-serif text-3xl tracking-tight text-[#141413] sm:text-4xl">
              Welcome back, {user?.name?.split(' ')[0] || 'Student'}
            </h1>
            <p className="mt-1 text-sm text-[#57554F]">
              Active tracks, video modules, study notes, and server-verified progress metrics.
            </p>
          </div>
          <Link
            to="/courses"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#141413]/12 bg-[#FFFFFF] px-4 text-sm font-semibold text-[#141413] transition-colors hover:border-[#141413]/25 hover:bg-[#EFECE6] sm:min-h-[40px] sm:w-auto"
          >
            <BookOpen className="h-4 w-4 text-[#1B4332]" strokeWidth={1.75} />
            <span>Browse Catalog</span>
          </Link>
        </div>

        {loading ? (
          <div className="space-y-6" aria-label="Loading dashboard">
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="h-72 animate-pulse rounded-2xl border border-[#141413]/10 bg-[#FFFFFF] lg:col-span-8" />
              <div className="h-72 animate-pulse rounded-2xl border border-[#141413]/10 bg-[#FFFFFF] lg:col-span-4" />
            </div>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-12">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-28 animate-pulse rounded-2xl border border-[#141413]/10 bg-[#FFFFFF] lg:col-span-3"
                />
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" strokeWidth={1.75} />
              <div>
                <h2 className="text-sm font-semibold text-rose-950">Unable to load dashboard</h2>
                <p className="mt-0.5 text-xs text-rose-800">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={loadDashboard}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-rose-300 bg-[#FFFFFF] px-4 text-xs font-semibold text-rose-900 transition-colors hover:bg-rose-100"
            >
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Retry</span>
            </button>
          </div>
        ) : data ? (
          <div className="space-y-6 sm:space-y-8">
            {/* Top Tier: 8-Column Resume Learning Spotlight + Video Preview | 4-Column 30-Day Activity Matrix */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="lg:col-span-8">
                {data.resumeCourse ? (
                  <section
                    aria-label="Resume learning"
                    className="flex h-full flex-col justify-between rounded-2xl border border-[#141413]/10 bg-[#FFFFFF] p-5 sm:p-6"
                  >
                    <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 xl:items-center">
                      <div className="min-w-0 space-y-3.5 xl:col-span-7">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="inline-flex items-center gap-1.5 rounded-md bg-[#E9F0EC] px-2.5 py-1 font-semibold text-[#1B4332]">
                            <Play className="h-3 w-3 fill-current" strokeWidth={1.75} />
                            Resume Learning
                          </span>
                          <span className="text-[#57554F]">{data.resumeCourse.category}</span>
                          <span className="text-[#57554F]/50">•</span>
                          <span className="font-mono text-[#57554F] tabular-nums">
                            {data.resumeCourse.completedCount}/{data.resumeCourse.totalLessons} lessons
                          </span>
                        </div>

                        <h2 className="font-serif text-2xl leading-snug tracking-tight text-[#141413] sm:text-[28px]">
                          {data.resumeCourse.title}
                        </h2>

                        {data.resumeCourse.currentLesson && (
                          <div className="rounded-xl border border-[#141413]/10 bg-[#EFECE6] p-3.5">
                            <p className="text-[11px] font-medium text-[#57554F]">
                              {data.resumeCourse.currentLesson.moduleTitle}
                            </p>
                            <p className="mt-1 text-sm font-semibold text-[#141413]">
                              {data.resumeCourse.currentLesson.title}
                            </p>
                            <p className="mt-1 text-xs text-[#57554F] tabular-nums">
                              {data.resumeCourse.currentLesson.durationMinutes} min · Video &amp;
                              Checkpoint
                            </p>
                          </div>
                        )}

                        <div className="flex items-center gap-3 pt-0.5">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#EFECE6]">
                            <div
                              className="h-full rounded-full bg-[#1B4332] transition-all duration-300"
                              style={{ width: `${data.resumeCourse.progressPercent}%` }}
                            />
                          </div>
                          <span className="font-mono text-xs font-semibold text-[#141413] tabular-nums">
                            {data.resumeCourse.progressPercent}%
                          </span>
                        </div>

                        <div className="pt-0.5">
                          <Link
                            to={`/courses/${data.resumeCourse.slug}${
                              data.resumeCourse.currentLesson
                                ? `?lesson=${encodeURIComponent(data.resumeCourse.currentLesson.id)}`
                                : ''
                            }`}
                            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-5 text-sm font-semibold text-[#F6F4EF] transition-colors hover:bg-[#2D6A4F] sm:w-auto"
                          >
                            <span>Continue Lesson</span>
                            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                          </Link>
                        </div>
                      </div>

                      {/* Video Thumbnail / Inline Preview */}
                      <div className="xl:col-span-5">
                        <div className="overflow-hidden rounded-xl border border-[#141413]/15 bg-[#141413]">
                          {inlinePreviewActive && data.resumeCourse.currentLesson?.videoUrl ? (
                            <div className="aspect-video w-full">
                              <iframe
                                src={data.resumeCourse.currentLesson.videoUrl}
                                title={
                                  data.resumeCourse.currentLesson.videoTitle ||
                                  data.resumeCourse.currentLesson.title
                                }
                                className="h-full w-full"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                referrerPolicy="strict-origin-when-cross-origin"
                                allowFullScreen
                              />
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setInlinePreviewActive(true)}
                              className="group relative flex aspect-video w-full flex-col items-center justify-center gap-2.5 bg-gradient-to-br from-[#232220] to-[#141413] p-4 text-center transition-colors hover:from-[#2C2A27]"
                            >
                              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-[#1B4332] text-[#F6F4EF] transition-transform duration-200 group-hover:scale-105 group-hover:bg-[#2D6A4F]">
                                <Play className="ml-0.5 h-5 w-5 fill-current" strokeWidth={1.75} />
                              </span>
                              <span className="line-clamp-1 max-w-full px-2 text-xs font-medium text-[#F6F4EF]">
                                {data.resumeCourse.currentLesson?.videoTitle ||
                                  data.resumeCourse.currentLesson?.title ||
                                  'Preview Lesson Video'}
                              </span>
                              <span className="text-[11px] text-[#C7C4BC]">
                                Click to preview video inline
                              </span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </section>
                ) : (
                  <section className="flex h-full flex-col items-start justify-between gap-4 rounded-2xl border border-[#141413]/10 bg-[#FFFFFF] p-6 sm:flex-row sm:items-center">
                    <div>
                      <h2 className="font-serif text-2xl text-[#141413]">
                        Start your first technical track
                      </h2>
                      <p className="mt-1 text-sm text-[#57554F]">
                        Explore curated courses in React, Distributed Systems, Cloud, and Indexing.
                      </p>
                    </div>
                    <Link
                      to="/courses"
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-5 text-sm font-semibold text-[#F6F4EF] transition-colors hover:bg-[#2D6A4F] sm:w-auto"
                    >
                      <span>Explore Catalog</span>
                      <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                    </Link>
                  </section>
                )}
              </div>

              <div className="lg:col-span-4">
                <ActivityHeatmap days={data.stats.heatmap} />
              </div>
            </div>

            {/* Middle Tier: Asymmetric 4-Card Metric Strip with Varied Data Density */}
            <section
              aria-label="Key learning metrics"
              className="grid grid-cols-2 gap-4 lg:grid-cols-12"
            >
              {/* Deep Pine Anchor Card (4 cols) */}
              <div className="col-span-2 flex items-center justify-between gap-4 rounded-2xl border border-[#1B4332] bg-[#1B4332] p-5 text-[#F6F4EF] sm:col-span-1 lg:col-span-4">
                <div>
                  <span className="text-xs font-medium text-[#C8DDD1]">Aggregate Completion</span>
                  <p className="mt-1 font-serif text-3xl tracking-tight text-[#FFFFFF]">
                    {data.stats.aggregateCompletionPercent}%
                  </p>
                  <p className="mt-1 text-xs text-[#C8DDD1] tabular-nums">
                    {data.stats.totalLessonsCompleted} of {data.stats.totalLessonsAcrossEnrolled}{' '}
                    enrolled lessons
                  </p>
                </div>
                <ProgressRing percent={data.stats.aggregateCompletionPercent} />
              </div>

              {/* Active Courses (3 cols) */}
              <div className="flex flex-col justify-between rounded-2xl border border-[#141413]/10 bg-[#FFFFFF] p-5 lg:col-span-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#57554F]">Active Tracks</span>
                  <Layers className="h-4 w-4 text-[#1B4332]" strokeWidth={1.75} />
                </div>
                <div className="mt-3">
                  <p className="text-2xl font-semibold tracking-tight text-[#141413] tabular-nums sm:text-3xl">
                    {data.stats.activeCoursesCount}
                  </p>
                  <p className="mt-1 text-xs text-[#57554F] tabular-nums">
                    {data.stats.completedCoursesCount} completed
                  </p>
                </div>
              </div>

              {/* Lessons Completed (3 cols) */}
              <div className="flex flex-col justify-between rounded-2xl border border-[#141413]/10 bg-[#EFECE6] p-5 lg:col-span-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#57554F]">Lessons Verified</span>
                  <CheckCircle2 className="h-4 w-4 text-[#1B4332]" strokeWidth={1.75} />
                </div>
                <div className="mt-3">
                  <p className="text-2xl font-semibold tracking-tight text-[#141413] tabular-nums sm:text-3xl">
                    {data.stats.totalLessonsCompleted}
                  </p>
                  <p className="mt-1 text-xs text-[#57554F]">Server-computed</p>
                </div>
              </div>

              {/* Streak (2 cols) */}
              <div className="col-span-2 flex flex-col justify-between rounded-2xl border border-[#141413]/10 bg-[#FFFFFF] p-5 sm:col-span-1 lg:col-span-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#57554F]">Streak</span>
                  <Flame className="h-4 w-4 text-amber-600" strokeWidth={1.75} />
                </div>
                <div className="mt-3">
                  <p className="text-2xl font-semibold tracking-tight text-[#141413] tabular-nums sm:text-3xl">
                    {data.stats.streakDays}
                    <span className="ml-1 text-sm font-medium text-[#57554F]">
                      {data.stats.streakDays === 1 ? 'day' : 'days'}
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-[#57554F]">Active cadence</p>
                </div>
              </div>
            </section>

            {/* Lower Tier: 3-Column Course Grid with Category Tags & Syllabus Links */}
            <section aria-label="My enrolled courses" className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="font-serif text-2xl tracking-tight text-[#141413]">My Courses</h2>

                <div
                  role="tablist"
                  aria-label="Filter enrolled courses"
                  className="inline-flex w-full rounded-xl border border-[#141413]/10 bg-[#EFECE6] p-1 sm:w-auto"
                >
                  {(['All', 'In Progress', 'Completed'] as CourseFilterTab[]).map((item) => {
                    const active = tab === item;
                    return (
                      <button
                        key={item}
                        role="tab"
                        aria-selected={active}
                        type="button"
                        onClick={() => setTab(item)}
                        className={`flex-1 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:flex-initial ${
                          active
                            ? 'bg-[#FFFFFF] text-[#141413] shadow-xs'
                            : 'text-[#57554F] hover:text-[#141413]'
                        }`}
                      >
                        {item}{' '}
                        <span className="ml-1 text-[#57554F] tabular-nums">
                          ({tabCounts[item]})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {filteredEnrollments.length === 0 ? (
                <div className="rounded-2xl border border-[#141413]/10 bg-[#FFFFFF] p-8 text-center">
                  <p className="text-sm font-semibold text-[#141413]">
                    No courses in &ldquo;{tab}&rdquo; yet.
                  </p>
                  <p className="mt-1 text-xs text-[#57554F]">
                    Switch filter tabs or enroll in a new track from the catalog.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {filteredEnrollments.map((course) => {
                    const isComplete = course.status === 'completed';
                    return (
                      <article
                        key={course.id}
                        className="flex flex-col justify-between rounded-2xl border border-[#141413]/10 bg-[#FFFFFF] p-5 transition-colors hover:border-[#141413]/22"
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="rounded-md border border-[#141413]/10 bg-[#EFECE6] px-2.5 py-1 text-[11px] font-medium text-[#141413]">
                              {course.category}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                                isComplete
                                  ? 'bg-[#E9F0EC] text-[#1B4332]'
                                  : 'bg-amber-50 text-amber-900'
                              }`}
                            >
                              {isComplete ? 'Completed' : 'In Progress'}
                            </span>
                          </div>

                          <h3 className="mt-3.5 text-base font-semibold leading-snug text-[#141413]">
                            {course.title}
                          </h3>
                          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#57554F]">
                            {course.tagline}
                          </p>
                        </div>

                        <div className="mt-5 space-y-4">
                          <div>
                            <div className="mb-1.5 flex items-center justify-between text-xs">
                              <span className="text-[#57554F] tabular-nums">
                                {course.completedCount} / {course.totalLessons} lessons
                              </span>
                              <span className="font-mono font-semibold text-[#141413] tabular-nums">
                                {course.progressPercent}%
                              </span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE6]">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                  isComplete ? 'bg-[#1B4332]' : 'bg-[#2D6A4F]'
                                }`}
                                style={{ width: `${course.progressPercent}%` }}
                              />
                            </div>
                          </div>

                          <div className="flex items-center justify-between border-t border-[#141413]/10 pt-3.5">
                            <div className="flex items-center gap-2 text-xs text-[#57554F]">
                              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#141413]/12 bg-[#EFECE6] font-mono text-[10px] font-semibold text-[#141413]">
                                {getInitials(course.instructor.name)}
                              </span>
                              <span className="truncate">{course.instructor.name}</span>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-[#57554F] tabular-nums">
                              {typeof course.notesCount === 'number' && course.notesCount > 0 && (
                                <span className="inline-flex items-center gap-1 font-medium text-[#1B4332]">
                                  <NotebookPen className="h-3.5 w-3.5" strokeWidth={1.75} />
                                  {course.notesCount}
                                </span>
                              )}
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
                                {formatHours(course.durationMinutes)}
                              </span>
                            </div>
                          </div>

                          <Link
                            to={`/courses/${course.slug}`}
                            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#141413]/12 bg-[#F6F4EF] px-4 text-xs font-semibold text-[#141413] transition-colors hover:border-[#1B4332] hover:bg-[#E9F0EC] hover:text-[#1B4332]"
                          >
                            <span>{isComplete ? 'Review Syllabus' : 'Open Syllabus'}</span>
                            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}
