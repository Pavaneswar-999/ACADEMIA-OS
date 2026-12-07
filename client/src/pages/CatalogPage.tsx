import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Loader2,
  RefreshCw,
  Search,
  Star,
  X,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { api, ApiError } from '../lib/api';
import type { CourseCategory, CourseLevel, CourseSummary } from '../types';

const CATEGORIES: Array<'All' | CourseCategory> = [
  'All',
  'Frontend Engineering',
  'Distributed Systems',
  'UI/UX Architecture',
  'Cloud & DevOps',
  'Algorithms & DSA',
];

const LEVELS: Array<'All' | CourseLevel> = ['All', 'Foundational', 'Intermediate', 'Advanced'];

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

export function CatalogPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | CourseCategory>('All');
  const [level, setLevel] = useState<'All' | CourseLevel>('All');
  const [courses, setCourses] = useState<CourseSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [enrollingId, setEnrollingId] = useState<string | null>(null);

  const loadCourses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getCourses({ search: search.trim(), category, level });
      setCourses(res.courses);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to load course catalog.');
    } finally {
      setLoading(false);
    }
  }, [search, category, level]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadCourses();
    }, 120);
    return () => clearTimeout(timer);
  }, [loadCourses]);

  const handleEnroll = async (course: CourseSummary) => {
    setEnrollingId(course.id);
    try {
      await api.enrollInCourse(course.id);
      navigate(`/courses/${course.slug}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Enrollment failed. Please try again.');
    } finally {
      setEnrollingId(null);
    }
  };

  return (
    <AppShell breadcrumbs={[{ label: 'Catalog' }]}>
      <div className="mx-auto w-full max-w-[1520px] px-5 py-6 sm:px-8 sm:py-8 lg:px-10">
        {/* Header */}
        <div className="mb-6">
          <h1 className="font-serif text-3xl tracking-tight text-[#141413] sm:text-4xl">
            Course Catalog
          </h1>
          <p className="mt-1 text-sm text-[#57554F]">
            Industry-grade engineering tracks with video modules, concept checkpoints, and verified progress.
          </p>
        </div>

        {/* Search + Filter Controls */}
        <div className="mb-6 space-y-4 rounded-2xl border border-[#141413]/10 bg-[#FFFFFF] p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#57554F]"
                strokeWidth={1.75}
              />
              <input
                id="catalog-search"
                name="catalogSearch"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search courses, modules, or topics..."
                aria-label="Search course catalog"
                className="min-h-[44px] w-full rounded-xl border border-[#141413]/12 bg-[#F6F4EF] pr-10 pl-10 text-sm text-[#141413] placeholder-[#57554F]/70 transition-colors focus:border-[#1B4332] focus:bg-[#FFFFFF] focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-[#57554F] hover:bg-[#EFECE6] hover:text-[#141413]"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              )}
            </div>

            <div className="sm:w-52">
              <label htmlFor="level-filter" className="sr-only">
                Filter by difficulty level
              </label>
              <select
                id="level-filter"
                value={level}
                onChange={(e) => setLevel(e.target.value as 'All' | CourseLevel)}
                className="min-h-[44px] w-full rounded-xl border border-[#141413]/12 bg-[#F6F4EF] px-3.5 text-sm font-medium text-[#141413] transition-colors focus:border-[#1B4332] focus:bg-[#FFFFFF] focus:outline-none"
              >
                {LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl} className="bg-[#FFFFFF]">
                    {lvl === 'All' ? 'All Levels' : lvl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Category filters">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`min-h-[38px] rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#1B4332] bg-[#1B4332] text-[#F6F4EF]'
                      : 'border-[#141413]/10 bg-[#F6F4EF] text-[#57554F] hover:border-[#141413]/25 hover:text-[#141413]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Course Cards */}
        {loading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <div
                key={idx}
                className="h-72 animate-pulse rounded-2xl border border-[#141413]/10 bg-[#FFFFFF]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" strokeWidth={1.75} />
              <div>
                <h2 className="text-sm font-semibold text-rose-950">Catalog unavailable</h2>
                <p className="mt-0.5 text-xs text-rose-800">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={loadCourses}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-rose-300 bg-[#FFFFFF] px-4 text-xs font-semibold text-rose-900 hover:bg-rose-100"
            >
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Retry</span>
            </button>
          </div>
        ) : courses.length === 0 ? (
          <div className="rounded-2xl border border-[#141413]/10 bg-[#FFFFFF] p-10 text-center">
            <BookOpen className="mx-auto mb-3 h-7 w-7 text-[#57554F]" strokeWidth={1.75} />
            <h2 className="text-base font-semibold text-[#141413]">No matching courses</h2>
            <p className="mt-1 text-sm text-[#57554F]">
              Adjust your search terms or reset category and difficulty filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('All');
                setLevel('All');
              }}
              className="mt-4 inline-flex min-h-[44px] items-center rounded-xl border border-[#141413]/15 bg-[#EFECE6] px-4 text-xs font-semibold text-[#141413] hover:border-[#141413]/30"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {courses.map((course) => {
              const enrolled = Boolean(course.enrollment);
              const isCompleted = course.enrollment?.status === 'completed';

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
                      <span className="rounded-md bg-[#F6F4EF] px-2 py-0.5 text-[11px] font-semibold text-[#57554F]">
                        {course.level}
                      </span>
                    </div>

                    <h2 className="mt-3.5 text-base font-semibold leading-snug text-[#141413]">
                      <Link
                        to={`/courses/${course.slug}`}
                        className="transition-colors hover:text-[#1B4332]"
                      >
                        {course.title}
                      </Link>
                    </h2>

                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#57554F]">
                      {course.tagline}
                    </p>
                  </div>

                  <div className="mt-5 space-y-4">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#57554F] tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
                        {formatHours(course.durationMinutes)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
                        {course.lessonCount} lessons
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-800">
                        <Star
                          className="h-3.5 w-3.5 fill-amber-500 text-amber-500"
                          strokeWidth={1.75}
                        />
                        {course.rating.toFixed(1)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between border-t border-[#141413]/10 pt-3.5">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#141413]/12 bg-[#EFECE6] font-mono text-[10px] font-semibold text-[#141413]">
                          {getInitials(course.instructor.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#141413]">
                            {course.instructor.name}
                          </p>
                          <p className="truncate text-[11px] text-[#57554F]">
                            {course.instructor.title}
                          </p>
                        </div>
                      </div>
                    </div>

                    {enrolled ? (
                      <Link
                        to={`/courses/${course.slug}`}
                        className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-colors ${
                          isCompleted
                            ? 'border-[#1B4332]/25 bg-[#E9F0EC] text-[#1B4332] hover:bg-[#dce8e1]'
                            : 'border-[#1B4332]/30 bg-[#F6F4EF] text-[#1B4332] hover:bg-[#E9F0EC]'
                        }`}
                      >
                        {isCompleted ? (
                          <>
                            <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                            <span>Completed (100%) — Review</span>
                          </>
                        ) : (
                          <>
                            <span className="tabular-nums">
                              Resume ({course.enrollment?.progressPercent ?? 0}%)
                            </span>
                            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </>
                        )}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        disabled={enrollingId === course.id}
                        onClick={() => handleEnroll(course)}
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-4 text-xs font-semibold text-[#F6F4EF] transition-colors hover:bg-[#2D6A4F] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {enrollingId === course.id ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                            <span>Enrolling...</span>
                          </>
                        ) : (
                          <>
                            <span>Enroll Now</span>
                            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
