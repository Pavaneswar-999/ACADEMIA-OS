import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Compass,
  FileText,
  LayoutDashboard,
  Play,
  Search,
  X,
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { CourseSummary } from '../types';

interface PaletteItem {
  id: string;
  group: 'Navigation' | 'Courses' | 'Syllabus Topics';
  title: string;
  subtitle: string;
  to: string;
  keywords: string;
}

function fuzzyScore(query: string, target: string): number {
  const q = query.trim().toLowerCase();
  const t = target.toLowerCase();
  if (!q) return 1;
  if (t.includes(q)) return 100 - t.indexOf(q);

  let qi = 0;
  let score = 0;
  let consecutive = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti += 1) {
    if (t[ti] === q[qi]) {
      qi += 1;
      consecutive += 1;
      score += 2 + consecutive;
    } else {
      consecutive = 0;
    }
  }
  return qi === q.length ? score : 0;
}

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const { activeCourse } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [courses, setCourses] = useState<CourseSummary[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);

    let active = true;
    api
      .getCourses()
      .then((res) => {
        if (active) setCourses(res.courses);
      })
      .catch(() => {
        // Keep previously loaded items if offline
      });

    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 20);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const navItems: PaletteItem[] = [
      {
        id: 'nav-dashboard',
        group: 'Navigation',
        title: 'Student Dashboard',
        subtitle: 'Overview, streak cadence & 30-day consistency matrix',
        to: '/dashboard',
        keywords: 'dashboard home overview streak kpi heatmap',
      },
      {
        id: 'nav-courses',
        group: 'Navigation',
        title: 'Course Catalog',
        subtitle: 'Browse technical tracks, filter by level or category',
        to: '/courses',
        keywords: 'courses catalog explore browse enroll tracks',
      },
    ];

    if (activeCourse) {
      navItems.unshift({
        id: 'nav-resume',
        group: 'Navigation',
        title: `Resume: ${activeCourse.title}`,
        subtitle: 'Jump straight back into your active lesson studio',
        to: `/courses/${activeCourse.slug}`,
        keywords: `resume continue active ${activeCourse.title}`,
      });
    }

    const courseItems: PaletteItem[] = courses.map((course) => ({
      id: `course-${course.id}`,
      group: 'Courses',
      title: course.title,
      subtitle: `${course.category} · ${course.level} · ${course.lessonCount} lessons`,
      to: `/courses/${course.slug}`,
      keywords: `${course.title} ${course.category} ${course.level} ${course.tagline}`,
    }));

    const topicItems: PaletteItem[] = courses.flatMap((course) =>
      course.topics.map((topic) => ({
        id: `topic-${course.id}-${topic.id}`,
        group: 'Syllabus Topics',
        title: topic.title,
        subtitle: `${course.title} · ${topic.moduleTitle}`,
        to: `/courses/${course.slug}?lesson=${encodeURIComponent(topic.id)}`,
        keywords: `${topic.title} ${topic.moduleTitle} ${course.title} ${course.category}`,
      }))
    );

    return [...navItems, ...courseItems, ...topicItems];
  }, [courses, activeCourse]);

  const filtered = useMemo(() => {
    if (!query.trim()) {
      const nav = items.filter((i) => i.group === 'Navigation');
      const crs = items.filter((i) => i.group === 'Courses');
      return [...nav, ...crs].slice(0, 10);
    }

    return items
      .map((item) => ({
        item,
        score: Math.max(
          fuzzyScore(query, item.title) * 1.5,
          fuzzyScore(query, item.keywords)
        ),
      }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12)
      .map((entry) => entry.item);
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        navigate(filtered[activeIndex].to);
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, filtered, activeIndex, navigate, onClose]);

  if (!open) return null;

  const renderGroupIcon = (item: PaletteItem) => {
    if (item.id === 'nav-resume') return <Play className="h-4 w-4 text-[#1B4332]" strokeWidth={1.75} />;
    if (item.group === 'Navigation')
      return <LayoutDashboard className="h-4 w-4 text-[#57554F]" strokeWidth={1.75} />;
    if (item.group === 'Courses')
      return <BookOpen className="h-4 w-4 text-[#1B4332]" strokeWidth={1.75} />;
    return <FileText className="h-4 w-4 text-[#2D6A4F]" strokeWidth={1.75} />;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#141413]/45 px-3 pt-16 backdrop-blur-[2px] sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#141413]/15 bg-[#FFFFFF] shadow-[0_24px_60px_rgba(20,20,19,0.22)]">
        <div className="flex items-center gap-3 border-b border-[#141413]/10 px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-[#57554F]" strokeWidth={1.75} />
          <input
            ref={inputRef}
            id="command-palette-search"
            name="commandPaletteSearch"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to track, lesson topic, or resume studio..."
            className="w-full bg-transparent text-sm text-[#141413] placeholder-[#57554F]/75 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#57554F] transition-colors hover:bg-[#EFECE6] hover:text-[#141413]"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="max-h-[360px] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <Compass className="mb-2 h-6 w-6 text-[#57554F]" strokeWidth={1.75} />
              <p className="text-sm font-medium text-[#141413]">
                No matches for &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-xs text-[#57554F]">
                Try searching for React, Caching, Indexing, or Dashboard.
              </p>
            </div>
          ) : (
            <ul className="space-y-1">
              {filtered.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        navigate(item.to);
                        onClose();
                      }}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                        isActive
                          ? 'bg-[#E9F0EC] text-[#141413]'
                          : 'text-[#141413] hover:bg-[#F6F4EF]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#141413]/10 bg-[#F6F4EF]">
                          {renderGroupIcon(item)}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium text-[#141413]">
                            {item.title}
                          </div>
                          <div className="truncate text-xs text-[#57554F]">{item.subtitle}</div>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="hidden rounded-md border border-[#141413]/10 bg-[#EFECE6] px-2 py-0.5 text-[11px] font-medium text-[#57554F] sm:inline-block">
                          {item.group}
                        </span>
                        {isActive && (
                          <ArrowRight className="h-3.5 w-3.5 text-[#1B4332]" strokeWidth={1.75} />
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#141413]/10 bg-[#F6F4EF] px-4 py-2 text-[11px] text-[#57554F]">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="rounded border border-[#141413]/15 bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-[10px] text-[#141413]">
                ↑↓
              </kbd>{' '}
              Navigate
            </span>
            <span>
              <kbd className="rounded border border-[#141413]/15 bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-[10px] text-[#141413]">
                ↵
              </kbd>{' '}
              Open
            </span>
          </div>
          <span>
            <kbd className="rounded border border-[#141413]/15 bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-[10px] text-[#141413]">
              Esc
            </kbd>{' '}
            Close
          </span>
        </div>
      </div>
    </div>
  );
}
