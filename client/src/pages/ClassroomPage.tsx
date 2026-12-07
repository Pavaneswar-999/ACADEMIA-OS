import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Code2,
  ExternalLink,
  FileText,
  HelpCircle,
  ListChecks,
  Loader2,
  NotebookPen,
  PlayCircle,
  Save,
  Sparkles,
  X,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { useAuth } from '../context/AuthContext';
import { api, ApiError } from '../lib/api';
import type { CourseDetail, EnrollmentRecord, Lesson } from '../types';

type StudioTab = 'brief' | 'checkpoint' | 'notes';

function LessonTypeIcon({ type }: { type: Lesson['type'] }) {
  if (type === 'video') return <PlayCircle className="h-3.5 w-3.5 shrink-0 text-[#1B4332]" strokeWidth={1.75} />;
  if (type === 'exercise') return <Code2 className="h-3.5 w-3.5 shrink-0 text-amber-700" strokeWidth={1.75} />;
  return <FileText className="h-3.5 w-3.5 shrink-0 text-[#57554F]" strokeWidth={1.75} />;
}

function toWatchUrl(embedUrl?: string): string | null {
  if (!embedUrl) return null;
  const match = embedUrl.match(/\/embed\/([^?&]+)/);
  return match ? `https://www.youtube.com/watch?v=${match[1]}` : embedUrl;
}

