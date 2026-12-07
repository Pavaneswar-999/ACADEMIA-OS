import {
  CourseCategory,
  CourseLevel,
  ILessonCheckpoint,
  IModule,
} from '../models/Course.js';

export interface SeedCourseInput {
  title: string;
  slug: string;
  tagline: string;
  category: CourseCategory;
  level: CourseLevel;
  instructor: {
    name: string;
    title: string;
    avatarUrl: string;
  };
  rating: number;
  enrolledCount: number;
  modules: IModule[];
}

interface LessonInput {
  id: string;
  title: string;
  durationMinutes: number;
  type: 'article' | 'video' | 'exercise';
  videoId: string;
  videoTitle: string;
  summary: string;
  codeSnippet: string;
  takeaways: string[];
  checkpoint: ILessonCheckpoint;
}

function makeLesson(input: LessonInput) {
  const takeawaysList = input.takeaways.map((t) => `- ${t}`).join('\n');
  const contentMarkdown = `## ${input.title}

${input.summary}

### Architectural Context

When building production systems under real latency and team constraints, clarity at boundaries matters more than clever abstractions. Focus on explicit contracts, predictable failure modes, and observable state transitions.

\`\`\`ts
${input.codeSnippet}
\`\`\`

### Practice Checkpoint

Before advancing to the next module, trace how data flows across the boundary above and verify where idempotency or validation must be enforced on the server.`;

  return {
    id: input.id,
    title: input.title,
    durationMinutes: input.durationMinutes,
    type: input.type,
    videoUrl: `https://www.youtube.com/embed/${input.videoId}?rel=0`,
    videoTitle: input.videoTitle,
    keyTakeaways: input.takeaways,
    checkpoint: input.checkpoint,
    contentMarkdown,
  };
}

// Verified embeddable YouTube video catalog (checked via youtube.com/oembed)
const VIDEOS = {
  react19: { id: 'EPaLg4U_K1o', title: 'Exploring React 19 Features - use() Hook, Actions & More' },
  node100: { id: 'BwM1V4_dl14', title: 'Node.js Explained in 100 Seconds' },
  nodeCrash: { id: '32M1al-Y6Ag', title: 'Node.js Crash Course' },
  expressCrash: { id: 'CnH3kAXSrmU', title: 'Express Crash Course' },
  redisIntro: { id: 'z_NbVtbgBJw', title: 'What Is Redis Really About? Why Is It So Popular?' },
  cacheSystems: { id: 'dGAgxozNWFE', title: 'Cache Systems Every Developer Should Know' },
  redisTop5: { id: 'a4yX7RUgTxI', title: 'Top 5 Redis Use Cases' },
  redisCrash: { id: 'V7FPk4J10KI', title: 'Redis In-Memory Database Crash Course' },
  cachingBasics: { id: 'ccemOqDrc2I', title: 'Basic Caching Techniques Explained' },
  cssMotion: { id: 'ZSNiSdB8Ens', title: 'CSS Animations to Bring Your Site to Life' },
  radixUi: { id: 'D-NDIy6A1Zw', title: 'Radix UI Tutorial: Create Customizable UI Components' },
  githubActions: { id: 'eB0nUzAI7M8', title: '5 Ways to DevOps-ify Your App - GitHub Actions Tutorial' },
  dockerCourse: { id: '3c-iBn73dDE', title: 'Docker Tutorial for Beginners' },
  btreeProd: { id: 'a1Z40OC553Y', title: 'B-Tree vs B+Tree in Production Database Systems' },
  bplusWhy: { id: '09E-tVAUqQw', title: 'Why Do Databases Store Data in B+ Trees?' },
  uselessIndexes: { id: 'oebtXK16WuU', title: 'When Indexes Are Useless | Backend Engineering' },
  storybookReact: { id: 'VApXDsYO5Gg', title: 'Component Design System in React with Storybook JS' },
  storybookTs: { id: 'qSkHRVLcj6U', title: 'Create Your Own Design System with Storybook, React & TypeScript' },
};

