export interface ExperienceItem {
  role: string;
  company: string;
  url?: string;
  date: string;
  type?: string;
  description: string[];
  impact: string[];
  tags: string[];
}

export const workExperiences: ExperienceItem[] = [
  {
    role: "Founding Engineer",
    company: "KaBooom",
    url: "https://kabooom.live/",
    date: "Dec 2026 – Present",
    type: "founding",
    description: [
      "Own the backend and frontend architecture of KaBooom, a live multiplayer quiz platform: NestJS on Fastify with Drizzle and PostgreSQL, Redis-backed Socket.IO game loops, and a React 19 / Vite web app for Studio, host and player.",
      "Built the real-time game loop around correctness guarantees: atomic join and PIN claiming, single game plane, presence tracking, idempotent result persistence, host-token recovery, and engagement/counter guards.",
      "Structured the frontend around player/host phases, Studio screens, shared hooks, store slices, i18n namespaces, theme renderers and shared sound.",
      "Built the quality and deploy tooling: socket contract invariants, property-based scoring and ranking tests, a mutation-testing baseline, sharded integration suites, type-aware lint, size gates, container hardening, backups/alerts runbooks and a room-event audit log.",
    ],
    impact: ["live multiplayer quiz", "NestJS + React architecture", "invitation-only beta"],
    tags: [
      "NestJS",
      "Fastify",
      "PostgreSQL",
      "Redis",
      "Socket.IO",
      "React",
      "TypeScript",
      "Docker",
    ],
  },
  {
    role: "Frontend Developer Intern",
    company: "Lodos.io",
    url: "https://lodos.io/",
    date: "April 2026 – November 2026",
    type: "internship",
    description: [
      "Worked as a frontend engineer on Gathin (an event/community platform) and Huddin (a Discord-style community app), which shared one backend and reached 10,000+ active users within 1 year.",
      "On Gathin: rebuilt profile and community pages around a shared events timeline, redesigned the event gallery and blog, and shipped attendee–organizer direct messaging.",
      "Delivered organizer-panel features: event schedules, sponsor management, speaker drag-and-drop ordering, Excel export for ticket holders, and client-side ticket poster sharing.",
      "On Huddin: built the cross-app DM bridge that renders sibling-app messages as context cards with no chat-renderer changes, and gated channel visibility behind three-way public/shared/private semantics in the Next.js BFF.",
    ],
    impact: ["10,000+ users", "80 merged PRs", "2 products"],
    tags: ["React", "Next.js", "TypeScript", "Real-Time Systems", "Socket.IO"],
  },
  {
    role: "Full Stack Intern",
    company: "Troy Depo",
    url: "https://troydepo.com/",
    date: "Jul 2026 – Sep 2026",
    type: "internship",
    description: [
      "Built three full-stack products end to end: a self-storage booking platform (Next.js, Prisma), an internal ops dashboard (NestJS, Astro), and a moving-logistics tracker (Go Fiber, Next.js).",
      "Prevented double-booking race conditions with atomic PostgreSQL transactions and conditional row locking across Prisma and Go pgxpool.",
      "Implemented auth from first principles: JWT guards, bcrypt, RBAC, algorithm-confusion protection, and server-side httpOnly cookie proxying.",
      "Modeled core logic as pure, unit-tested functions: tier pricing, Haversine distance, and a deterministic job-lifecycle state machine.",
    ],
    impact: ["3 products end to end", "atomic PostgreSQL booking"],
    tags: ["Go", "Prisma", "Nest.js", "PostgreSQL", "Docker", "TypeScript", "Next.js", "Astro"],
  },
  {
    role: "Full Stack Engineer",
    company: "Holala.ai",
    url: "https://holala.ai/",
    date: "Feb 2026 – March 2026",
    type: "part-time",
    description: [
      "Shipped an AI e-commerce photography SaaS on Bun, React, and TypeScript.",
      "Designed a webhook-driven GPU pipeline that absorbed burst traffic without dropped jobs or provider rate limits.",
      "Cut AI image payloads by 90% with on-the-fly Cloudflare Images compression over R2.",
      "Built a strict Turborepo/Drizzle monorepo and a TanStack Query state model that removed race conditions during live generation.",
    ],
    impact: ["90% payload reduction", "async GPU pipeline"],
    tags: ["Bun.js", "React", "TypeScript", "Drizzle ORM", "TanStack Query", "Cloudflare"],
  },
  {
    role: "Cyber Security Intern",
    company: "Opet",
    url: "https://www.opet.com.tr/",
    date: "Jul 2025 – Aug 2025",
    type: "internship",
    description: [
      "Ran vulnerability assessments with Kali Linux and triaged findings by severity.",
      "Built Go security tooling, including a service-detecting port scanner and hash-cracking utility.",
      "Reconciled reports from multiple external vendors to expose duplicate, missing, and conflicting findings.",
      "Delivered severity-ranked reports with evidence and remediation steps for the teams that owned each system.",
    ],
    impact: ["vulnerability assessments", "custom Go tooling"],
    tags: ["Cyber Security", "Network Security", "Kali Linux", "Go"],
  },
];

export const volunteeringExperiences: ExperienceItem[] = [
  {
    role: "Core Member, Project Team Member",
    company: "Google Developer Groups on Campus Halic",
    url: "https://www.instagram.com/gdgoncampushalic/",
    date: "Sep 2024 – August 2026",
    type: "community",
    description: [
      "Built campus applications with the project team, taking student ideas from concept to working products.",
      "Coordinated project work and delivery across the team.",
      "Created event and community content for GDG's social channels.",
      "Supported outreach and community projects across campus.",
    ],
    impact: ["2-year core member", "campus project builds", "event content & outreach"],
    tags: ["Teamwork", "Community Building", "Project Management", "Community Management"],
  },
];