export function ClassroomPage() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { syncUserStats, setActiveCourse } = useAuth();

  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [enrollment, setEnrollment] = useState<EnrollmentRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toggling, setToggling] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsedModules, setCollapsedModules] = useState<Record<string, boolean>>({});

  // Interactive studio state
  const [studioTab, setStudioTab] = useState<StudioTab>('brief');
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [checkedAnswer, setCheckedAnswer] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [noteStatus, setNoteStatus] = useState<string | null>(null);

  const loadCourse = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.getCourseBySlug(slug);
      setCourse(res.course);
      setEnrollment(res.enrollment);
      setActiveCourse({ title: res.course.title, slug: res.course.slug });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to load course curriculum.');
    } finally {
      setLoading(false);
    }
  }, [slug, setActiveCourse]);

  useEffect(() => {
    loadCourse();
  }, [loadCourse]);

  const orderedLessons = useMemo(() => {
    if (!course) return [];
    return course.modules.flatMap((mod) =>
      mod.lessons.map((lesson) => ({
        ...lesson,
        moduleId: mod.id,
        moduleTitle: mod.title,
      }))
    );
  }, [course]);

  const requestedLessonId = searchParams.get('lesson');

  const activeLesson = useMemo(() => {
    if (orderedLessons.length === 0) return null;
    if (requestedLessonId) {
      const match = orderedLessons.find((l) => l.id === requestedLessonId);
      if (match) return match;
    }
    if (enrollment?.lastAccessedLessonId) {
      const last = orderedLessons.find((l) => l.id === enrollment.lastAccessedLessonId);
      if (last) return last;
    }
    const completedSet = new Set(enrollment?.completedLessons ?? []);
    return orderedLessons.find((l) => !completedSet.has(l.id)) ?? orderedLessons[0];
  }, [orderedLessons, requestedLessonId, enrollment]);

  const savedNoteForActive = activeLesson
    ? enrollment?.lessonNotes?.[activeLesson.id]?.content ?? ''
    : '';
  const savedNoteUpdatedAt = activeLesson
    ? enrollment?.lessonNotes?.[activeLesson.id]?.updatedAt ?? null
    : null;

  useEffect(() => {
    setNoteDraft(savedNoteForActive);
    setNoteStatus(null);
    setSelectedOption(null);
    setCheckedAnswer(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLesson?.id]);

  const completedSet = useMemo(
    () => new Set(enrollment?.completedLessons ?? []),
    [enrollment?.completedLessons]
  );

  const activeIndex = activeLesson
    ? orderedLessons.findIndex((l) => l.id === activeLesson.id)
    : -1;
  const prevLesson = activeIndex > 0 ? orderedLessons[activeIndex - 1] : null;
  const nextLesson =
    activeIndex >= 0 && activeIndex < orderedLessons.length - 1
      ? orderedLessons[activeIndex + 1]
      : null;

  const selectLesson = (lessonId: string) => {
    setSearchParams({ lesson: lessonId }, { replace: true });
    setDrawerOpen(false);
  };

  const handleEnroll = async () => {
    if (!course) return;
    setEnrolling(true);
    try {
      const res = await api.enrollInCourse(course.id);
      setEnrollment(res.enrollment);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to enroll in course.');
    } finally {
      setEnrolling(false);
    }
  };

  const handleToggleComplete = async () => {
    if (!course || !activeLesson) return;
    setToggling(true);
    try {
      const res = await api.toggleLesson(course.id, activeLesson.id);
      setEnrollment(res.enrollment);
      syncUserStats(res.userStats);
      if (res.completed && nextLesson) {
        setSearchParams({ lesson: nextLesson.id }, { replace: true });
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to update lesson status.');
    } finally {
      setToggling(false);
    }
  };

  const handleSaveNote = useCallback(async () => {
    if (!course || !activeLesson) return;
    setSavingNote(true);
    setNoteStatus(null);
    try {
      const res = await api.saveLessonNote(course.id, activeLesson.id, noteDraft);
      setEnrollment(res.enrollment);
      setNoteStatus('Saved');
    } catch (err) {
      setNoteStatus(err instanceof ApiError ? err.message : 'Failed to save note');
    } finally {
      setSavingNote(false);
    }
  }, [course, activeLesson, noteDraft]);

  const hasUnsavedNoteChanges = noteDraft.trim() !== savedNoteForActive.trim();

  const renderNotesPanel = () => (
    <div className="flex h-full flex-col rounded-2xl border border-[#141413]/10 bg-[#FFFFFF] p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <NotebookPen className="h-4 w-4 text-[#1B4332]" strokeWidth={1.75} />
          <h2 className="text-sm font-semibold text-[#141413]">Personal Study Notes</h2>
        </div>
        <div className="text-[11px] font-medium tabular-nums">
          {savingNote ? (
            <span className="text-[#1B4332]">Saving...</span>
          ) : noteStatus === 'Saved' ? (
            <span className="text-[#1B4332]">Saved to MongoDB</span>
          ) : hasUnsavedNoteChanges ? (
            <span className="text-amber-700">Unsaved edits</span>
          ) : savedNoteUpdatedAt ? (
            <span className="text-[#57554F]">
              Synced{' '}
              {new Date(savedNoteUpdatedAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          ) : (
            <span className="text-[#57554F]">Persisted per lesson</span>
          )}
        </div>
      </div>

      <p className="mt-1 text-xs text-[#57554F]">
        Capture implementation insights or edge cases for{' '}
        <span className="font-medium text-[#141413]">{activeLesson?.title}</span>.
      </p>

      <textarea
        id="lesson-study-notes"
        name="lessonStudyNotes"
        value={noteDraft}
        onChange={(e) => {
          setNoteDraft(e.target.value);
          setNoteStatus(null);
        }}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
            e.preventDefault();
            handleSaveNote();
          }
        }}
        rows={8}
        placeholder="Write your technical takeaways, command snippets, or questions..."
        aria-label="Lesson study notes"
        className="mt-3 min-h-[190px] w-full flex-1 resize-y rounded-xl border border-[#141413]/12 bg-[#F6F4EF] p-3.5 text-sm leading-relaxed text-[#141413] placeholder-[#57554F]/65 transition-colors focus:border-[#1B4332] focus:bg-[#FFFFFF] focus:outline-none"
      />

      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="font-mono text-[11px] text-[#57554F] tabular-nums">
          {noteDraft.length}/10000 · Ctrl+S
        </span>
        <button
          type="button"
          disabled={savingNote || (!hasUnsavedNoteChanges && noteStatus === 'Saved')}
          onClick={handleSaveNote}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1B4332] px-4 text-xs font-semibold text-[#F6F4EF] transition-colors hover:bg-[#2D6A4F] disabled:cursor-not-allowed disabled:opacity-55"
        >
          {savingNote ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
          ) : (
            <Save className="h-3.5 w-3.5" strokeWidth={1.75} />
          )}
          <span>Save Note</span>
        </button>
      </div>
    </div>
  );

  const renderCheckpointPanel = () => {
    const cp = activeLesson?.checkpoint;
    if (!cp) {
      return (
        <p className="text-sm text-[#57554F]">
          Review the key takeaways and mark this lesson complete when ready.
        </p>
      );
    }

    const isCorrect = checkedAnswer && selectedOption === cp.correctIndex;

    return (
      <div className="space-y-4">
        <div className="flex items-start gap-2.5">
          <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]" strokeWidth={1.75} />
          <p className="text-sm font-semibold leading-relaxed text-[#141413]">{cp.question}</p>
        </div>

        <div className="space-y-2">
          {cp.options.map((option, idx) => {
            const isSelected = selectedOption === idx;
            const showRight = checkedAnswer && idx === cp.correctIndex;
            const showWrong = checkedAnswer && isSelected && idx !== cp.correctIndex;

            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setSelectedOption(idx);
                  setCheckedAnswer(false);
                }}
                className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors ${
                  showRight
                    ? 'border-[#1B4332] bg-[#E9F0EC] font-medium text-[#141413]'
                    : showWrong
                      ? 'border-rose-400 bg-rose-50 text-rose-950'
                      : isSelected
                        ? 'border-[#1B4332] bg-[#EFECE6] font-medium text-[#141413]'
                        : 'border-[#141413]/10 bg-[#F6F4EF] text-[#141413] hover:border-[#141413]/25'
                }`}
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#141413]/20 bg-[#FFFFFF] font-mono text-[10px] font-semibold">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span>{option}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={selectedOption === null}
            onClick={() => setCheckedAnswer(true)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#1B4332]/25 bg-[#E9F0EC] px-4 text-xs font-semibold text-[#1B4332] transition-colors hover:bg-[#1B4332] hover:text-[#F6F4EF] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Verify Answer</span>
          </button>

          {checkedAnswer && (
            <p className={`text-xs font-medium ${isCorrect ? 'text-[#1B4332]' : 'text-amber-800'}`}>
              {isCorrect ? 'Correct — ' : 'Review: '}
              {cp.explanation}
            </p>
          )}
        </div>
      </div>
    );
  };

  const renderSyllabus = () => {
    if (!course) return null;
    const progressPercent = enrollment?.progressPercent ?? 0;
    const completedCount = enrollment?.completedLessons.length ?? 0;

    return (
      <div className="flex h-full flex-col">
        <div className="border-b border-[#141413]/10 p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#141413]">Course Syllabus</span>
            <span className="font-mono font-medium text-[#57554F] tabular-nums">
              {completedCount}/{course.lessonCount} ({progressPercent}%)
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE6]">
            <div
              className="h-full rounded-full bg-[#1B4332] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto p-3">
          {course.modules.map((mod) => {
            const isCollapsed = Boolean(collapsedModules[mod.id]);
            const modCompleted = mod.lessons.filter((l) => completedSet.has(l.id)).length;

            return (
              <div
                key={mod.id}
                className="overflow-hidden rounded-xl border border-[#141413]/10 bg-[#F6F4EF]"
              >
                <button
                  type="button"
                  aria-expanded={!isCollapsed}
                  onClick={() =>
                    setCollapsedModules((prev) => ({ ...prev, [mod.id]: !prev[mod.id] }))
                  }
                  className="flex w-full items-center justify-between gap-2 px-3.5 py-3 text-left transition-colors hover:bg-[#EFECE6]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#141413]">{mod.title}</p>
                    <p className="mt-0.5 text-[11px] text-[#57554F] tabular-nums">
                      {modCompleted}/{mod.lessons.length} completed
                    </p>
                  </div>
                  {isCollapsed ? (
                    <ChevronRight className="h-4 w-4 shrink-0 text-[#57554F]" strokeWidth={1.75} />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-[#57554F]" strokeWidth={1.75} />
                  )}
                </button>

                {!isCollapsed && (
                  <ul className="border-t border-[#141413]/10 bg-[#FFFFFF] p-1.5">
                    {mod.lessons.map((lesson) => {
                      const isDone = completedSet.has(lesson.id);
                      const isActive = activeLesson?.id === lesson.id;
                      const hasNote = Boolean(enrollment?.lessonNotes?.[lesson.id]?.content);

                      return (
                        <li key={lesson.id}>
                          <button
                            type="button"
                            onClick={() => selectLesson(lesson.id)}
                            className={`flex min-h-[42px] w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors ${
                              isActive
                                ? 'bg-[#E9F0EC] text-[#1B4332]'
                                : 'text-[#141413] hover:bg-[#F6F4EF]'
                            }`}
                          >
                            <span className="mt-0.5 shrink-0">
                              {isDone ? (
                                <CheckCircle2
                                  className="h-4 w-4 text-[#1B4332]"
                                  strokeWidth={1.75}
                                />
                              ) : (
                                <LessonTypeIcon type={lesson.type} />
                              )}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-xs font-medium leading-snug">
                                {lesson.title}
                              </span>
                              <span className="mt-0.5 flex items-center gap-2 text-[11px] text-[#57554F] tabular-nums">
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="h-3 w-3" strokeWidth={1.75} />
                                  {lesson.durationMinutes}m · {lesson.type}
                                </span>
                                {hasNote && (
                                  <span
                                    title="Has saved study note"
                                    className="inline-flex items-center gap-0.5 font-medium text-[#1B4332]"
                                  >
                                    <NotebookPen className="h-3 w-3" strokeWidth={1.75} />
                                    Note
                                  </span>
                                )}
                              </span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const watchUrl = toWatchUrl(activeLesson?.videoUrl);

  return (
    <AppShell
      breadcrumbs={[
        { label: 'Catalog', to: '/courses' },
        { label: course?.title || 'Learning Studio' },
      ]}
    >
      <div className="mx-auto w-full max-w-[1520px] px-5 py-5 sm:px-8 sm:py-7 lg:px-10">
        {loading ? (
          <div className="flex flex-col gap-6 md:flex-row">
            <div className="h-[580px] flex-1 animate-pulse rounded-2xl border border-[#141413]/10 bg-[#FFFFFF]" />
            <div className="hidden h-[580px] w-[340px] animate-pulse rounded-2xl border border-[#141413]/10 bg-[#FFFFFF] md:block" />
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" strokeWidth={1.75} />
              <div>
                <h1 className="text-base font-semibold text-rose-950">Unable to open studio</h1>
                <p className="mt-1 text-sm text-rose-800">{error}</p>
                <Link
                  to="/courses"
                  className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#141413]/12 bg-[#FFFFFF] px-4 text-xs font-semibold text-[#141413]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Back to Catalog
                </Link>
              </div>
            </div>
          </div>
        ) : course && activeLesson ? (
          <>
            {/* Top Mobile Syllabus Trigger Bar */}
            <div className="mb-4 flex items-center justify-between gap-3 md:hidden">
              <Link
                to="/courses"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#141413]/12 bg-[#FFFFFF] px-3 text-xs font-medium text-[#141413]"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Catalog</span>
              </Link>

              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#141413]/12 bg-[#FFFFFF] px-3.5 text-xs font-semibold text-[#141413]"
              >
                <ListChecks className="h-4 w-4 text-[#1B4332]" strokeWidth={1.75} />
                <span className="tabular-nums">
                  Syllabus ({enrollment?.completedLessons.length ?? 0}/{course.lessonCount})
                </span>
              </button>
            </div>

            {/* Split Studio Layout: 68% Video + Checkpoint Stage / 32% Sticky Syllabus Rail */}
            <div className="flex flex-col gap-6 md:flex-row md:items-start">
              {/* Primary Interactive Learning Studio (68% on md+) */}
              <div className="min-w-0 flex-1 space-y-5 md:w-[68%]">
                <section className="overflow-hidden rounded-2xl border border-[#141413]/10 bg-[#FFFFFF]">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#141413]/10 px-5 py-4 sm:px-6">
                    <div className="min-w-0 space-y-1">
                      <p className="text-xs font-medium text-[#57554F]">
                        {activeLesson.moduleTitle}
                      </p>
                      <h1 className="font-serif text-2xl tracking-tight text-[#141413] sm:text-3xl">
                        {activeLesson.title}
                      </h1>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#141413]/10 bg-[#EFECE6] px-2.5 py-1 text-xs font-medium text-[#141413] tabular-nums">
                        <Clock className="h-3.5 w-3.5 text-[#57554F]" strokeWidth={1.75} />
                        {activeLesson.durationMinutes} min
                      </span>
                      {completedSet.has(activeLesson.id) && (
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#E9F0EC] px-2.5 py-1 text-xs font-semibold text-[#1B4332]">
                          <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                          Completed
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Responsive Video Embed Theater */}
                  {activeLesson.videoUrl && (
                    <div className="border-b border-[#141413]/10 bg-[#141413] p-3 sm:p-4">
                      <div className="aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-black">
                        <iframe
                          key={activeLesson.id}
                          src={activeLesson.videoUrl}
                          title={activeLesson.videoTitle || activeLesson.title}
                          className="h-full w-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          referrerPolicy="strict-origin-when-cross-origin"
                          allowFullScreen
                        />
                      </div>
                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#C7C4BC]">
                        <span className="truncate">
                          {activeLesson.videoTitle || activeLesson.title}
                        </span>
                        {watchUrl && (
                          <a
                            href={watchUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex shrink-0 items-center gap-1 text-[#B7D3C4] hover:underline"
                          >
                            <span>Open on YouTube</span>
                            <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {!enrollment && (
                    <div className="mx-5 mt-4 flex flex-col items-start justify-between gap-3 rounded-xl border border-[#1B4332]/20 bg-[#E9F0EC] p-4 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-2.5 text-xs font-medium text-[#141413]">
                        <BookOpen className="h-4 w-4 shrink-0 text-[#1B4332]" strokeWidth={1.75} />
                        <span>Enroll in this track to persist notes, progress, and streaks.</span>
                      </div>
                      <button
                        type="button"
                        disabled={enrolling}
                        onClick={handleEnroll}
                        className="inline-flex min-h-[40px] w-full shrink-0 items-center justify-center rounded-lg bg-[#1B4332] px-4 text-xs font-semibold text-[#F6F4EF] hover:bg-[#2D6A4F] sm:w-auto"
                      >
                        {enrolling ? 'Enrolling...' : 'Enroll Now'}
                      </button>
                    </div>
                  )}

                  {/* Lesson Action Bar */}
                  <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div className="flex items-center gap-2">
                      {prevLesson && (
                        <button
                          type="button"
                          onClick={() => selectLesson(prevLesson.id)}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#141413]/12 bg-[#F6F4EF] px-3.5 text-xs font-semibold text-[#141413] transition-colors hover:border-[#141413]/25 hover:bg-[#EFECE6]"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                          <span>Previous</span>
                        </button>
                      )}
                      {nextLesson && (
                        <button
                          type="button"
                          onClick={() => selectLesson(nextLesson.id)}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#141413]/12 bg-[#F6F4EF] px-3.5 text-xs font-semibold text-[#141413] transition-colors hover:border-[#141413]/25 hover:bg-[#EFECE6]"
                        >
                          <span>Next</span>
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={toggling}
                      onClick={handleToggleComplete}
                      className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-colors disabled:opacity-60 sm:w-auto ${
                        completedSet.has(activeLesson.id)
                          ? 'border border-[#1B4332]/30 bg-[#E9F0EC] text-[#1B4332] hover:bg-[#dce8e1]'
                          : 'bg-[#1B4332] text-[#F6F4EF] hover:bg-[#2D6A4F]'
                      }`}
                    >
                      {toggling ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                          <span>Updating...</span>
                        </>
                      ) : completedSet.has(activeLesson.id) ? (
                        <>
                          <Check className="h-4 w-4" strokeWidth={1.75} />
                          <span>Completed (Click to Undo)</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                          <span>
                            {nextLesson ? 'Complete Lesson & Advance' : 'Complete Final Lesson'}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </section>

                {/* Mobile & Tablet Studio Tabs (< xl) */}
                <div className="space-y-4 xl:hidden">
                  <div
                    role="tablist"
                    aria-label="Lesson studio panels"
                    className="grid grid-cols-3 rounded-xl border border-[#141413]/10 bg-[#EFECE6] p-1"
                  >
                    {(
                      [
                        { id: 'brief', label: 'Brief' },
                        { id: 'checkpoint', label: 'Self-Check' },
                        { id: 'notes', label: 'Study Notes' },
                      ] as Array<{ id: StudioTab; label: string }>
                    ).map((item) => (
                      <button
                        key={item.id}
                        role="tab"
                        aria-selected={studioTab === item.id}
                        type="button"
                        onClick={() => setStudioTab(item.id)}
                        className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors ${
                          studioTab === item.id
                            ? 'bg-[#FFFFFF] text-[#141413] shadow-xs'
                            : 'text-[#57554F] hover:text-[#141413]'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  {studioTab === 'brief' && (
                    <div className="rounded-2xl border border-[#141413]/10 bg-[#FFFFFF] p-5">
                      {activeLesson.keyTakeaways && activeLesson.keyTakeaways.length > 0 && (
                        <div className="mb-5 rounded-xl border border-[#141413]/10 bg-[#EFECE6] p-4">
                          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#1B4332]">
                            Key Takeaways
                          </h2>
                          <ul className="mt-2.5 space-y-2">
                            {activeLesson.keyTakeaways.map((item, i) => (
                              <li
                                key={i}
                                className="flex items-start gap-2 text-xs leading-relaxed text-[#141413]"
                              >
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1B4332]" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      <MarkdownRenderer content={activeLesson.contentMarkdown} />
                    </div>
                  )}

                  {studioTab === 'checkpoint' && (
                    <div className="rounded-2xl border border-[#141413]/10 bg-[#FFFFFF] p-5">
                      {renderCheckpointPanel()}
                    </div>
                  )}

                  {studioTab === 'notes' && renderNotesPanel()}
                </div>

                {/* Desktop Widescreen Split Studio (xl+) */}
                <div className="hidden xl:grid xl:grid-cols-12 xl:gap-5">
                  <div className="space-y-5 xl:col-span-7">
                    <div className="rounded-2xl border border-[#141413]/10 bg-[#FFFFFF] p-6">
                      {activeLesson.keyTakeaways && activeLesson.keyTakeaways.length > 0 && (
                        <div className="mb-6 rounded-xl border border-[#141413]/10 bg-[#EFECE6] p-4">
                          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#1B4332]">
                            Key Takeaways
                          </h2>
                          <ul className="mt-2.5 space-y-2">
                            {activeLesson.keyTakeaways.map((item, i) => (
                              <li
                                key={i}
                                className="flex items-start gap-2 text-xs leading-relaxed text-[#141413]"
                              >
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1B4332]" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      <MarkdownRenderer content={activeLesson.contentMarkdown} />
                    </div>

                    <div className="rounded-2xl border border-[#141413]/10 bg-[#FFFFFF] p-6">
                      <h2 className="mb-3 text-sm font-semibold text-[#141413]">
                        Concept Self-Check
                      </h2>
                      {renderCheckpointPanel()}
                    </div>
                  </div>

                  <div className="xl:col-span-5">{renderNotesPanel()}</div>
                </div>
              </div>

              {/* Sticky Desktop / Tablet Syllabus Rail (32% on md+) */}
              <aside
                aria-label="Course syllabus"
                className="hidden shrink-0 overflow-hidden rounded-2xl border border-[#141413]/10 bg-[#FFFFFF] md:sticky md:top-20 md:block md:max-h-[calc(100vh-6.5rem)] md:w-[32%]"
              >
                {renderSyllabus()}
              </aside>
            </div>

            {/* Mobile Slide-Over Syllabus Drawer */}
            {drawerOpen && (
              <div
                className="fixed inset-0 z-50 flex justify-end bg-[#141413]/45 backdrop-blur-[2px] md:hidden"
                onMouseDown={(e) => {
                  if (e.target === e.currentTarget) setDrawerOpen(false);
                }}
              >
                <div className="flex h-full w-[88vw] max-w-sm flex-col border-l border-[#141413]/10 bg-[#FFFFFF]">
                  <div className="flex items-center justify-between border-b border-[#141413]/10 px-4 py-3">
                    <span className="truncate text-sm font-semibold text-[#141413]">
                      {course.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(false)}
                      aria-label="Close syllabus drawer"
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#57554F] hover:bg-[#EFECE6] hover:text-[#141413]"
                    >
                      <X className="h-5 w-5" strokeWidth={1.75} />
                    </button>
                  </div>
                  <div className="min-h-0 flex-1 overflow-y-auto">{renderSyllabus()}</div>
                </div>
              </div>
            )}
          </>
        ) : null}
      </div>
    </AppShell>
  );
}