export const SEED_COURSES: SeedCourseInput[] = [
  {
    title: 'Modern Full-Stack Systems with React 19 & Node',
    slug: 'modern-fullstack-react-19-node',
    tagline:
      'End-to-end architecture for type-safe REST APIs, optimistic UI mutations, and resilient MongoDB persistence.',
    category: 'Frontend Engineering',
    level: 'Intermediate',
    instructor: {
      name: 'Elena Rostova',
      title: 'Principal Systems Architect',
      avatarUrl: '',
    },
    rating: 4.9,
    enrolledCount: 1420,
    modules: [
      {
        id: 'fs-mod-1',
        title: 'Module 1: Server Contracts & Domain Modeling',
        lessons: [
          makeLesson({
            id: 'fs-l1',
            title: 'Designing Boundary-Safe REST Contracts',
            durationMinutes: 18,
            type: 'video',
            videoId: VIDEOS.expressCrash.id,
            videoTitle: VIDEOS.expressCrash.title,
            summary:
              'Establish strict request/response DTOs so frontend views never couple directly to internal database documents.',
            codeSnippet: `export interface EnrollmentSummary {
  courseId: string;
  progressPercent: number;
  status: 'enrolled' | 'in-progress' | 'completed';
}`,
            takeaways: [
              'Separate persistence schemas from serialized API payloads.',
              'Compute derived metrics like progressPercent exclusively on the server.',
              'Return consistent JSON error envelopes across every route handler.',
            ],
            checkpoint: {
              question: 'Where should progressPercent be calculated to prevent client tampering?',
              options: [
                'Inside localStorage on the browser',
                'Exclusively on the server when toggling lessons',
                'Inside CSS custom properties',
              ],
              correctIndex: 1,
              explanation:
                'Computing progressPercent on the server ensures database state, UI meters, and streaks remain authoritative.',
            },
          }),
          makeLesson({
            id: 'fs-l2',
            title: 'Stateless JWT Auth & Bcrypt Hardening',
            durationMinutes: 22,
            type: 'video',
            videoId: VIDEOS.nodeCrash.id,
            videoTitle: VIDEOS.nodeCrash.title,
            summary:
              'Implement salted password hashing with bcryptjs and verify signed JWT tokens in Express middleware.',
            codeSnippet: `const passwordHash = await bcrypt.hash(password, 10);
const token = jwt.sign({ userId, role }, env.jwtSecret, { expiresIn: '7d' });`,
            takeaways: [
              'Never store plaintext passwords or expose passwordHash in queries.',
              'Normalize and index email fields at the schema layer.',
              'Use optionalAuth for public routes that enrich data for signed-in users.',
            ],
            checkpoint: {
              question: 'Why does User normalize email with lowercase: true and trim: true?',
              options: [
                'To reduce JWT token length',
                'To prevent duplicate accounts differing only by casing or whitespace',
                'To speed up bcrypt salt generation',
              ],
              correctIndex: 1,
              explanation:
                'Normalizing emails guarantees consistent unique index matching regardless of user capitalization.',
            },
          }),
          makeLesson({
            id: 'fs-l3',
            title: 'Idempotent Mutations & Compound Indexes',
            durationMinutes: 20,
            type: 'exercise',
            videoId: VIDEOS.node100.id,
            videoTitle: VIDEOS.node100.title,
            summary:
              'Prevent duplicate enrollment rows under concurrent clicks using MongoDB compound unique indexes.',
            codeSnippet: `enrollmentSchema.index({ userId: 1, courseId: 1 }, { unique: true });`,
            takeaways: [
              'Enforce uniqueness in the database, not only in application checks.',
              'Make POST /enrollments/:courseId safely repeatable.',
              'Increment aggregate counters only on initial document creation.',
            ],
            checkpoint: {
              question: 'What happens when POST /api/enrollments/:courseId is called twice for the same user?',
              options: [
                'Two duplicate enrollment documents are inserted',
                'The existing enrollment is returned idempotently without incrementing enrolledCount again',
                'The server deletes the previous enrollment',
              ],
              correctIndex: 1,
              explanation:
                'Idempotent enrollment returns the existing record cleanly and keeps enrolledCount accurate.',
            },
          }),
        ],
      },
      {
        id: 'fs-mod-2',
        title: 'Module 2: React State & Optimistic Workflows',
        lessons: [
          makeLesson({
            id: 'fs-l4',
            title: 'Structuring Auth Context & Token Lifecycle',
            durationMinutes: 16,
            type: 'video',
            videoId: VIDEOS.react19.id,
            videoTitle: VIDEOS.react19.title,
            summary:
              'Hydrate user session state cleanly on startup while handling 401 expiration gracefully without flicker.',
            codeSnippet: `useEffect(() => {
  if (!token) return setBooting(false);
  api.getMe().then(setUser).catch(clearSession).finally(() => setBooting(false));
}, [token]);`,
            takeaways: [
              'Centralize Authorization header injection inside a single API client.',
              'Clear stale tokens automatically on 401 responses.',
              'Render skeleton placeholders rather than layout-shifting spinners.',
            ],
            checkpoint: {
              question: 'How should the client respond if GET /api/auth/me returns HTTP 401?',
              options: [
                'Clear the stored token and redirect to /login',
                'Retry in an infinite synchronous loop',
                'Keep rendering stale profile data indefinitely',
              ],
              correctIndex: 0,
              explanation:
                'Clearing an expired or invalid JWT token prevents broken authenticated requests and routes cleanly to sign-in.',
            },
          }),
          makeLesson({
            id: 'fs-l5',
            title: 'Zero-Latency Optimistic Lesson Toggles',
            durationMinutes: 24,
            type: 'video',
            videoId: VIDEOS.react19.id,
            videoTitle: VIDEOS.react19.title,
            summary:
              'Update completion UI immediately while reconciling with the server-computed progressPercent and streakDays.',
            codeSnippet: `const { enrollment, userStats } = await api.toggleLesson(courseId, lessonId);
syncEnrollment(enrollment);
syncUserStats(userStats);`,
            takeaways: [
              'Keep server responses authoritative so client state never drifts.',
              'Propagate updated streak counts across header and KPI strips immediately.',
              'Surface explicit error recovery if a network mutation fails.',
            ],
            checkpoint: {
              question: 'Why does toggleLesson return both enrollment and userStats?',
              options: [
                'So the client can update progress bars and the header streak badge without reloading',
                'Because MongoDB cannot update two fields separately',
                'To cache course markdown in sessionStorage',
              ],
              correctIndex: 0,
              explanation:
                'Returning fresh userStats lets AuthContext synchronize streakDays and the 30-day heatmap instantaneously.',
            },
          }),
          makeLesson({
            id: 'fs-l6',
            title: 'Keyboard-First Command Palettes (Cmd+K)',
            durationMinutes: 21,
            type: 'exercise',
            videoId: VIDEOS.radixUi.id,
            videoTitle: VIDEOS.radixUi.title,
            summary:
              'Build an accessible modal command palette with fuzzy matching across routes, courses, and syllabus topics.',
            codeSnippet: `window.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    togglePalette();
  }
});`,
            takeaways: [
              'Support ArrowUp/ArrowDown, Enter, and Escape keyboard navigation.',
              'Call e.preventDefault() so browser address bar shortcuts do not hijack Ctrl+K.',
              'Index both course titles and nested lesson topics for instant discovery.',
            ],
            checkpoint: {
              question: 'Why call e.preventDefault() inside the Cmd/Ctrl + K keydown listener?',
              options: [
                'To prevent browsers from focusing the browser search/address bar instead of opening the palette',
                'To disable Escape key handling',
                'To persist search queries to MongoDB',
              ],
              correctIndex: 0,
              explanation:
                'Browsers bind Ctrl+K to search/address focus by default; preventDefault ensures the app palette opens reliably.',
            },
          }),
        ],
      },
      {
        id: 'fs-mod-3',
        title: 'Module 3: Performance, Caching & Resilience',
        lessons: [
          makeLesson({
            id: 'fs-l7',
            title: 'Lean Queries & Projection Tuning in Mongoose',
            durationMinutes: 17,
            type: 'video',
            videoId: VIDEOS.uselessIndexes.id,
            videoTitle: VIDEOS.uselessIndexes.title,
            summary:
              'Bypass Mongoose hydration overhead on read-heavy catalog endpoints using .lean() and targeted projections.',
            codeSnippet: `const courses = await Course.find(filter).sort({ createdAt: 1 }).lean();`,
            takeaways: [
              'Use .lean() for read-only list endpoints to cut memory allocations.',
              'Avoid N+1 queries by batching enrollment lookups with $in.',
              'Escape user search strings before constructing RegExp filters.',
            ],
            checkpoint: {
              question: 'What is the primary benefit of .lean() on Mongoose read queries?',
              options: [
                'It automatically encrypts all returned strings',
                'It returns plain JS objects without full Mongoose document hydration overhead',
                'It deletes unused indexes in MongoDB',
              ],
              correctIndex: 1,
              explanation:
                '.lean() skips building Mongoose getters, setters, and change-tracking wrappers on read-only responses.',
            },
          }),
          makeLesson({
            id: 'fs-l8',
            title: 'Rate Limiting, Helmet & CORS Boundaries',
            durationMinutes: 15,
            type: 'video',
            videoId: VIDEOS.expressCrash.id,
            videoTitle: VIDEOS.expressCrash.title,
            summary:
              'Harden Express APIs before deploying across decoupled static frontend and web service origins.',
            codeSnippet: `app.use(helmet());
app.use(cors({ origin: env.clientOrigin.split(','), credentials: true }));`,
            takeaways: [
              'Configure explicit CORS origins instead of wildcarding in production.',
              'Apply rate limiting to authentication endpoints to mitigate brute force.',
              'Keep secrets in environment variables excluded by .gitignore.',
            ],
            checkpoint: {
              question: 'Why apply express-rate-limit specifically to /api/auth routes?',
              options: [
                'To compress JSON payloads',
                'To throttle credential stuffing and brute-force login attempts',
                'To speed up Vite static asset bundling',
              ],
              correctIndex: 1,
              explanation:
                'Authentication routes are prime brute-force targets; rate limiting bounds repeated login guesses.',
            },
          }),
          makeLesson({
            id: 'fs-l9',
            title: 'Error Boundaries & Actionable Recovery States',
            durationMinutes: 19,
            type: 'exercise',
            videoId: VIDEOS.react19.id,
            videoTitle: VIDEOS.react19.title,
            summary:
              'Design failure states that explain what happened and offer a single-click retry path.',
            codeSnippet: `if (error) return <ErrorState message={error} onRetry={reload} />;`,
            takeaways: [
              'Never swallow network errors silently.',
              'Distinguish empty states from failed data fetches.',
              'Preserve user input on form validation errors.',
            ],
            checkpoint: {
              question: 'What distinguishes a good error state from an empty state?',
              options: [
                'An error state explains the failure and offers a Retry action without pretending zero data exists',
                'An error state renders a blank screen',
                'Empty states always return HTTP 500',
              ],
              correctIndex: 0,
              explanation:
                'Showing "0 courses" when an API call failed misleads users; clear error states provide recovery.',
            },
          }),
        ],
      },
      {
        id: 'fs-mod-4',
        title: 'Module 4: Production Shipping & Telemetry',
        lessons: [
          makeLesson({
            id: 'fs-l10',
            title: 'Decoupled Render Static + Web Service Topology',
            durationMinutes: 20,
            type: 'video',
            videoId: VIDEOS.githubActions.id,
            videoTitle: VIDEOS.githubActions.title,
            summary:
              'Configure Vite build-time environment variables and Express health checks for zero-downtime deploys.',
            codeSnippet: `app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));`,
            takeaways: [
              'Expose /api/health for automated platform readiness probes.',
              'Use VITE_API_URL to decouple frontend builds from backend hosts.',
              'Configure SPA fallback rewrites on static hosting for deep routes.',
            ],
            checkpoint: {
              question: 'Why does a React SPA hosted as a Render Static Site need a /* -> /index.html rewrite?',
              options: [
                'To compile TypeScript in the browser',
                'So direct refreshes on routes like /courses/slug load index.html instead of 404ing',
                'To proxy MongoDB queries directly from HTML',
              ],
              correctIndex: 1,
              explanation:
                'Client-side routers resolve /courses/:slug in JS; static servers must serve index.html for unknown paths.',
            },
          }),
          makeLesson({
            id: 'fs-l11',
            title: 'Idempotent Seeding & Demo Environments',
            durationMinutes: 14,
            type: 'video',
            videoId: VIDEOS.nodeCrash.id,
            videoTitle: VIDEOS.nodeCrash.title,
            summary:
              'Write repeatable database seeders that populate realistic curricula without duplicating rows on re-runs.',
            codeSnippet: `await User.findOneAndUpdate({ email }, { $setOnInsert: doc }, { upsert: true });`,
            takeaways: [
              'Use upsert with $setOnInsert for user progress preservation.',
              'Seed relative UTC dates so streak heatmaps remain fresh on any date.',
              'Verify idempotency by running npm run seed twice consecutively.',
            ],
            checkpoint: {
              question: 'Why use $setOnInsert when seeding demo student enrollments?',
              options: [
                'It deletes user progress on every deploy',
                'It inserts default progress only if absent, preserving subsequent student completions',
                'It disables MongoDB schema validation',
              ],
              correctIndex: 1,
              explanation:
                '$setOnInsert makes re-running the seeder safe without clobbering real progress or duplicating rows.',
            },
          }),
          makeLesson({
            id: 'fs-l12',
            title: 'Responsive Verification Across 375px–1920px',
            durationMinutes: 22,
            type: 'exercise',
            videoId: VIDEOS.cssMotion.id,
            videoTitle: VIDEOS.cssMotion.title,
            summary:
              'Audit layout ergonomics, tap target sizes, and scrollWidth invariants across mobile, tablet, and desktop.',
            codeSnippet: `const hasOverflow = document.documentElement.scrollWidth > document.documentElement.clientWidth;`,
            takeaways: [
              'Verify minimum 44px touch targets on primary mobile actions.',
              'Collapse split-pane drawers cleanly into slide-over panels on mobile.',
              'Keep code blocks inside overflow-x-auto containers so they never break 375px layouts.',
            ],
            checkpoint: {
              question: 'Which DOM invariant verifies zero horizontal overflow at any viewport width?',
              options: [
                'document.documentElement.scrollWidth <= document.documentElement.clientWidth',
                'window.innerHeight > window.innerWidth',
                'document.body.children.length === 1',
              ],
              correctIndex: 0,
              explanation:
                'When scrollWidth exceeds clientWidth, elements are overflowing horizontally past the viewport edge.',
            },
          }),
        ],
      },
    ],
  },
  {
    title: 'Distributed Caching & High-Throughput APIs',
    slug: 'distributed-caching-high-throughput-apis',
    tagline:
      'Master cache invalidation, stampede prevention, consistent hashing, and tail-latency reduction under load.',
    category: 'Distributed Systems',
    level: 'Advanced',
    instructor: {
      name: 'Marcus Chen',
      title: 'Staff Infrastructure Engineer',
      avatarUrl: '',
    },
    rating: 4.9,
    enrolledCount: 980,
    modules: [
      {
        id: 'dc-mod-1',
        title: 'Module 1: Cache Topologies & Coherence',
        lessons: [
          makeLesson({
            id: 'dc-l1',
            title: 'Cache-Aside vs Write-Through Trade-Offs',
            durationMinutes: 24,
            type: 'video',
            videoId: VIDEOS.cacheSystems.id,
            videoTitle: VIDEOS.cacheSystems.title,
            summary:
              'Compare read-repair cache-aside patterns against synchronous write-through pipelines under mixed workloads.',
            codeSnippet: `const cached = await redis.get(key);
if (cached) return JSON.parse(cached);
const fresh = await db.findById(id);
await redis.set(key, JSON.stringify(fresh), 'EX', 300);`,
            takeaways: [
              'Cache-aside isolates cache outages from write availability.',
              'Always bound cached entries with explicit TTLs and jitter.',
              'Version cache keys when payload schemas evolve.',
            ],
            checkpoint: {
              question: 'Why add jitter to cache TTL expirations?',
              options: [
                'To increase Redis memory usage',
                'To spread out expirations and avoid synchronized cache stampedes',
                'To force cache misses on every request',
              ],
              correctIndex: 1,
              explanation:
                'Randomized jitter prevents thousands of keys from expiring simultaneously and overwhelming the database.',
            },
          }),
          makeLesson({
            id: 'dc-l2',
            title: 'Preventing Thundering Herds with Singleflight',
            durationMinutes: 26,
            type: 'video',
            videoId: VIDEOS.redisIntro.id,
            videoTitle: VIDEOS.redisIntro.title,
            summary:
              'Coalesce concurrent cache misses for the same hot key into a single upstream database query.',
            codeSnippet: `const inflight = pending.get(key) ?? fetchAndCache(key).finally(() => pending.delete(key));
pending.set(key, inflight);
return inflight;`,
            takeaways: [
              'Use probabilistic early expiration or request coalescing on hot keys.',
              'Share one in-flight promise across concurrent callers for the same key.',
              'Monitor cache hit ratio alongside p99 upstream query latency.',
            ],
            checkpoint: {
              question: 'What problem does singleflight request coalescing solve?',
              options: [
                'Multiple concurrent misses for the same hot key hitting the database simultaneously',
                'Slow CSS transitions in the browser',
                'Invalidating JWT signatures',
              ],
              correctIndex: 0,
              explanation:
                'Singleflight deduplicates concurrent origin fetches for an identical missing key into one query.',
            },
          }),
          makeLesson({
            id: 'dc-l3',
            title: 'Consistent Hashing & Virtual Nodes',
            durationMinutes: 22,
            type: 'exercise',
            videoId: VIDEOS.cachingBasics.id,
            videoTitle: VIDEOS.cachingBasics.title,
            summary:
              'Minimize key remapping when cache shards scale up or down using hash rings with virtual nodes.',
            codeSnippet: `const slot = hashRing.lowerBound(fnv1a(cacheKey));`,
            takeaways: [
              'Modulo hashing invalidates nearly all keys on node count changes.',
              'Virtual nodes smooth uneven load distribution across physical shards.',
              'Design graceful fallback when a shard temporarily disconnects.',
            ],
            checkpoint: {
              question: 'Why are virtual nodes added to a consistent hashing ring?',
              options: [
                'To balance key distribution evenly across physical shards and avoid hot spots',
                'To disable cache eviction policies',
                'To double network hops per request',
              ],
              correctIndex: 0,
              explanation:
                'Each physical node owns many points around the ring, reducing variance in key counts per node.',
            },
          }),
          makeLesson({
            id: 'dc-l4',
            title: 'Negative Caching & Bloom Filters',
            durationMinutes: 18,
            type: 'video',
            videoId: VIDEOS.redisTop5.id,
            videoTitle: VIDEOS.redisTop5.title,
            summary:
              'Protect primary databases from repeated lookups for nonexistent IDs using short-TTL tombstones.',
            codeSnippet: `if (record === null) await redis.set(key, '__NULL__', 'EX', 30);`,
            takeaways: [
              'Cache negative results with shorter TTLs than positive hits.',
              'Use Bloom filters at the edge for immutable high-cardinality sets.',
              'Invalidate tombstone keys immediately when a matching record is created.',
            ],
            checkpoint: {
              question: 'Why should negative cache entries use a shorter TTL than normal entries?',
              options: [
                'To ensure newly created records become visible quickly without stale 404s',
                'Because Redis charges extra for null values',
                'Because Bloom filters cannot store strings',
              ],
              correctIndex: 0,
              explanation:
                'Short negative TTLs bound staleness if a previously missing ID is later created without explicit invalidation.',
            },
          }),
        ],
      },
      {
        id: 'dc-mod-2',
        title: 'Module 2: Backpressure, Quotas & Edge Delivery',
        lessons: [
          makeLesson({
            id: 'dc-l5',
            title: 'Token Bucket & Sliding Window Rate Limiters',
            durationMinutes: 25,
            type: 'video',
            videoId: VIDEOS.redisCrash.id,
            videoTitle: VIDEOS.redisCrash.title,
            summary:
              'Enforce fair API tenant quotas using atomic Redis Lua scripts without race conditions.',
            codeSnippet: `const allowed = await rateLimiter.consume(tenantId, 1);
if (!allowed) return res.status(429).set('Retry-After', '12').json({ error: 'Rate limit exceeded' });`,
            takeaways: [
              'Return Retry-After headers so well-behaved clients back off cleanly.',
              'Prefer sliding windows to avoid boundary burst spikes.',
              'Apply stricter limits on unauthenticated and mutation routes.',
            ],
            checkpoint: {
              question: 'Which HTTP status code and header pair signals rate-limit backpressure cleanly?',
              options: [
                '200 OK with empty body',
                '429 Too Many Requests with Retry-After header',
                '301 Moved Permanently',
              ],
              correctIndex: 1,
              explanation:
                '429 + Retry-After tells clients both that they were throttled and when to safely retry.',
            },
          }),
          makeLesson({
            id: 'dc-l6',
            title: 'HTTP ETag, Stale-While-Revalidate & CDNs',
            durationMinutes: 20,
            type: 'video',
            videoId: VIDEOS.cacheSystems.id,
            videoTitle: VIDEOS.cacheSystems.title,
            summary:
              'Push read scalability to the network edge with deterministic cache-control directives.',
            codeSnippet: `res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');`,
            takeaways: [
              'Never mark user-specific authenticated responses as public.',
              'Use Vary headers carefully to avoid fragmenting CDN hit rates.',
              'Leverage conditional GETs with ETags for large curriculum payloads.',
            ],
            checkpoint: {
              question: 'What happens if you attach Cache-Control: public to an authenticated /me endpoint?',
              options: [
                'Shared CDNs or proxies may cache and serve one user’s private data to another user',
                'The browser clears localStorage automatically',
                'HTTPS upgrades to HTTP/3',
              ],
              correctIndex: 0,
              explanation:
                'Personalized or Authorization-gated responses must use private or no-store directives.',
            },
          }),
          makeLesson({
            id: 'dc-l7',
            title: 'Circuit Breakers & Adaptive Timeouts',
            durationMinutes: 23,
            type: 'exercise',
            videoId: VIDEOS.redisIntro.id,
            videoTitle: VIDEOS.redisIntro.title,
            summary:
              'Fail fast when downstream dependencies degrade so thread pools and event loops stay responsive.',
            codeSnippet: `const controller = new AbortController();
const timer = setTimeout(() => controller.abort(), 1500);`,
            takeaways: [
              'Every outbound network call needs a bounded timeout.',
              'Trip circuit breakers after consecutive error thresholds, then half-open probe.',
              'Shed non-critical enrichment work before failing core requests.',
            ],
            checkpoint: {
              question: 'What is the purpose of the half-open state in a circuit breaker?',
              options: [
                'To permanently disable the service',
                'To test whether a degraded downstream dependency has recovered using limited probe traffic',
                'To bypass TLS verification',
              ],
              correctIndex: 1,
              explanation:
                'Half-open lets a small probe pass before closing the breaker again if the dependency is healthy.',
            },
          }),
          makeLesson({
            id: 'dc-l8',
            title: 'Load Testing Tail Latencies (p95 / p99)',
            durationMinutes: 22,
            type: 'video',
            videoId: VIDEOS.cachingBasics.id,
            videoTitle: VIDEOS.cachingBasics.title,
            summary:
              'Measure coordinated omission-free latency percentiles and pinpoint serialization bottlenecks.',
            codeSnippet: `console.log({ p50, p95, p99, errorRate });`,
            takeaways: [
              'Averages hide tail latency pain experienced by active users.',
              'Profile JSON serialization and event-loop lag under concurrency.',
              'Validate cache warm-up behavior before shifting production traffic.',
            ],
            checkpoint: {
              question: 'Why optimize p99 latency instead of only mean latency?',
              options: [
                'Mean latency masks severe slowdowns affecting the slowest 1% of requests and high-fan-out pages',
                'p99 is always smaller than p50',
                'Databases only log p99 queries',
              ],
              correctIndex: 0,
              explanation:
                'A handful of slow downstream calls compound across fan-out requests and degrade real user experience.',
            },
          }),
        ],
      },
    ],
  },
  {
    title: 'Micro-Interactions, Spatial Layouts & Motion Craft',
    slug: 'micro-interactions-spatial-layouts-motion-craft',
    tagline:
      'Build tactile interfaces with crisp hierarchy, purposeful 150ms transitions, and spatial rhythm inspired by Linear.',
    category: 'UI/UX Architecture',
    level: 'Foundational',
    instructor: {
      name: 'Sora Takahashi',
      title: 'Staff Design Engineer',
      avatarUrl: '',
    },
    rating: 4.8,
    enrolledCount: 1650,
    modules: [
      {
        id: 'mi-mod-1',
        title: 'Module 1: Surface Hierarchy & Typographic Precision',
        lessons: [
          makeLesson({
            id: 'mi-l1',
            title: 'Layered Dark Surfaces & Hairline Contrast',
            durationMinutes: 15,
            type: 'video',
            videoId: VIDEOS.cssMotion.id,
            videoTitle: VIDEOS.cssMotion.title,
            summary:
              'Establish depth across #0D0D11 canvases, #13141B panels, and #1A1B23 cards using 1px rgba borders.',
            codeSnippet: `background: #1A1B23;
border: 1px solid rgba(255, 255, 255, 0.08);`,
            takeaways: [
              'Use subtle luminance steps rather than heavy drop shadows on dark UIs.',
              'Keep interactive hover borders slightly brighter (0.14–0.18 alpha).',
              'Reserve vibrant accent colors for primary actions and active state.',
            ],
            checkpoint: {
              question: 'How do dark developer interfaces communicate surface elevation cleanly?',
              options: [
                'Subtle background luminance steps paired with crisp 1px translucent hairline borders',
                'Thick neon drop shadows on every text label',
                'Pure #FFFFFF card backgrounds',
              ],
              correctIndex: 0,
              explanation:
                'Stepwise surface luminance and hairline rgba borders create depth without visual noise.',
            },
          }),
          makeLesson({
            id: 'mi-l2',
            title: 'Tabular Numerals & Metric Alignment',
            durationMinutes: 14,
            type: 'article',
            videoId: VIDEOS.storybookReact.id,
            videoTitle: VIDEOS.storybookReact.title,
            summary:
              'Prevent horizontal jitter in counters, streaks, and progress meters with tabular-nums font settings.',
            codeSnippet: `.metric-value {
  font-variant-numeric: tabular-nums;
}`,
            takeaways: [
              'Apply tabular-nums to every percentage, timer, date, and counter.',
              'Pair tight display tracking with generous body line-height.',
              'Keep reading columns constrained to 65–75ch for sustained focus.',
            ],
            checkpoint: {
              question: 'What visual bug does font-variant-numeric: tabular-nums prevent?',
              options: [
                'Horizontal layout jitter when numbers like 67% update to 75% or 100%',
                'Dark mode contrast failures',
                'Broken iframe embeds',
              ],
              correctIndex: 0,
              explanation:
                'Tabular figures give every digit identical advance width so live counters never shift adjacent text.',
            },
          }),
          makeLesson({
            id: 'mi-l3',
            title: 'Spatial Rhythm on an 8pt Grid',
            durationMinutes: 18,
            type: 'exercise',
            videoId: VIDEOS.cssMotion.id,
            videoTitle: VIDEOS.cssMotion.title,
            summary:
              'Balance dense operational dashboards with intentional breathing room between unrelated groups.',
            codeSnippet: `gap: 1.5rem; /* 24px separation between cards, 12px inside groups */`,
            takeaways: [
              'Place more whitespace above section headings than below them.',
              'Avoid nesting cards inside cards unless structurally required.',
              'Adapt grid column counts cleanly at 375px, 768px, 1280px, and 1440px.',
            ],
            checkpoint: {
              question: 'How does asymmetric bento layout improve dashboard scannability?',
              options: [
                'It allocates visual weight proportional to task importance instead of uniform identical boxes',
                'It hides all metrics behind modals',
                'It forces horizontal scrolling on desktop',
              ],
              correctIndex: 0,
              explanation:
                'Asymmetric sizing anchors primary actions like Resume Learning while keeping secondary KPIs scannable.',
            },
          }),
        ],
      },
      {
        id: 'mi-mod-2',
        title: 'Module 2: Purposeful Motion & Keyboard Ergonomics',
        lessons: [
          makeLesson({
            id: 'mi-l4',
            title: '150ms–220ms State Transitions in Operate UIs',
            durationMinutes: 16,
            type: 'video',
            videoId: VIDEOS.cssMotion.id,
            videoTitle: VIDEOS.cssMotion.title,
            summary:
              'Keep tool interfaces snappy by confining transitions to transform, opacity, and color.',
            codeSnippet: `transition: transform 180ms cubic-bezier(0.16, 1, 0.3, 1), opacity 180ms ease;`,
            takeaways: [
              'Never block user input behind slow decorative entrance animations.',
              'Honor prefers-reduced-motion media queries globally.',
              'Use subtle border or background shifts to confirm click feedback.',
            ],
            checkpoint: {
              question: 'Why keep operational UI transitions between 150ms and 220ms?',
              options: [
                'Longer choreographies slow down repeat workflows and feel sluggish',
                'CSS fails to parse values over 300ms',
                'Shorter transitions disable GPU acceleration',
              ],
              correctIndex: 0,
              explanation:
                'Users in productive tools want immediate feedback without waiting for theatrical animations.',
            },
          }),
          makeLesson({
            id: 'mi-l5',
            title: 'Slide-Over Drawers & Focus Management',
            durationMinutes: 20,
            type: 'exercise',
            videoId: VIDEOS.radixUi.id,
            videoTitle: VIDEOS.radixUi.title,
            summary:
              'Build responsive syllabus drawers that slide cleanly over mobile screens without trapping scroll.',
            codeSnippet: `useEffect(() => {
  if (!open) return;
  const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
  window.addEventListener('keydown', onKey);
  return () => window.removeEventListener('keydown', onKey);
}, [open, onClose]);`,
            takeaways: [
              'Always provide an obvious close button and Escape key dismissal.',
              'Ensure backdrop clicks dismiss mobile drawers predictably.',
              'Use fixed overlays so parent overflow settings never clip drawers.',
            ],
            checkpoint: {
              question: 'Why should overlays and command palettes use fixed positioning or portals?',
              options: [
                'So ancestor overflow: hidden containers do not clip them',
                'So they load faster from CDN',
                'To avoid needing keyboard event handlers',
              ],
              correctIndex: 0,
              explanation:
                'Fixed/portal positioning escapes local stacking and clipping contexts.',
            },
          }),
          makeLesson({
            id: 'mi-l6',
            title: 'Animated Progress Meters & Completion Feedback',
            durationMinutes: 17,
            type: 'article',
            videoId: VIDEOS.storybookReact.id,
            videoTitle: VIDEOS.storybookReact.title,
            summary:
              'Communicate state changes with smooth width transitions and emerald completion indicators.',
            codeSnippet: `<div className="h-2 rounded-full bg-white/10 overflow-hidden">
  <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: \`\${percent}%\` }} />
</div>`,
            takeaways: [
              'Shift progress bar hue to Emerald (#10B981) when reaching 100%.',
              'Pair visual meters with exact numeric percentages for accessibility.',
              'Persist every progress update on the server.',
            ],
            checkpoint: {
              question: 'Why pair a visual progress bar with exact text like "8 / 12 lessons (67%)"?',
              options: [
                'Color and width alone fail screen readers and make small increments hard to gauge precisely',
                'CSS width percentages are unsupported on mobile',
                'It doubles API throughput',
              ],
              correctIndex: 0,
              explanation:
                'Combining visual geometry with explicit numeric ratios satisfies both rapid visual scan and accessibility.',
            },
          }),
          makeLesson({
            id: 'mi-l7',
            title: 'Interactive Heatmaps & Hover Tooltips',
            durationMinutes: 21,
            type: 'video',
            videoId: VIDEOS.radixUi.id,
            videoTitle: VIDEOS.radixUi.title,
            summary:
              'Render a 30-day consistency matrix with crisp hover tooltips and zero container overflow.',
            codeSnippet: `const intensity = count === 0 ? 'bg-white/[0.04]' : count >= 3 ? 'bg-emerald-500' : 'bg-indigo-500/50';`,
            takeaways: [
              'Scale grid columns gracefully across mobile, tablet, and desktop widths.',
              'Expose date and completion count via accessible aria-labels and tooltips.',
              'Ensure zero horizontal overflow on 375px viewports.',
            ],
            checkpoint: {
              question: 'How does the 30-day heatmap avoid cramping on a 375px mobile viewport?',
              options: [
                'It wraps into a responsive 10-column grid on mobile and expands to 15 columns on wider screens',
                'It forces horizontal scrolling inside the card',
                'It hides 20 days of data on mobile',
              ],
              correctIndex: 0,
              explanation:
                'Adapting grid column count preserves comfortable touch targets while keeping all 30 days visible.',
            },
          }),
        ],
      },
      {
        id: 'mi-mod-3',
        title: 'Module 3: States, Empty Views & Polish',
        lessons: [
          makeLesson({
            id: 'mi-l8',
            title: 'Skeleton Loaders That Match Final Geometry',
            durationMinutes: 14,
            type: 'article',
            videoId: VIDEOS.storybookTs.id,
            videoTitle: VIDEOS.storybookTs.title,
            summary:
              'Eliminate cumulative layout shift by matching skeleton dimensions to real dashboard cards.',
            codeSnippet: `<div className="h-24 rounded-xl bg-white/[0.04] animate-pulse" />`,
            takeaways: [
              'Avoid generic centered spinners for full-page data loads.',
              'Match card height and grid structure between loading and loaded states.',
              'Keep pulse animations subtle on dark backgrounds.',
            ],
            checkpoint: {
              question: 'Why prefer geometry-matched skeletons over centered spinners?',
              options: [
                'They reduce perceived latency and prevent abrupt layout shifts when data arrives',
                'Spinners cannot be rendered in React 19',
                'Skeletons eliminate the need for API error handling',
              ],
              correctIndex: 0,
              explanation:
                'Reserving the final layout geometry keeps the page calm and predictable during async fetches.',
            },
          }),
          makeLesson({
            id: 'mi-l9',
            title: 'Actionable Empty States & Onboarding',
            durationMinutes: 15,
            type: 'article',
            videoId: VIDEOS.radixUi.id,
            videoTitle: VIDEOS.radixUi.title,
            summary:
              'Turn zero-enrollment dashboards into clear launchpads linking directly to the catalog.',
            codeSnippet: `<EmptyState actionLabel="Explore Courses" to="/courses" />`,
            takeaways: [
              'Explain why the view is empty and provide a single primary next step.',
              'Never leave a blank panel without context.',
              'Guide students straight to the next relevant action.',
            ],
            checkpoint: {
              question: 'What must every empty state include?',
              options: [
                'Clear context explaining what belongs there plus a primary action to resolve it',
                'A raw JSON dump of the empty array',
                'A disabled button',
              ],
              correctIndex: 0,
              explanation:
                'Empty states double as onboarding prompts that direct users toward their next meaningful action.',
            },
          }),
          makeLesson({
            id: 'mi-l10',
            title: 'Touch Targets & Focus Rings Across Browsers',
            durationMinutes: 16,
            type: 'exercise',
            videoId: VIDEOS.cssMotion.id,
            videoTitle: VIDEOS.cssMotion.title,
            summary:
              'Standardize visible keyboard focus outlines and 44px minimum tap areas on mobile.',
            codeSnippet: `.btn-primary { min-height: 44px; }
*:focus-visible { outline: 2px solid #6366F1; outline-offset: 2px; }`,
            takeaways: [
              'Style :focus-visible rather than removing focus outlines.',
              'Theme text selection, scrollbars, and carets from the dark palette.',
              'Test keyboard tab order across header, filters, and lesson controls.',
            ],
            checkpoint: {
              question: 'Why use :focus-visible instead of :focus for keyboard focus rings?',
              options: [
                'It shows high-contrast focus outlines for keyboard users without cluttering mouse click states',
                'It removes accessibility support',
                'It only works in Safari',
              ],
              correctIndex: 0,
              explanation:
                ':focus-visible preserves crisp keyboard navigation cues while keeping pointer interactions clean.',
            },
          }),
        ],
      },
    ],
  },
  {
    title: 'Scalable Cloud Deployments & CI/CD Pipelines',
    slug: 'scalable-cloud-deployments-cicd-pipelines',
    tagline:
      'Ship decoupled static frontends and Node services with automated checks, secret hygiene, and zero-downtime rollouts.',
    category: 'Cloud & DevOps',
    level: 'Intermediate',
    instructor: {
      name: 'David Okonkwo',
      title: 'Principal DevOps Engineer',
      avatarUrl: '',
    },
    rating: 4.8,
    enrolledCount: 840,
    modules: [
      {
        id: 'cd-mod-1',
        title: 'Module 1: Build Pipelines & Artifact Hygiene',
        lessons: [
          makeLesson({
            id: 'cd-l1',
            title: 'Environment Parity & Secret Isolation',
            durationMinutes: 18,
            type: 'video',
            videoId: VIDEOS.githubActions.id,
            videoTitle: VIDEOS.githubActions.title,
            summary:
              'Keep .env files strictly out of version control while shipping clear .env.example contracts.',
            codeSnippet: `# .gitignore
.env
.env.*
!.env.example`,
            takeaways: [
              'Fail fast on startup if critical production secrets like JWT_SECRET are missing.',
              'Separate build-time VITE_* variables from runtime server secrets.',
              'Rotate credentials immediately if ever committed to git history.',
            ],
            checkpoint: {
              question: 'Why must JWT_SECRET never use a VITE_ prefix?',
              options: [
                'Vite inlines all VITE_* variables into public client-side JS bundles',
                'Express cannot read variables starting with VITE_',
                'MongoDB rejects tokens signed with VITE_ secrets',
              ],
              correctIndex: 0,
              explanation:
                'Anything prefixed with VITE_ is bundled into browser JavaScript and visible to every visitor.',
            },
          }),
          makeLesson({
            id: 'cd-l2',
            title: 'Automated Type-Checking & Build Gates',
            durationMinutes: 20,
            type: 'video',
            videoId: VIDEOS.githubActions.id,
            videoTitle: VIDEOS.githubActions.title,
            summary:
              'Wire TypeScript compilation and Vite production bundling into a repeatable CI pipeline.',
            codeSnippet: `npm run build --prefix server && npm run build --prefix client`,
            takeaways: [
              'Run tsc --noEmit or full build checks on every pull request.',
              'Pin Node engine versions to avoid environment drift.',
              'Verify zero unused exports or broken imports before deploy.',
            ],
            checkpoint: {
              question: 'Why run tsc -b before vite build in the client build script?',
              options: [
                'Vite transpiles TS without full type-checking; tsc -b catches type errors before shipping',
                'Vite cannot minify CSS without tsc',
                'tsc -b automatically seeds MongoDB',
              ],
              correctIndex: 0,
              explanation:
                'esbuild/Vite strips types quickly without checking them; running tsc enforces type soundness.',
            },
          }),
          makeLesson({
            id: 'cd-l3',
            title: 'Decoupled Static Site + Web Service Routing',
            durationMinutes: 22,
            type: 'exercise',
            videoId: VIDEOS.dockerCourse.id,
            videoTitle: VIDEOS.dockerCourse.title,
            summary:
              'Deploy React static bundles independently from Express APIs with proper SPA rewrite rules.',
            codeSnippet: `/*    /index.html   200`,
            takeaways: [
              'Static hosts must rewrite unknown client routes to index.html.',
              'Configure CORS on the API to allow the deployed static origin.',
              'Use relative /api paths in dev via Vite proxy and VITE_API_URL in production.',
            ],
            checkpoint: {
              question: 'How does Vite proxy /api during local development?',
              options: [
                'It forwards /api requests from localhost:5173 to localhost:5000 without CORS errors',
                'It stores API responses in IndexedDB',
                'It compiles Express routes into React hooks',
              ],
              correctIndex: 0,
              explanation:
                'Vite dev server proxy keeps frontend and backend same-origin in local dev.',
            },
          }),
          makeLesson({
            id: 'cd-l4',
            title: 'MongoDB Atlas Network & Pool Configuration',
            durationMinutes: 19,
            type: 'video',
            videoId: VIDEOS.dockerCourse.id,
            videoTitle: VIDEOS.dockerCourse.title,
            summary:
              'Tune Mongoose connection pools, timeouts, and Atlas IP/TLS settings for container hosts.',
            codeSnippet: `await mongoose.connect(env.mongodbUri, { serverSelectionTimeoutMS: 5000 });`,
            takeaways: [
              'Keep connection pool sizes proportional to service concurrency.',
              'Create explicit indexes during schema definition rather than ad hoc.',
              'Use separate Atlas databases for staging and production.',
            ],
            checkpoint: {
              question: 'Why use distinct Atlas databases for staging and production?',
              options: [
                'So seed scripts and integration tests never corrupt real student records',
                'Because MongoDB limits one collection per cluster',
                'To bypass authentication in production',
              ],
              correctIndex: 0,
              explanation:
                'Environment isolation protects production user state from destructive testing or schema experiments.',
            },
          }),
        ],
      },
      {
        id: 'cd-mod-2',
        title: 'Module 2: Observability & Rollback Safety',
        lessons: [
          makeLesson({
            id: 'cd-l5',
            title: 'Health Checks & Graceful Shutdown',
            durationMinutes: 17,
            type: 'video',
            videoId: VIDEOS.dockerCourse.id,
            videoTitle: VIDEOS.dockerCourse.title,
            summary:
              'Drain active HTTP connections and close MongoDB sockets cleanly on SIGTERM.',
            codeSnippet: `process.on('SIGTERM', async () => {
  server.close();
  await mongoose.disconnect();
});`,
            takeaways: [
              'Expose lightweight /api/health endpoints that do not leak secrets.',
              'Handle SIGTERM so rolling deploys never drop in-flight requests.',
              'Log structured startup errors with non-zero exit codes.',
            ],
            checkpoint: {
              question: 'What should /api/health avoid returning in production?',
              options: [
                'Environment secrets, database connection URIs, or internal stack traces',
                'HTTP 200 status and service name',
                'Current ISO timestamp',
              ],
              correctIndex: 0,
              explanation:
                'Health endpoints are typically unauthenticated and must expose only readiness status.',
            },
          }),
          makeLesson({
            id: 'cd-l6',
            title: 'Structured Logging Without PII Leaks',
            durationMinutes: 16,
            type: 'article',
            videoId: VIDEOS.githubActions.id,
            videoTitle: VIDEOS.githubActions.title,
            summary:
              'Emit actionable request diagnostics while redacting Authorization headers, tokens, and passwords.',
            codeSnippet: `console.info('[auth] login succeeded', { userId: user.id });`,
            takeaways: [
              'Never log req.body on authentication endpoints.',
              'Include correlation IDs across frontend error reports and API logs.',
              'Alert on spikes in 5xx responses rather than noisy 401s.',
            ],
            checkpoint: {
              question: 'Why never log raw request bodies on /api/auth/login?',
              options: [
                'It would persist plaintext user passwords into log aggregators',
                'JSON.stringify throws on email strings',
                'It slows down bcrypt hashing',
              ],
              correctIndex: 0,
              explanation:
                'Credential payloads must never reach plaintext application logs.',
            },
          }),
          makeLesson({
            id: 'cd-l7',
            title: 'Zero-Downtime Schema Evolution',
            durationMinutes: 21,
            type: 'exercise',
            videoId: VIDEOS.btreeProd.id,
            videoTitle: VIDEOS.btreeProd.title,
            summary:
              'Apply expand-and-contract migrations so rolling code versions read and write safely.',
            codeSnippet: `// Expand: add optional lessonNotes array with default [] before relying on it`,
            takeaways: [
              'Avoid destructive field renames in a single deploy.',
              'Keep seed scripts idempotent across schema updates.',
              'Provide sensible fallbacks when reading older records.',
            ],
            checkpoint: {
              question: 'How does the expand-and-contract pattern prevent rollout errors?',
              options: [
                'New fields are added with safe defaults first so old and new code versions stay compatible',
                'It locks the database for 10 minutes during deploy',
                'It deletes all documents on startup',
              ],
              correctIndex: 0,
              explanation:
                'Additive, backward-compatible changes allow rolling container replacements without downtime.',
            },
          }),
          makeLesson({
            id: 'cd-l8',
            title: 'Pre-Flight Smoke Tests & Canary Checks',
            durationMinutes: 18,
            type: 'article',
            videoId: VIDEOS.githubActions.id,
            videoTitle: VIDEOS.githubActions.title,
            summary:
              'Automate post-deploy verification across auth, catalog search, and progress persistence.',
            codeSnippet: `curl -sf https://api.example.com/api/health`,
            takeaways: [
              'Verify database connectivity and seed data right after deploy.',
              'Test authenticated write flows in addition to public GET routes.',
              'Keep rollback instructions documented and one click away.',
            ],
            checkpoint: {
              question: 'Why test authenticated mutations during post-deploy smoke checks?',
              options: [
                'Read-only health checks can pass even when JWT signing or database writes are misconfigured',
                'GET routes cannot return JSON',
                'Browsers require POST requests on page load',
              ],
              correctIndex: 0,
              explanation:
                'Testing login and progress persistence catches missing secrets or write-permission issues immediately.',
            },
          }),
        ],
      },
    ],
  },
  {
    title: 'Deep Dive: Concurrency & Database Indexing',
    slug: 'deep-dive-concurrency-database-indexing',
    tagline:
      'Understand B-Tree internals, compound index selectivity, atomic updates, and race-condition-free state machines.',
    category: 'Algorithms & DSA',
    level: 'Advanced',
    instructor: {
      name: 'Priya Nair',
      title: 'Database Internals Lead',
      avatarUrl: '',
    },
    rating: 4.9,
    enrolledCount: 1120,
    modules: [
      {
        id: 'db-mod-1',
        title: 'Module 1: Indexing Mechanics & Query Plans',
        lessons: [
          makeLesson({
            id: 'db-l1',
            title: 'B-Tree Traversal & Index Selectivity',
            durationMinutes: 22,
            type: 'video',
            videoId: VIDEOS.btreeProd.id,
            videoTitle: VIDEOS.btreeProd.title,
            summary:
              'Analyze how sorted B-Tree pages turn O(N) collection scans into O(log N) lookups.',
            codeSnippet: `db.courses.find({ category: 'Distributed Systems', level: 'Advanced' }).explain('executionStats')`,
            takeaways: [
              'High-cardinality fields yield the strongest index selectivity.',
              'Watch totalDocsExamined vs nReturned in explain plans.',
              'Every extra write index adds overhead on inserts and updates.',
            ],
            checkpoint: {
              question: 'What ratio indicates an index is serving a query efficiently in explain("executionStats")?',
              options: [
                'totalDocsExamined is close to nReturned (ideally 1:1)',
                'totalDocsExamined equals the entire collection size',
                'executionTimeMillis is ignored',
              ],
              correctIndex: 0,
              explanation:
                'When totalDocsExamined matches nReturned, the engine avoided scanning irrelevant documents.',
            },
          }),
          makeLesson({
            id: 'db-l2',
            title: 'The ESR Rule for Compound Indexes',
            durationMinutes: 24,
            type: 'video',
            videoId: VIDEOS.bplusWhy.id,
            videoTitle: VIDEOS.bplusWhy.title,
            summary:
              'Order Equality, Sort, and Range fields in compound indexes to eliminate in-memory sorts.',
            codeSnippet: `enrollmentSchema.index({ userId: 1, updatedAt: -1 });`,
            takeaways: [
              'Place equality predicates first, sort keys second, and range filters last.',
              'Compound indexes also satisfy prefix queries on leading keys.',
              'Unique compound indexes enforce relational invariants atomically.',
            ],
            checkpoint: {
              question: 'In the ESR rule for compound indexes, what order should keys follow?',
              options: [
                'Equality, Sort, Range',
                'Range, Sort, Equality',
                'Sort, Range, Equality',
              ],
              correctIndex: 0,
              explanation:
                'Equality narrows first, Sort comes pre-ordered within the equality bucket, and Range scans sequentially.',
            },
          }),
          makeLesson({
            id: 'db-l3',
            title: 'Covered Queries & Projection Discipline',
            durationMinutes: 18,
            type: 'video',
            videoId: VIDEOS.uselessIndexes.id,
            videoTitle: VIDEOS.uselessIndexes.title,
            summary:
              'Serve hot lookups directly from index pages without touching heap documents.',
            codeSnippet: `await User.findOne({ email }).select('email role streakDays').lean();`,
            takeaways: [
              'Exclude large markdown bodies when listing course catalog cards.',
              'Keep index key sizes compact to maximize RAM residency.',
              'Measure index size relative to working set memory.',
            ],
            checkpoint: {
              question: 'When is a database index considered "useless" or harmful?',
              options: [
                'On low-selectivity boolean fields in write-heavy collections where a scan is cheaper',
                'On unique email columns',
                'On foreign-key lookup IDs',
              ],
              correctIndex: 0,
              explanation:
                'Indexes on low-cardinality fields add write amplification without narrowing candidate rows meaningfully.',
            },
          }),
        ],
      },
      {
        id: 'db-mod-2',
        title: 'Module 2: Concurrency & Atomic Operations',
        lessons: [
          makeLesson({
            id: 'db-l4',
            title: 'Lost Updates vs Atomic $inc / $addToSet',
            durationMinutes: 21,
            type: 'video',
            videoId: VIDEOS.btreeProd.id,
            videoTitle: VIDEOS.btreeProd.title,
            summary:
              'Eliminate read-modify-write races on counters using MongoDB atomic update operators.',
            codeSnippet: `await Course.updateOne({ _id: courseId }, { $inc: { enrolledCount: 1 } });`,
            takeaways: [
              'Never read a counter, increment in JS, and write back under concurrency.',
              'Use $addToSet and $pull for idempotent set memberships.',
              'Reserve multi-document transactions for cross-collection invariants.',
            ],
            checkpoint: {
              question: 'Why use $inc instead of reading enrolledCount in Node and saving count + 1?',
              options: [
                '$inc executes atomically inside MongoDB so concurrent enrollments never overwrite each other',
                'Node.js cannot add integers reliably',
                '$inc automatically creates a backup file',
              ],
              correctIndex: 0,
              explanation:
                'Read-modify-write in app code suffers lost updates under concurrent requests; $inc serializes the increment atomically.',
            },
          }),
          makeLesson({
            id: 'db-l5',
            title: 'Optimistic Concurrency Control with Versions',
            durationMinutes: 23,
            type: 'video',
            videoId: VIDEOS.bplusWhy.id,
            videoTitle: VIDEOS.bplusWhy.title,
            summary:
              'Detect concurrent writes safely using version keys or conditional update filters.',
            codeSnippet: `await Enrollment.findOneAndUpdate({ _id, __v: version }, { $set: patch, $inc: { __v: 1 } });`,
            takeaways: [
              'Optimistic locking scales well when contention is low.',
              'Retry idempotent operations with bounded exponential backoff.',
              'Return 409 Conflict when user-facing edits collide.',
            ],
            checkpoint: {
              question: 'When does optimistic concurrency control outperform pessimistic locks?',
              options: [
                'When read contention is high and conflicting writes to the exact same record are rare',
                'When every request updates the same single row',
                'When transactions never commit',
              ],
              correctIndex: 0,
              explanation:
                'Optimistic control avoids holding locks across network round-trips when collisions are infrequent.',
            },
          }),
          makeLesson({
            id: 'db-l6',
            title: 'Idempotency Keys in Distributed Writes',
            durationMinutes: 20,
            type: 'exercise',
            videoId: VIDEOS.uselessIndexes.id,
            videoTitle: VIDEOS.uselessIndexes.title,
            summary:
              'Guarantee at-most-once side effects when mobile clients retry timed-out requests.',
            codeSnippet: `// Unique constraint + upsert prevents duplicate enrollments on retries`,
            takeaways: [
              'Network retries are normal; duplicate state changes are bugs.',
              'Anchor idempotency on natural unique keys like (userId, courseId).',
              'Return the existing resource representation cleanly on replay.',
            ],
            checkpoint: {
              question: 'What makes (userId, courseId) an ideal natural idempotency key for enrollment?',
              options: [
                'A student can only hold one enrollment per course, enforced uniquely by the database index',
                'It changes on every HTTP request',
                'It avoids storing ObjectIds',
              ],
              correctIndex: 0,
              explanation:
                'Natural domain uniqueness turns duplicate network retries into harmless no-ops.',
            },
          }),
        ],
      },
      {
        id: 'db-mod-3',
        title: 'Module 3: Time-Series & Activity Aggregations',
        lessons: [
          makeLesson({
            id: 'db-l7',
            title: 'Designing 30-Day Activity Logs for Heatmaps',
            durationMinutes: 19,
            type: 'article',
            videoId: VIDEOS.bplusWhy.id,
            videoTitle: VIDEOS.bplusWhy.title,
            summary:
              'Model bounded daily activity arrays directly on user profiles for single-read dashboard loads.',
            codeSnippet: `activityLog: [{ date: '2026-12-06', count: 2 }]`,
            takeaways: [
              'Store canonical UTC YYYY-MM-DD keys to avoid timezone drift.',
              'Prune entries older than 90 days to keep document size bounded.',
              'Recompute streakDays deterministically from activityLog.',
            ],
            checkpoint: {
              question: 'Why prune activityLog entries older than 90 days when storing them on User?',
              options: [
                'To keep the User document bounded well below MongoDB’s 16MB document limit',
                'Because JavaScript arrays only hold 90 items',
                'To reset user streaks every quarter',
              ],
              correctIndex: 0,
              explanation:
                'Unbounded embedded arrays hurt document growth and write amplification over years of usage.',
            },
          }),
          makeLesson({
            id: 'db-l8',
            title: 'Streak Calculation Edge Cases',
            durationMinutes: 18,
            type: 'exercise',
            videoId: VIDEOS.btreeProd.id,
            videoTitle: VIDEOS.btreeProd.title,
            summary:
              'Handle today-not-yet-active vs yesterday-active transitions without resetting ongoing streaks.',
            codeSnippet: `if (activeDates.has(todayKey) || activeDates.has(yesterdayKey)) { /* count backwards */ }`,
            takeaways: [
              'Preserve yesterday’s active streak until midnight UTC passes.',
              'Decrement today’s count cleanly if a student un-marks their only lesson today.',
              'Write pure unit-testable helper functions for date math.',
            ],
            checkpoint: {
              question: 'Why check both todayKey and yesterdayKey when starting a streak count?',
              options: [
                'So a student’s ongoing streak from yesterday stays visible before they finish today’s first lesson',
                'To double-count yesterday’s lessons',
                'To ignore UTC dates',
              ],
              correctIndex: 0,
              explanation:
                'If a user studied yesterday, their streak is still alive today until the day ends without activity.',
            },
          }),
          makeLesson({
            id: 'db-l9',
            title: 'Pagination & Cursor-Based Feeds',
            durationMinutes: 20,
            type: 'article',
            videoId: VIDEOS.uselessIndexes.id,
            videoTitle: VIDEOS.uselessIndexes.title,
            summary:
              'Replace slow skip/limit offsets with stable keyset pagination on large datasets.',
            codeSnippet: `Course.find({ _id: { $gt: cursor } }).limit(20);`,
            takeaways: [
              'Skip/limit degrades linearly as offset grows.',
              'Include a deterministic tie-breaker like _id in every sort.',
              'Index the cursor field alongside active filter predicates.',
            ],
            checkpoint: {
              question: 'Why does cursor-based pagination outperform deep skip(10000).limit(20)?',
              options: [
                'An indexed range predicate jumps straight to the cursor instead of scanning and discarding 10,000 rows',
                'skip() is deprecated in JavaScript',
                'Cursors skip JSON parsing',
              ],
              correctIndex: 0,
              explanation:
                'Keyset pagination maintains O(log N) seek time regardless of page depth.',
            },
          }),
        ],
      },
    ],
  },
  {
    title: 'Design Systems & Component Architecture',
    slug: 'design-systems-component-architecture',
    tagline:
      'Architect composable React primitives, semantic design tokens, and accessible interactive patterns that scale.',
    category: 'UI/UX Architecture',
    level: 'Foundational',
    instructor: {
      name: 'Hannah Lindqvist',
      title: 'Design Systems Lead',
      avatarUrl: '',
    },
    rating: 4.9,
    enrolledCount: 1290,
    modules: [
      {
        id: 'ds-mod-1',
        title: 'Module 1: Token Architecture & Primitives',
        lessons: [
          makeLesson({
            id: 'ds-l1',
            title: 'Semantic Tokens Over Raw Hex Values',
            durationMinutes: 16,
            type: 'video',
            videoId: VIDEOS.storybookReact.id,
            videoTitle: VIDEOS.storybookReact.title,
            summary:
              'Map canvas, panel, card, border, and semantic state colors to CSS custom properties.',
            codeSnippet: `:root {
  --bg-canvas: #0D0D11;
  --bg-panel: #13141B;
  --bg-card: #1A1B23;
  --border-subtle: rgba(255, 255, 255, 0.08);
}`,
            takeaways: [
              'Tokens create a single source of truth across Tailwind and custom CSS.',
              'Semantic names describe role rather than raw appearance.',
              'Audit contrast ratios for muted text against elevated card surfaces.',
            ],
            checkpoint: {
              question: 'Why organize colors as semantic surface tokens rather than raw hex literals everywhere?',
              options: [
                'Changes to surface contrast or theme tokens propagate consistently across every component',
                'CSS variables bypass browser rendering',
                'Hex colors do not work in Tailwind v4',
              ],
              correctIndex: 0,
              explanation:
                'Semantic tokens decouple visual intent from literal hex values so surfaces stay consistent.',
            },
          }),
          makeLesson({
            id: 'ds-l2',
            title: 'Composable Button & Badge Variants',
            durationMinutes: 18,
            type: 'video',
            videoId: VIDEOS.storybookTs.id,
            videoTitle: VIDEOS.storybookTs.title,
            summary:
              'Standardize height, focus rings, disabled states, and loading indicators across one Button primitive.',
            codeSnippet: `type Variant = 'primary' | 'secondary' | 'ghost' | 'success';`,
            takeaways: [
              'Every interactive control needs default, hover, focus, disabled, and loading states.',
              'Preserve consistent padding and icon sizing across routes.',
              'Support min-h-[44px] ergonomics on touch viewports.',
            ],
            checkpoint: {
              question: 'Why enforce a consistent minimum height (44px) on primary mobile controls?',
              options: [
                'It meets ergonomic touch-target sizing guidelines and prevents mis-taps on 375px screens',
                'It forces desktop layouts to wrap',
                'It disables hover styles',
              ],
              correctIndex: 0,
              explanation:
                '44px touch targets dramatically improve mobile accuracy and accessibility.',
            },
          }),
          makeLesson({
            id: 'ds-l3',
            title: 'Accessible Accordions & Syllabus Trees',
            durationMinutes: 20,
            type: 'exercise',
            videoId: VIDEOS.radixUi.id,
            videoTitle: VIDEOS.radixUi.title,
            summary:
              'Build keyboard-navigable module accordions with clear aria-expanded state and completion badges.',
            codeSnippet: `<button aria-expanded={isOpen} aria-controls={panelId}>...</button>`,
            takeaways: [
              'Use native <button> elements for interactive disclosure triggers.',
              'Expose completion status via both icon and accessible text.',
              'Keep active lesson highlighted without shifting layout.',
            ],
            checkpoint: {
              question: 'Why use a native <button> instead of a clickable <div> for accordion headers?',
              options: [
                'Native buttons provide built-in keyboard Enter/Space activation and focusability',
                '<div> elements cannot render text',
                '<button> automatically saves state to MongoDB',
              ],
              correctIndex: 0,
              explanation:
                'Native semantic controls guarantee keyboard accessibility and screen-reader announcements.',
            },
          }),
        ],
      },
      {
        id: 'ds-mod-2',
        title: 'Module 2: Compound Components & Responsive Grids',
        lessons: [
          makeLesson({
            id: 'ds-l4',
            title: 'Building Portal-Safe Modals & Drawers',
            durationMinutes: 19,
            type: 'video',
            videoId: VIDEOS.radixUi.id,
            videoTitle: VIDEOS.radixUi.title,
            summary:
              'Prevent overflow clipping on overlays and command palettes using fixed positioning and clean backdrops.',
            codeSnippet: `<div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/70">...</div>`,
            takeaways: [
              'Never render dropdowns or palettes inside overflow-hidden containers without fixed/portal positioning.',
              'Handle Escape key and backdrop dismissal consistently.',
              'Keep modal scroll isolated from background document scroll.',
            ],
            checkpoint: {
              question: 'What attribute marks a command palette overlay for assistive technology?',
              options: [
                'role="dialog" and aria-modal="true"',
                'aria-hidden="true"',
                'contentEditable="true"',
              ],
              correctIndex: 0,
              explanation:
                'role="dialog" with aria-modal="true" informs screen readers that interaction is scoped to the modal.',
            },
          }),
          makeLesson({
            id: 'ds-l5',
            title: 'Markdown & Video Players Without Layout Breakage',
            durationMinutes: 21,
            type: 'video',
            videoId: VIDEOS.storybookReact.id,
            videoTitle: VIDEOS.storybookReact.title,
            summary:
              'Style embedded aspect-video players, headings, and fenced code blocks so long tokens wrap gracefully at 375px.',
            codeSnippet: `pre { overflow-x: auto; max-width: 100%; }`,
            takeaways: [
              'Constrain code blocks with overflow-x-auto so they never push page scrollWidth.',
              'Use aspect-video containers for responsive embedded lesson players.',
              'Maintain 65–75ch line length for effortless technical reading.',
            ],
            checkpoint: {
              question: 'How does aspect-video keep embedded YouTube iframes responsive across viewports?',
              options: [
                'It locks a 16:9 ratio proportional to container width without fixed pixel widths that overflow mobile',
                'It converts video to audio only on mobile',
                'It disables fullscreen playback',
              ],
              correctIndex: 0,
              explanation:
                'aspect-video scales fluidly from 375px phones to 1600px desktops with zero horizontal overflow.',
            },
          }),
          makeLesson({
            id: 'ds-l6',
            title: 'Filter Toolbars & Responsive Pill Bars',
            durationMinutes: 15,
            type: 'exercise',
            videoId: VIDEOS.storybookTs.id,
            videoTitle: VIDEOS.storybookTs.title,
            summary:
              'Adapt multi-pill category filters cleanly across compact mobile and wide desktop headers.',
            codeSnippet: `<div className="flex flex-wrap gap-2">...</div>`,
            takeaways: [
              'Wrap filter pills cleanly rather than letting tags clip at viewport edges.',
              'Show active filter counts and an instant reset action.',
              'Keep search inputs paired with clear-query buttons.',
            ],
            checkpoint: {
              question: 'Why use flex-wrap on category filter pill groups?',
              options: [
                'So pills wrap onto clean secondary rows at 375px–768px instead of clipping or overflowing',
                'So pills stack off-screen to the right',
                'To disable click events',
              ],
              correctIndex: 0,
              explanation:
                'Wrapping keeps every category button reachable at narrow breakpoints without horizontal scrolling.',
            },
          }),
          makeLesson({
            id: 'ds-l7',
            title: 'Cross-Viewport QA & Design Governance',
            durationMinutes: 18,
            type: 'article',
            videoId: VIDEOS.storybookReact.id,
            videoTitle: VIDEOS.storybookReact.title,
            summary:
              'Verify visual consistency, zero console warnings, and breakpoint ergonomics before shipping.',
            codeSnippet: `// Check 375px, 768px, 1280px, and 1440px viewports`,
            takeaways: [
              'Inspect real rendered output rather than assuming CSS behaves identically everywhere.',
              'Verify keyboard navigation and contrast across every state.',
              'Document settled tokens and patterns in DESIGN.md.',
            ],
            checkpoint: {
              question: 'What should always be verified after modifying frontend layout or API integrations?',
              options: [
                'Zero console/network errors, database persistence across reloads, and 0px horizontal overflow at 1440px & 375px',
                'Only that npm run build exits 0',
                'Only desktop Chrome at 1920px',
              ],
              correctIndex: 0,
              explanation:
                'Compiling alone does not catch runtime API failures, persistence bugs, or mobile overflow.',
            },
          }),
        ],
      },
    ],
  },
];
