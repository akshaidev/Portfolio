export type ProjectCategory = 'all' | 'full-stack' | 'apps' | 'infrastructure';

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  summary: string;
  description: string;
  dateLabel: string;
  sortKey: number;
  category: Exclude<ProjectCategory, 'all'>[];
  categoryLabel: string;
  liveUrl?: string;
  liveLabel?: string;
  repoUrl?: string;
  repoLabel?: string;
  primaryAction?: 'live' | 'repo';
  highlights: string[];
  stack: string[];
  sigil: 'voidd' | 'pihu' | 'licensing' | 'jujutsu' | 'luna';
}

export interface SkillGroup {
  id: string;
  numeral: string;
  label: string;
  note?: string;
  items: string[];
}

export const PROFILE = {
  name: 'Nihar Akshai Bandi',
  shortMark: 'NAB',
  role: 'Undergraduate Student',
  institution: 'Newton School of Technology, Bengaluru',
  location: 'Bengaluru, India',
  email: 'akshai.dev@outlook.com',
  githubUrl: 'https://github.com/akshaidev',
  githubHandle: 'github.com/akshaidev',
  heroBio:
    'I am an undergraduate Computer Science student at Newton School of Technology, Bengaluru. I build full-stack web and desktop apps, backend APIs, and self-hosted Linux infrastructure, focusing on practical software that runs fast, stays reliable, and sees real use.',
  extendedAbout: [
    'Over the last several years, I have moved beyond writing application code to understanding how systems behave under the hood. That spans building backend services with Node.js, FastAPI, and Redis, then containerising and deploying them across Docker, Linux servers, and cloud platforms.',
    'I have shipped Chrome extensions, cross-platform apps, high-traffic APIs, and e-commerce payment integrations. Right now I am focused on sharpening my fundamentals in systems design, databases, and backend architecture.',
  ],
  ledger: [
    { label: 'Institution', value: 'Newton School of Technology, Bengaluru' },
    { label: 'Discipline', value: 'Computer Science (Undergraduate)' },
    { label: 'Focus', value: 'Full-stack apps, backend APIs & Linux infrastructure' },
    { label: 'Base', value: 'Bengaluru, India' },
  ],
} as const;

