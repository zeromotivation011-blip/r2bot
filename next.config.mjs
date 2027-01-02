import withBundleAnalyzer from '@next/bundle-analyzer';

const bundleAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The sitemap is an ISR route, so it runs in a serverless function rather
  // than at build time. lib/build/loader.ts, lib/courses.ts and lib/lens.ts
  // read their content with fs.readdirSync(path.join(process.cwd(), ...)),
  // which Next cannot trace, so those directories were not shipped with the
  // function and every one of those readers returned an empty array at
  // runtime. The live sitemap was silently missing 46 real pages — all ten
  // robot projects, all 26 recorded course lessons and all ten Lens videos —
  // while the build output listed them correctly, which is exactly the kind
  // of drift the July sitemap freeze taught us to check for. Atlas survived
  // only because its entries also come from Supabase.
  outputFileTracingIncludes: {
    // Content read with fs at request time, per route group.
    //
    // lib/atlas.ts, lib/courses.ts, lib/lens.ts, lib/blog.ts, lib/academy.ts
    // and lib/build/loader.ts all read their content with
    // fs.readdirSync(path.join(process.cwd(), 'content', ...)). Next cannot
    // trace a runtime directory read, so whether the files ship with a
    // serverless function is luck: /academy/[track] had content/academy and
    // rendered its six lessons, while /sitemap.xml and /llms.txt silently had
    // nothing. The sitemap was missing 46 real pages (every robot project,
    // every recorded course lesson, every Lens video) and llms.txt listed no
    // courses at all, while the build output listed them correctly — the same
    // build-vs-runtime drift as the July sitemap freeze, and just as invisible.
    //
    // Any new route that reads from content/ at request time needs an entry.
    // 25 Nov 2026: the Daily Life articles are read from lib/daily-life-articles,
    // which no entry covered. The build listed all ten; every hourly regeneration
    // of the live sitemap dropped them (1,119 URLs on 24 Nov, 1,109 on 25 Nov).
    '/sitemap.xml': ['./content/**/*', './lib/daily-life-articles/**/*'],
    '/daily-life/**': ['./lib/daily-life-articles/**/*'],
    '/llms.txt': ['./content/**/*'],
    '/': ['./content/**/*'],
    '/courses/**': ['./content/courses/**/*'],
    '/academy/**': ['./content/academy/**/*'],
    '/lens/**': ['./content/lens/**/*', './content/lens-channels.json'],
    '/blog/**': ['./content/blog/**/*'],
    '/build/**': ['./content/build/**/*'],
    // Atlas pages read their translations too (hreflang + "Also in" links).
    '/atlas/**': ['./content/atlas/**/*', './content/atlas-i18n/**/*'],
    '/es/atlas/**': ['./content/atlas/**/*', './content/atlas-i18n/**/*'],
    '/pt/atlas/**': ['./content/atlas/**/*', './content/atlas-i18n/**/*'],
    '/hi/atlas/**': ['./content/atlas/**/*', './content/atlas-i18n/**/*'],
    '/zh/atlas/**': ['./content/atlas/**/*', './content/atlas-i18n/**/*'],
    '/de/atlas/**': ['./content/atlas/**/*', './content/atlas-i18n/**/*'],
    '/ja/atlas/**': ['./content/atlas/**/*', './content/atlas-i18n/**/*'],
    '/shorts/**': ['./content/atlas/**/*'],
    '/api/**': ['./content/**/*'],  // includes /api/admin/atlas/reindex, which reads every Atlas MDX
    '/admin/**': ['./content/**/*'],
  },
  // Allow images from external sources. Add domains here when wrapping
  // dynamic <img> tags with <Image unoptimized> would still hit the
  // optimizer (which it shouldn't, but keep the allowlist current).
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
      { protocol: 'https', hostname: '*.supabase.co' },
      { protocol: 'https', hostname: 'i.ytimg.com' },
    ],
  },
  // Security headers. Before 9 Nov 2026 the site sent only HSTS: no
  // frame-ancestors (clickjacking of /admin and /dashboard), no nosniff, no
  // Referrer-Policy (full URLs, including one-click unsubscribe tokens, were
  // sent as Referer to YouTube/GA), no Permissions-Policy.
  //
  // The CSP ships in Report-Only first. The ROS 2 Playground and Workspace
  // load Pyodide/wasm from jsDelivr and cdnjs, Monaco spawns blob: workers,
  // and Next hydration plus the gtag snippet need inline script, so an
  // enforced policy written without a week of reports would break pages.
  // Watch the console / a report endpoint, then rename the key to
  // Content-Security-Policy. frame-ancestors IS enforced now (a separate
  // header), because it cannot break anything on our own pages.
  async headers() {
    const supabase = 'https://bxgtocghjypbomszwvfr.supabase.co';
    const cspReportOnly = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob: https://www.googletagmanager.com https://cdnjs.cloudflare.com https://cdn.jsdelivr.net https://pyodide.org https://ros2wasm.dev",
      "style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      `connect-src 'self' ${supabase} ${supabase.replace('https', 'wss')} https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://pyodide.org https://ros2wasm.dev`,
      "frame-src https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com https://ros2wasm.dev",
      "media-src 'self' blob: https:",
      "worker-src 'self' blob:",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; ');
    const common = [
      { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(self), geolocation=(), payment=(), usb=(), serial=(self), bluetooth=(self), interest-cohort=()' },
      { key: 'X-DNS-Prefetch-Control', value: 'on' },
      { key: 'Content-Security-Policy-Report-Only', value: cspReportOnly },
    ];
    return [
      // Simulator embeds are meant to be framed by other sites (that is how
      // they earn links), so they get frame-ancestors * and no X-Frame-Options.
      {
        source: '/visualizer/embed/:path*',
        headers: [...common, { key: 'Content-Security-Policy', value: 'frame-ancestors *' }],
      },
      {
        source: '/((?!visualizer/embed).*)',
        headers: [
          ...common,
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" },
        ],
      },
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }, { key: 'Cache-Control', value: 'private, no-store' }] },
      { source: '/dashboard/:path*', headers: [{ key: 'Cache-Control', value: 'private, no-store' }] },
    ];
  },
  async redirects() {
    // Legacy / descriptive simulator slugs -> the canonical page.
    //
    // These are real 308s. Handling them inside the route with redirect() gave
    // HTTP 200 with a client-side redirect (Next cannot set a redirect status
    // on a statically rendered page), which leaves a duplicate indexable URL
    // for every alias. Doing it here also lets the route set
    // dynamicParams = false, so unknown slugs return a true 404 instead of a
    // soft 404.
    //
    // Kept in sync with SLUG_ALIASES in lib/simulators.ts. Duplicated rather
    // than imported because next.config.mjs cannot import TypeScript.
    const simulatorAliases = Object.entries({
      'line-following-robot': 'line-follower',
      'pid-controller': 'pid',
      'pid-tuner': 'pid',
      'a-star': 'astar',
      'a-star-pathfinding': 'astar',
      'pathfinding': 'astar',
      'grid-navigator': 'astar',
      'grid-pathfinder': 'astar',
      'arm-kinematics': 'ik',
      'inverse-kinematics': 'ik',
      'sensor-fusion': 'fusion',
      'kalman': 'fusion',
      'kalman-filter': 'fusion',
      'motor-control': 'motor',
      'pwm': 'motor',
      'code-playground': 'playground',
      '3d': 'robots',
      'urdf': 'robots',
      'urdf-viewer': 'robots',
      'robot-explorer': 'robots',
      'stl': 'sense-think-act',
      'types-of-robots': 'robot-types',
    }).map(([from, to]) => ({
      source: `/visualizer/${from}`,
      destination: `/visualizer/${to}`,
      permanent: true,
    }));

    // Nine Atlas robot entries were the same robot as a /robots page, so each
    // one competed with itself for its own name. /robots/<slug> wins: specs,
    // stats, comparisons and a deep dive, against ~200 words in the Atlas.
    // Kept in sync with ATLAS_ROBOT_CANONICAL in lib/canonical-map.ts
    // (duplicated because next.config.mjs cannot import TypeScript).
    const atlasRobotCanonical = Object.entries({
      asimo: 'asimo',
      atlas: 'atlas',
      optimus: 'optimus',
      roomba: 'roomba',
      spot: 'spot',
      'curiosity-rover': 'curiosity',
      'da-vinci-surgical-system': 'da-vinci',
      'kiva-warehouse-robots': 'amazon-kiva',
      'perseverance-rover': 'perseverance',
      // 9 Nov 2026: six more robots got full /robots profiles.
      digit: 'digit',
      stretch: 'stretch',
      shakey: 'shakey',
      sojourner: 'sojourner',
      unimate: 'unimate',
      'ingenuity-helicopter': 'ingenuity',
    }).map(([from, to]) => ({
      source: `/atlas/robot/${from}`,
      destination: `/robots/${to}`,
      permanent: true,
    }));

    return [
      ...simulatorAliases,
      ...atlasRobotCanonical,
      // 19 Nov 2026: the Short _lZ0noG8Tg4 repeats the robot-lawn-mower lesson. Its YouTube
      // description links here, so the slug it was written for points at the one lesson
      // that owns the topic (the video is attached there via SCHEDULED_EXTRA_VIDEOS).
      { source: '/shorts/robot-lawn-mower-boundary', destination: '/shorts/robot-lawn-mower', permanent: true },
      // Quick Lessons batch 4 (25 Nov 2026): eleven Shorts repeat a topic that already has a
      // lesson. Their YouTube descriptions print their own slug, so each points at the lesson
      // that owns the topic (the video is attached there via DEC_EXTRA_VIDEOS).
      ...[
        ['imu-drift', 'gyroscope-imu'], ['force-sensor', 'robot-hand-egg'], ['slam-chicken-egg', 'slam'],
        ['slam-mapping', 'slam'], ['robot-vacuum-shape', 'vacuum-corners'], ['pid-tuning-drone', 'gain-and-damping'],
        ['warehouse-navigation', 'qr-navigation'], ['drone-stability', 'drone-stays-level'],
        ['robot-arm-pose-math', 'inverse-kinematics'], ['stair-balance', 'stairs'],
        ['lidar-weather-tradeoff', 'lidar-fog-radar-fusion'],
      ].map(([from, to]) => ({ source: `/shorts/${from}`, destination: `/shorts/${to}`, permanent: true })),
      // The /academy/c/* course system is retired. It was a second Academy
      // whose only complete course duplicated the Spark MDX lessons, and whose
      // other three were "Coming Soon · notify me" waitlists that /start sent
      // beginners to. One Academy now: /academy/<track>/<lesson>.
      { source: '/academy/c/spark-foundations/learn/:lesson', destination: '/academy/spark', permanent: true },
      { source: '/academy/c/wire-arduino-robotics/learn/:lesson', destination: '/academy/wire', permanent: true },
      { source: '/academy/c/forge-ros2/learn/:lesson', destination: '/academy/forge', permanent: true },
      { source: '/academy/c/edge-ai-robotics/learn/:lesson', destination: '/academy/edge', permanent: true },
      { source: '/academy/c/spark-foundations', destination: '/academy/spark', permanent: true },
      { source: '/academy/c/wire-arduino-robotics', destination: '/academy/wire', permanent: true },
      { source: '/academy/c/forge-ros2', destination: '/academy/forge', permanent: true },
      { source: '/academy/c/edge-ai-robotics', destination: '/academy/edge', permanent: true },
      { source: '/academy/c/:slug/learn/:lesson', destination: '/academy', permanent: true },
      { source: '/academy/c/:slug', destination: '/academy', permanent: true },
      // webots.cloud blocks embedding (X-Frame-Options: DENY), so the 3D Simulation page cannot work.
      // The sample pages shown to Ravi on 1 Jan 2027 became real pages.
      { source: '/preview/home', destination: '/', permanent: true },
      { source: '/preview/pid', destination: '/learn/how-a-drone-hovers', permanent: true },
      { source: '/simulate', destination: '/visualizer', permanent: true },
      { source: '/world-map', destination: '/atlas', permanent: true },
      { source: '/world-map/embed', destination: '/atlas', permanent: true },
      // Duplicate Atlas entries (same title) -> keep one indexable page each.
      // GreyOrange is a company, and was filed as a concept. Rewritten from
      // primary sources in Nov 2026: the old entry called it 'India's Flagship
      // Robotics Unicorn' and described a hardware business that has since
      // moved its headquarters to Atlanta and pivoted to orchestration software.
      // Two entries owned "what is a state machine": state-machine (461 words)
      // and finite-state-machine (715, better sourced). One owner per query.
      { source: '/atlas/concept/state-machine', destination: '/atlas/concept/finite-state-machine', permanent: true },
      { source: '/atlas/concept/greyorange', destination: '/atlas/company/greyorange', permanent: true },
      { source: '/atlas/concept/drone-uav', destination: '/atlas/concept/drone', permanent: true },
      { source: '/atlas/concept/field-programmable-gate-array', destination: '/atlas/concept/fpga', permanent: true },
      // Same entry written twice. The fuller version (585 words vs 331, and
      // three inbound links vs one) keeps the URL.
      // On hold since 2 Jan 2027, see lib/atlas-redirects.ts.
      { source: '/atlas/concept/agri-robot-india', destination: '/india', permanent: false },
      { source: '/atlas/concept/automation-economics', destination: '/careers', permanent: false },
      { source: '/atlas/concept/drdo-robots', destination: '/robots/drdo-daksh', permanent: false },
      { source: '/atlas/concept/iit-bombay-robotics', destination: '/india', permanent: false },
      { source: '/atlas/concept/iit-madras-robotics', destination: '/india', permanent: false },
      { source: '/atlas/concept/iit-robotics-research', destination: '/india', permanent: false },
      { source: '/atlas/concept/make-in-india-robotics', destination: '/india', permanent: false },
      { source: '/atlas/concept/niti-aayog-robotics', destination: '/india', permanent: false },
      { source: '/atlas/concept/robot-as-a-service', destination: '/atlas/concept/autonomous-mobile-robot', permanent: false },
      { source: '/atlas/concept/robot-roi', destination: '/careers', permanent: false },
      { source: '/atlas/concept/system-integrator', destination: '/careers', permanent: false },
      { source: '/atlas/concept/systemantics', destination: '/india', permanent: false },
      { source: '/atlas/concept/ce-marking-robots', destination: '/atlas/concept/ce-marking', permanent: true },
      // 22 Nov 2026: two entries owned "what is LQR". lqr-controller is the one
      // Google ranks (~900 impressions, pos 9); it was rewritten from sources and
      // absorbs linear-quadratic-regulator. One owner per query.
      { source: '/atlas/concept/linear-quadratic-regulator', destination: '/atlas/concept/lqr-controller', permanent: true },
      // 25 Nov 2026 indexing audit: ten more pairs of entries answered the same
      // query (same title once spelling, plurals and "for robotics" are set
      // aside). Google crawls ~170 R2BOT pages a week, so a duplicate spends
      // crawl on a page that competes with its twin. The one with more sources,
      // more inbound links or existing Search Console impressions keeps the
      // URL; the other file is deleted and every internal link was repointed.
      // Kept in sync with app/sitemap.ts REDIRECTED_ATLAS.
      { source: '/atlas/concept/behaviour-cloning', destination: '/atlas/concept/behavior-cloning', permanent: true },
      { source: '/atlas/concept/neural-networks-robotics', destination: '/atlas/concept/neural-network', permanent: true },
      { source: '/atlas/concept/reinforcement-learning-robotics', destination: '/atlas/concept/reinforcement-learning', permanent: true },
      { source: '/atlas/concept/embedded-systems', destination: '/atlas/concept/embedded-system', permanent: true },
      { source: '/atlas/concept/risk-assessment', destination: '/atlas/concept/risk-assessment-robotics', permanent: true },
      { source: '/atlas/concept/nav2-stack', destination: '/atlas/concept/nav2', permanent: true },
      { source: '/atlas/concept/warehouse-robot', destination: '/atlas/concept/warehouse-robotics', permanent: true },
      { source: '/atlas/concept/light-curtain', destination: '/atlas/concept/safety-light-curtain', permanent: true },
      { source: '/atlas/concept/tof-sensor', destination: '/atlas/concept/time-of-flight-sensor', permanent: true },
      { source: '/atlas/concept/last-mile-delivery', destination: '/atlas/concept/last-mile-delivery-robot', permanent: true },
      // 27 Nov 2026: depth-camera (363 words, ~28 impressions) answered the same
      // query as depth-sensor (~120 impressions, rewritten from primary sources).
      // depth-sensor owns "depth sensor" and "depth camera". One owner per query.
      { source: '/atlas/concept/depth-camera', destination: '/atlas/concept/depth-sensor', permanent: true },
      // 27 Nov 2026 (task 93): feedback, feedback-loop and closed-loop-control were
      // three entries on one idea. feedback-loop is the one Google ranks (pos ~3.3),
      // so it was rewritten from sources and owns all three queries.
      { source: '/atlas/concept/feedback', destination: '/atlas/concept/feedback-loop', permanent: true },
      { source: '/atlas/concept/closed-loop-control', destination: '/atlas/concept/feedback-loop', permanent: true },
      // 3 Dec 2026 (task 51): ros-topic (544 words) and ros2-topics were two entries
      // on one query. ros2-topics is the one Google shows (~59 impressions, pos ~8.7),
      // so it was rewritten from the ROS 2 docs and owns "ros 2 topic" / "ros topic".
      { source: '/atlas/concept/ros-topic', destination: '/atlas/concept/ros2-topics', permanent: true },
      // 4 Dec 2026 (task 51): pwm (799 words) and pwm-signal were two entries on one
      // query. pwm-signal is the one Google shows (~48 impressions, pos ~5), so it was
      // rewritten from Arduino, Microchip, TI and SparkFun sources and owns "pwm".
      { source: '/atlas/concept/pwm', destination: '/atlas/concept/pwm-signal', permanent: true },
      // The by-line is an editorial identity now, at the owner's request, so
      // the author page moved off a URL that carried a personal name.
      { source: '/author/ravi', destination: '/about/how-this-is-written', permanent: true },
      { source: '/author/:slug', destination: '/about/how-this-is-written', permanent: true },
      // 11 Nov 2026: five blog posts were sub-350-word restatements of an Atlas
      // concept that is two to four times deeper and already owns the
      // "what is X" query (lib/canonical-map.ts, BLOG_TO_ATLAS). The MDX files
      // are deleted; the Atlas entry keeps the URL. Kept in sync with the
      // comment block in lib/canonical-map.ts.
      { source: '/blog/what-is-slam-in-plain-words', destination: '/atlas/concept/slam', permanent: true },
      { source: '/blog/pid-controller-explained-simply', destination: '/atlas/concept/pid-controller', permanent: true },
      { source: '/blog/computer-vision-for-robots-explained', destination: '/atlas/concept/computer-vision', permanent: true },
      { source: '/blog/sim-to-real-gap-explained', destination: '/atlas/concept/sim-to-real', permanent: true },
      { source: '/blog/large-language-models-and-robots', destination: '/atlas/concept/large-language-model-robotics', permanent: true },
      // Consolidation: Pulse is folded into the automated News feed.
      { source: '/pulse', destination: '/news', permanent: true },
      { source: '/pulse/weekly', destination: '/news', permanent: true },
      { source: '/pulse/rss.xml', destination: '/news/rss.xml', permanent: true },
      { source: '/pulse/:slug', destination: '/news', permanent: true },
    ];
  },
};

export default bundleAnalyzer(nextConfig);
