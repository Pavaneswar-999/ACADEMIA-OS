import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  Flame,
  LayoutDashboard,
  LogOut,
  Menu,
  Play,
  Search,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandMark } from './BrandMark';
import { CommandPalette } from './CommandPalette';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export function AppShell({
  breadcrumbs = [],
  children,
}: {
  breadcrumbs?: BreadcrumbItem[];
  children: React.ReactNode;
}) {
  const { user, activeCourse, logout } = useAuth();
  const navigate = useNavigate();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!profileOpen) return;
    const onClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [profileOpen]);

  const initials = (user?.name || 'ST')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const streakDays = user?.streakDays ?? 0;

  return (
    <div className="min-h-screen bg-[#F6F4EF] text-[#141413]">
      <header className="sticky top-0 z-30 border-b border-[#141413]/10 bg-[#FFFFFF]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-[1520px] items-center justify-between gap-3 px-5 sm:px-8 lg:px-10">
          {/* Left: Mobile drawer trigger + Brand Mark + Nav links + Breadcrumbs */}
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-4">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#141413]/12 bg-[#F6F4EF] text-[#141413] transition-colors hover:border-[#141413]/25 md:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.75} />
            </button>

            <Link
              to="/dashboard"
              className="flex shrink-0 items-center gap-2.5 rounded-lg py-1 pr-1 transition-opacity hover:opacity-85"
            >
              <BrandMark className="h-8 w-8" />
              <span className="text-[15px] font-semibold tracking-tight text-[#141413]">
                Academia OS
              </span>
            </Link>

            <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#E9F0EC] text-[#1B4332]'
                      : 'text-[#57554F] hover:bg-[#EFECE6] hover:text-[#141413]'
                  }`
                }
              >
                <LayoutDashboard className="h-4 w-4" strokeWidth={1.75} />
                <span>Dashboard</span>
              </NavLink>
              <NavLink
                to="/courses"
                end
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#E9F0EC] text-[#1B4332]'
                      : 'text-[#57554F] hover:bg-[#EFECE6] hover:text-[#141413]'
                  }`
                }
              >
                <BookOpen className="h-4 w-4" strokeWidth={1.75} />
                <span>Catalog</span>
              </NavLink>
              {activeCourse && (
                <NavLink
                  to={`/courses/${activeCourse.slug}`}
                  className={({ isActive }) =>
                    `hidden items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors xl:inline-flex ${
                      isActive
                        ? 'bg-[#E9F0EC] text-[#1B4332]'
                        : 'text-[#57554F] hover:bg-[#EFECE6] hover:text-[#141413]'
                    }`
                  }
                >
                  <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span className="max-w-[160px] truncate">Active Studio</span>
                </NavLink>
              )}
            </nav>

            {breadcrumbs.length > 0 && (
              <div className="hidden min-w-0 items-center gap-1.5 border-l border-[#141413]/10 pl-3 text-xs text-[#57554F] lg:flex">
                {breadcrumbs.map((crumb, idx) => (
                  <React.Fragment key={`${crumb.label}-${idx}`}>
                    {idx > 0 && (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#57554F]/60" strokeWidth={1.75} />
                    )}
                    {crumb.to ? (
                      <Link
                        to={crumb.to}
                        className="shrink-0 transition-colors hover:text-[#141413]"
                      >
                        {crumb.label}
                      </Link>
                    ) : (
                      <span className="max-w-[240px] truncate font-medium text-[#141413]">
                        {crumb.label}
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}
          </div>

          {/* Right: Cmd+K trigger + Streak pill + User menu */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette"
              className="hidden items-center gap-2.5 rounded-xl border border-[#141413]/12 bg-[#F6F4EF] px-3 py-1.5 text-xs text-[#57554F] transition-colors hover:border-[#141413]/25 hover:text-[#141413] sm:inline-flex"
            >
              <Search className="h-3.5 w-3.5 text-[#57554F]" strokeWidth={1.75} />
              <span>Search tracks &amp; lessons...</span>
              <kbd className="rounded border border-[#141413]/12 bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-[10px] text-[#141413]">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Search commands and courses"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#141413]/12 bg-[#F6F4EF] text-[#141413] transition-colors hover:border-[#141413]/25 sm:hidden"
            >
              <Search className="h-4 w-4" strokeWidth={1.75} />
            </button>

            <div
              title="Consecutive active learning days"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-amber-700/20 bg-amber-50 px-2.5 text-xs font-semibold text-amber-900 tabular-nums sm:px-3"
            >
              <Flame className="h-3.5 w-3.5 text-amber-600" strokeWidth={1.75} />
              <span>
                {streakDays} {streakDays === 1 ? 'Day' : 'Days'}
              </span>
            </div>

            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-expanded={profileOpen}
                aria-label="Account menu"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#141413]/12 bg-[#FFFFFF] px-2 py-1 text-xs font-medium text-[#141413] transition-colors hover:border-[#141413]/25 sm:min-h-[36px] sm:px-2.5"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#1B4332] font-mono text-[11px] font-semibold text-[#F6F4EF]">
                  {initials}
                </span>
                <span className="hidden max-w-[110px] truncate sm:inline">{user?.name}</span>
                <ChevronDown className="hidden h-3.5 w-3.5 text-[#57554F] sm:inline" strokeWidth={1.75} />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border border-[#141413]/12 bg-[#FFFFFF] p-1.5 shadow-[0_16px_40px_rgba(20,20,19,0.12)]">
                  <div className="border-b border-[#141413]/10 px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <UserIcon className="h-3.5 w-3.5 text-[#57554F]" strokeWidth={1.75} />
                      <p className="truncate text-sm font-semibold text-[#141413]">{user?.name}</p>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[#57554F]">{user?.email}</p>
                  </div>
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        logout();
                        navigate('/login');
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-50"
                    >
                      <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 flex bg-[#141413]/40 backdrop-blur-[2px] md:hidden"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setMobileNavOpen(false);
          }}
        >
          <div className="flex h-full w-72 max-w-[82vw] flex-col border-r border-[#141413]/10 bg-[#FFFFFF] p-4">
            <div className="flex items-center justify-between border-b border-[#141413]/10 pb-3.5">
              <div className="flex items-center gap-2">
                <BrandMark className="h-7 w-7" />
                <span className="text-sm font-semibold text-[#141413]">Academia OS</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#57554F] hover:bg-[#EFECE6] hover:text-[#141413]"
              >
                <X className="h-5 w-5" strokeWidth={1.75} />
              </button>
            </div>

            <nav className="mt-4 flex flex-col gap-1.5">
              <NavLink
                to="/dashboard"
                onClick={() => setMobileNavOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#E9F0EC] text-[#1B4332]'
                      : 'text-[#57554F] hover:bg-[#F6F4EF] hover:text-[#141413]'
                  }`
                }
              >
                <LayoutDashboard className="h-4 w-4" strokeWidth={1.75} />
                <span>Dashboard</span>
              </NavLink>
              <NavLink
                to="/courses"
                end
                onClick={() => setMobileNavOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#E9F0EC] text-[#1B4332]'
                      : 'text-[#57554F] hover:bg-[#F6F4EF] hover:text-[#141413]'
                  }`
                }
              >
                <BookOpen className="h-4 w-4" strokeWidth={1.75} />
                <span>Course Catalog</span>
              </NavLink>
              {activeCourse && (
                <NavLink
                  to={`/courses/${activeCourse.slug}`}
                  onClick={() => setMobileNavOpen(false)}
                  className={({ isActive }) =>
                    `flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#E9F0EC] text-[#1B4332]'
                        : 'text-[#57554F] hover:bg-[#F6F4EF] hover:text-[#141413]'
                    }`
                  }
                >
                  <Play className="h-4 w-4" strokeWidth={1.75} />
                  <span className="truncate">Active Studio</span>
                </NavLink>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  setPaletteOpen(true);
                }}
                className="flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 text-left text-sm font-medium text-[#57554F] transition-colors hover:bg-[#F6F4EF] hover:text-[#141413]"
              >
                <Search className="h-4 w-4" strokeWidth={1.75} />
                <span>Command Palette</span>
              </button>
            </nav>
          </div>
        </div>
      )}

      <main>{children}</main>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