export const PROJECTS: ProjectItem[] = [
  {
    id: 'pihu-fund-raiser',
    index: '01',
    title: 'Pihu Fund Raiser',
    subtitle: 'UPI donation & verification web app',
    summary:
      'Single-page React and Firebase fundraiser with UPI or QR payments, screenshot uploads, a live leaderboard, and admin verification.',
    description:
      'A single-page React and Firebase UPI fundraiser application designed for transparent, direct giving. Donors contribute through UPI or QR code, upload payment screenshots directly in the flow, appear on a live leaderboard, and get verified through an admin review workflow.',
    dateLabel: 'November 2026',
    sortKey: 202611,
    category: ['full-stack'],
    categoryLabel: 'Full-Stack Web',
    liveUrl: 'https://pihu-fund-raiser.vercel.app',
    liveLabel: 'pihu-fund-raiser.vercel.app',
    repoUrl: 'https://github.com/akshaidev/pihu-fund-raiser',
    repoLabel: 'github.com/akshaidev/pihu-fund-raiser',
    primaryAction: 'repo',
    highlights: [
      'Direct UPI and QR code payment flow without third-party checkout friction',
      'Payment screenshot submission paired with an admin verification queue',
      'Live donor leaderboard synced through Firebase',
    ],
    stack: ['React', 'Firebase', 'UPI'],
    sigil: 'pihu',
  },
  {
    id: 'voidd',
    index: '02',
    title: "Void'd",
    subtitle: 'Cross-platform student portal PWA',
    summary:
      'Android and iOS PWA replacing the Newton web portal with attendance simulation, synced batch timetables, Redis XP leaderboards, and coursework.',
    description:
      'A cross-platform student portal built as an Android and iOS Progressive Web App replacing the Newton web portal. Combines live attendance simulation, Google Sheets-synced batch timetables, Redis-backed XP leaderboards, and in-app views for lectures, assignments, and quizzes.',
    dateLabel: 'September 2026',
    sortKey: 202609,
    category: ['full-stack', 'apps', 'infrastructure'],
    categoryLabel: 'PWA · Full-Stack',
    liveUrl: 'https://radar.getvoidd.site',
    liveLabel: 'radar.getvoidd.site',
    primaryAction: 'live',
    highlights: [
      'Live attendance simulation for planning classes ahead',
      'Batch timetables automatically synced from Google Sheets',
      'Redis-backed XP leaderboards alongside lectures, assignments, and quizzes',
    ],
    stack: ['PWA', 'Android & iOS', 'Redis', 'Google Sheets'],
    sigil: 'voidd',
  },
  {
    id: 'campaign-licensing-server',
    index: '03',
    title: 'Campaign Licensing Server',
    subtitle: 'HWID software licensing & admin dashboard',
    summary:
      'Lightweight Supabase-backed licensing server and React admin dashboard for issuing, managing, and verifying hardware-locked licenses.',
    description:
      'A lightweight Supabase-backed licensing server paired with a React admin dashboard for issuing, managing, and verifying hardware-locked (HWID) software licenses. Built to keep license administration direct, auditable, and simple to operate.',
    dateLabel: 'August 2026',
    sortKey: 202608,
    category: ['full-stack', 'infrastructure'],
    categoryLabel: 'Backend · Infra',
    repoUrl: 'https://github.com/akshaidev/campaign-licensing-server',
    repoLabel: 'github.com/akshaidev/campaign-licensing-server',
    primaryAction: 'repo',
    highlights: [
      'Hardware-locked (HWID) license issuance and verification API',
      'Supabase-backed persistence for clean, lightweight operations',
      'React admin dashboard for managing active keys and status',
    ],
    stack: ['Supabase', 'React', 'HWID Verification'],
    sigil: 'licensing',
  },
  {
    id: 'jujutsu-focus',
    index: '04',
    title: 'Jujutsu Focus',
    subtitle: 'Mobile productivity & focus timer',
    summary:
      'Jujutsu Kaisen-inspired mobile timer where focus earns Cursed Energy, leisure spends it, and Safe Breaks keep debt balanced.',
    description:
      'A Jujutsu Kaisen-inspired mobile productivity timer built around an energy economy. Deep focus sessions earn Cursed Energy, leisure time spends your reserve, and Safe Breaks let you manage focus debt without breaking momentum.',
    dateLabel: 'January 2026',
    sortKey: 202601,
    category: ['apps'],
    categoryLabel: 'Mobile App',
    repoUrl: 'https://github.com/akshaidev/Jujutsu-Focus',
    repoLabel: 'github.com/akshaidev/Jujutsu-Focus',
    primaryAction: 'repo',
    highlights: [
      'Earn Cursed Energy through timed focus sessions',
      'Spend accumulated energy directly on leisure time',
      'Manage rest and debt sustainably through Safe Breaks',
    ],
    stack: ['Mobile App', 'Productivity Timer'],
    sigil: 'jujutsu',
  },
  {
    id: 'luna',
    index: '05',
    title: 'Luna',
    subtitle: 'Minimal desktop music player',
    summary:
      'Python and Tkinter desktop player that searches YouTube, downloads audio as MP3s, and plays tracks with persistent playlists.',
    description:
      'A minimal Python and Tkinter desktop music player for distraction-free listening. Search YouTube directly inside the app, download audio tracks as MP3 files locally, and organize them into persistent playlists.',
    dateLabel: 'Desktop App',
    sortKey: 0,
    category: ['apps'],
    categoryLabel: 'Desktop App',
    liveUrl: 'https://akshaidev.github.io/lunawave',
    liveLabel: 'akshaidev.github.io/lunawave',
    repoUrl: 'https://github.com/akshaidev/luna',
    repoLabel: 'github.com/akshaidev/luna',
    primaryAction: 'live',
    highlights: [
      'Built-in YouTube search inside a lightweight desktop interface',
      'Local audio download pipeline saved cleanly as MP3s',
      'Persistent playlist management across sessions',
    ],
    stack: ['Python', 'Tkinter', 'MP3 Audio'],
    sigil: 'luna',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'languages',
    numeral: '01',
    label: 'Languages',
    note: 'Familiar with C, C++, Java',
    items: ['Python', 'TypeScript', 'JavaScript', 'HTML/CSS'],
  },
  {
    id: 'frameworks',
    numeral: '02',
    label: 'Frameworks & Runtimes',
    items: [
      'Node.js',
      'Express.js',
      'FastAPI',
      'React',
      'Vite',
      'Tailwind CSS',
      'Electron',
      'Tauri',
    ],
  },
  {
    id: 'databases',
    numeral: '03',
    label: 'Databases & Caching',
    items: ['Redis', 'Supabase', 'MySQL', 'SQLite', 'Firebase DB'],
  },
  {
    id: 'devops',
    numeral: '04',
    label: 'DevOps & Infrastructure',
    items: [
      'Linux',
      'Git',
      'Docker',
      'AWS',
      'Cloudflare',
      'Caddy',
      'Nginx',
      'Tailscale / NetBird',
      'Vercel / Render',
    ],
  },
  {
    id: 'web',
    numeral: '05',
    label: 'Web & Integrations',
    items: [
      'Chrome Extension Development',
      'Payment Gateways (Stripe, Razorpay, Cashfree)',
      'WordPress',
      'Shopify',
      'Firebase Auth',
    ],
  },
];

export const CATEGORY_FILTERS: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'full-stack', label: 'Full-Stack' },
  { id: 'apps', label: 'Apps' },
  { id: 'infrastructure', label: 'Infra' },
];
