import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  NotebookPen,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../lib/api';

const PREVIEW_TRACKS = [
  {
    title: 'Modern Full-Stack Systems with React 19 & Node',
    tag: 'Frontend Engineering',
    meta: '12 lessons · Intermediate',
  },
  {
    title: 'Distributed Caching & High-Throughput APIs',
    tag: 'Distributed Systems',
    meta: '8 lessons · Advanced',
  },
  {
    title: 'Deep Dive: Concurrency & Database Indexing',
    tag: 'Algorithms & DSA',
    meta: '9 lessons · Advanced',
  },
];

export function AuthPage({ initialMode = 'login' }: { initialMode?: 'login' | 'register' }) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const validateClientSide = (): string | null => {
    if (mode === 'register' && name.trim().length < 2) {
      return 'Please enter your full name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (password.length < 6) {
      return 'Password must be at least 6 characters long.';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationMsg = validateClientSide();
    if (validationMsg) {
      setError(validationMsg);
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to reach server. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError(null);
    setMode('login');
    setEmail('student@academia.dev');
    setPassword('student123');
    setSubmitting(true);

    try {
      await login('student@academia.dev', 'student123');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Demo login failed. Ensure the server and seeded database are running.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F4EF] text-[#141413]">
      <div className="mx-auto grid min-h-screen w-full max-w-[1520px] grid-cols-1 items-center gap-10 px-5 py-8 sm:px-8 sm:py-12 lg:grid-cols-12 lg:gap-12 lg:px-10">
        {/* Left 7 Columns: Editorial Brand Showcase, Live Curriculum Preview Pills & Evaluator Auto-Fill Bar */}
        <section className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-3">
            <BrandMark className="h-10 w-10" />
            <div>
              <span className="block text-base font-semibold tracking-tight text-[#141413]">
                Academia OS
              </span>
              <span className="block text-xs text-[#57554F]">
                Engineering Curriculum &amp; Learning Studio
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <h1 className="max-w-[18ch] font-serif text-4xl leading-[1.08] tracking-tight text-[#141413] sm:text-5xl lg:text-[54px]">
              Structured technical mastery, verified step by step.
            </h1>
            <p className="max-w-[58ch] text-sm leading-relaxed text-[#57554F] sm:text-base">
              Built for computer science and engineering students balancing self-paced industry
              tracks alongside university coursework—combining video studios, concept checkpoints,
              study notes, and server-verified streaks.
            </p>
          </div>

          {/* Live Curriculum Preview Pills */}
          <div className="flex flex-wrap gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#141413]/12 bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-semibold text-[#141413]">
              <PlayCircle className="h-3.5 w-3.5 text-[#1B4332]" strokeWidth={1.75} />
              54 Video Lessons
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#141413]/12 bg-[#EFECE6] px-3.5 py-1.5 text-xs font-semibold text-[#141413]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#1B4332]" strokeWidth={1.75} />
              Concept Self-Checks
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#141413]/12 bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-semibold text-[#141413]">
              <NotebookPen className="h-3.5 w-3.5 text-[#1B4332]" strokeWidth={1.75} />
              MongoDB Study Notes
            </span>
          </div>

          {/* Featured Seeded Tracks */}
          <div className="rounded-2xl border border-[#141413]/10 bg-[#FFFFFF] p-5">
            <div className="mb-3.5 flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#141413]">
                <BookOpen className="h-4 w-4 text-[#1B4332]" strokeWidth={1.75} />
                Seeded Curriculum Preview (6 Tracks)
              </span>
              <span className="font-mono text-[11px] text-[#57554F]">⌘K Palette</span>
            </div>
            <ul className="divide-y divide-[#141413]/8">
              {PREVIEW_TRACKS.map((track) => (
                <li
                  key={track.title}
                  className="flex flex-col justify-between gap-1.5 py-2.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <span className="block truncate text-sm font-medium text-[#141413]">
                      {track.title}
                    </span>
                    <span className="text-[11px] text-[#57554F]">{track.tag}</span>
                  </div>
                  <span className="shrink-0 rounded-md bg-[#EFECE6] px-2.5 py-1 font-mono text-[11px] text-[#141413] tabular-nums">
                    {track.meta}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Embedded Evaluator Quick-Access Auto-Fill Bar */}
          <div className="rounded-2xl border border-[#1B4332]/20 bg-[#E9F0EC] p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#1B4332]">
                  Evaluator Quick-Access Auto-Fill
                </p>
                <p className="mt-0.5 truncate font-mono text-xs text-[#141413]">
                  student@academia.dev · pre-seeded progress, streak &amp; notes
                </p>
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={handleDemoLogin}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-4 text-xs font-semibold text-[#F6F4EF] transition-colors hover:bg-[#2D6A4F] disabled:opacity-60"
              >
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>1-Click Demo Student Fill</span>
              </button>
            </div>
          </div>
        </section>

        {/* Right 5 Columns: Crisp White Auth Form Card */}
        <section className="lg:col-span-5">
          <div className="rounded-2xl border border-[#141413]/10 bg-white p-6 shadow-[0_20px_50px_rgba(20,20,19,0.06)] sm:p-8">
            <div className="mb-5">
              <h2 className="font-serif text-2xl tracking-tight text-[#141413] sm:text-3xl">
                {mode === 'login' ? 'Sign in to your studio' : 'Create your student account'}
              </h2>
              <p className="mt-1 text-xs text-[#57554F]">
                {mode === 'login'
                  ? 'Continue your active courses, study notes, and learning streak.'
                  : 'Track enrollments, checkpoints, and daily study consistency.'}
              </p>
            </div>

            {/* Segmented [Sign In | Create Account] Switch */}
            <div className="mb-6 grid grid-cols-2 rounded-xl border border-[#141413]/10 bg-[#EFECE6] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                  mode === 'login'
                    ? 'bg-white text-[#141413] shadow-xs'
                    : 'text-[#57554F] hover:text-[#141413]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                }}
                className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                  mode === 'register'
                    ? 'bg-white text-[#141413] shadow-xs'
                    : 'text-[#57554F] hover:text-[#141413]'
                }`}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-900"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" strokeWidth={1.75} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="mb-1.5 block text-xs font-semibold text-[#141413]"
                  >
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="min-h-[44px] w-full rounded-xl border border-[#141413]/15 bg-[#F6F4EF] px-3.5 text-sm text-[#141413] placeholder-[#57554F]/65 transition-colors focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1.5 block text-xs font-semibold text-[#141413]"
                >
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@academia.dev"
                  className="min-h-[44px] w-full rounded-xl border border-[#141413]/15 bg-[#F6F4EF] px-3.5 text-sm text-[#141413] placeholder-[#57554F]/65 transition-colors focus:border-[#1B4332] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="mb-1.5 block text-xs font-semibold text-[#141413]"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="min-h-[44px] w-full rounded-xl border border-[#141413]/15 bg-[#F6F4EF] pr-11 pl-3.5 text-sm text-[#141413] placeholder-[#57554F]/65 transition-colors focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-1.5 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#57554F] transition-colors hover:bg-[#EFECE6] hover:text-[#141413]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                    ) : (
                      <Eye className="h-4 w-4" strokeWidth={1.75} />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-4 text-sm font-semibold text-[#F6F4EF] transition-colors hover:bg-[#2D6A4F] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                    <span>{mode === 'login' ? 'Signing in...' : 'Creating account...'}</span>
                  </>
                ) : (
                  <>
                    <span>{mode === 'login' ? 'Sign In to Workspace' : 'Create Student Account'}</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                  </>
                )}
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
