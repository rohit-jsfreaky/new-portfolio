// All real data for the Onyx portfolio, adapted from src/constants
import {
  npmPackages,
  experiences,
} from "../constants";

export const basics = {
  name: "Rohit Kumar Kashyap",
  firstName: "Rohit",
  headline: "Software Engineer · Backend & Production AI",
  // Shown as a badge under the name. Three wins out of four entered, all
  // between July and September 2026.
  // The count on the badge is wins.length; hovering it lists these.
  badge: {
    label: "Hackathon Winner",
    wins: [
      { event: "Sibyl Labs Hackathon", project: "Dejo (then Cairn)" },
      { event: "Build with Elements · Unlayer (YC W22)", project: "Shipped" },
      { event: "Syndicate by Maximor", project: "Tieout" },
    ],
  },
  location: "Kolkata, India",
  email: "rohitkashyapmrt@gmail.com",
  avatar: "/images/profile.png",
  // Served from our own domain, not Google Drive: the Drive copy went stale
  // (old two-column build, still listed SaaSGuard, no Cairn) and nothing here
  // could tell. This file is rebuilt by shared/resume/build_resume.py.
  resume: "/Rohit_Kumar_Kashyap_Resume.pdf",
  socials: {
    github: "https://github.com/rohit-jsfreaky",
    linkedin: "https://www.linkedin.com/in/r2609/",
    twitter: "https://x.com/rohit_jsfreaky",
    // rohitcodes.me expired in September 2026. This is the live domain.
    website: "https://rohitbuilds.tech/",
  },
  githubUser: "rohit-jsfreaky",
};

export const aboutBullets = [
  "Product Engineer at Techorigins: payments, data pipelines and production LLM features on Django, FastAPI and PostgreSQL.",
  "Took decisions away from an LLM: the model only extracts, the backend decides. 1,420 replayed chats, 0 invented parts.",
  "Fixed duplicate payment webhooks that granted credits twice, with an idempotency ledger claimed in the same transaction as the grant.",
  "Took a 500-row bulk action from 7,437 queries to 13 and a news feed from about 5 minutes to under 1 second.",
  "75 commits shipped to Graphify (YC S26, 154k stars); merged fixes in Rolldown, OpenClaw and Reflex.",
]

// **text** = bold. Every claim here is in shared/PROOF-BANK.md with its source.
export const about = [
  "I'm Rohit, a **backend engineer** in Kolkata. I work where correctness costs money: **payments, data pipelines, multi-tenant systems** and **LLM features** that have to be right in production, not just in a demo.",
  "At Techorigins I own products **end to end**, from schema design to the screen. I took decisions away from an LLM so it could no longer invent auto parts (**1,420 replayed chats, 0 invented parts**), fixed duplicate payment webhooks that **granted credits twice**, and moved tenant isolation for a live clinic system **into PostgreSQL itself**.",
  "I care about **measurable** work. A bulk action went from **7,437 queries to 13**, a feed from **about 5 minutes to under 1 second**, and an AI categorizer from **60-65% to over 85%** accuracy at **one seventh of the cost**.",
  "Outside work I build the **hard parts myself**: a PDF engine in **Rust** with zero third-party crates, browser memory for AI agents, and **75 commits** in Graphify, a 154k-star code graph engine.",
]

export const quote =
  "Make it correct, make it measurable, then make it fast.";

// Top projects only (2026-11-28). Numbers match the resume and shared/PROOF-BANK.md.
// Company products are under Experience.
export const allProjects = [
  {
    name: "Dejo",
    tag: "Open source · AI agents",
    description:
      "Browser memory for AI agents. A task is recorded once and replayed as one tool call with zero model calls; when a site changes, only the broken step is repaired. On 19 real-site tasks: 19/19 vs 17/19 for Playwright MCP, with 78% fewer tokens per repeat run. 20k lines, 1,876 tests.",
    live_url: "https://dejo.run",
    repo_url: "https://github.com/dejohq/dejo-mcp",
    image: "/assets/projects/dejo.webp",
    tech: ["Python", "MCP", "Playwright", "PyPI"],
    featured: true,
  },
  {
    name: "MachPDF",
    tag: "Rust + WebAssembly",
    description:
      "A 57-tool PDF suite that runs fully in the browser on a 52k-line Rust engine with zero third-party crates: own parser, compression, codecs, fonts and neural OCR in 12 languages. Faster than a leading online suite on 49 of 54 head-to-head jobs, median 7x and up to 170x.",
    live_url: "https://machpdf.rohitbuilds.tech",
    repo_url: null,
    image: "/assets/projects/machpdf.webp",
    tech: ["Rust", "WebAssembly", "OCR", "React"],
    featured: true,
  },
  {
    name: "Pinned",
    tag: "Open source · Coding agents",
    description:
      "A version-aware API graph so coding agents write code for the library version you actually have. 1,012,306 APIs across 282 releases of 26 Python libraries; wrong-version API errors down 40% on 169 held-out GitChameleon tasks.",
    live_url: null,
    repo_url: "https://github.com/rohit-jsfreaky/pinned",
    image: "/assets/projects/pinned.webp",
    tech: ["Python", "HydraDB", "MCP", "Graphs"],
  },
  {
    name: "Tieout",
    tag: "Hackathon winner · Syndicate by Maximor",
    description:
      "An accounts-payable agent that only works the invoices that broke. It investigates each exception, asks a human once, and learns the approval policy from that one decision.",
    live_url: "https://tieout-zeta.vercel.app",
    repo_url: "https://github.com/rohit-jsfreaky/tieout",
    image: "/assets/projects/tieout.webp",
    tech: ["Python", "TypeScript", "AI agents"],
  },
  {
    name: "Shipped",
    tag: "Hackathon winner · Unlayer (YC W22)",
    description:
      "Point it at any public GitHub repo and it turns the latest release into a release email, a changelog page and a PDF digest, live in the browser.",
    live_url: "https://shipped-green.vercel.app",
    repo_url: "https://github.com/rohit-jsfreaky/shipped",
    image: "/assets/projects/shipped.webp",
    tech: ["TypeScript", "React", "Unlayer"],
  },
  {
    name: "Ichor",
    tag: "Developer tools",
    description:
      "Watches your coding agent while it works and stops it the moment it goes past the job you gave it. You asked for three files; it changed twenty.",
    live_url: "https://ichor-chi.vercel.app",
    repo_url: "https://github.com/rohit-jsfreaky/Ichor",
    image: "/assets/projects/ichor.webp",
    tech: ["TypeScript", "Claude Code", "Codex"],
  },
];

// Iconify ids for the per-company tech row. Logos whose brand colour is
// near-black (Express, AWS) use the monochrome simple-icons version so they
// stay visible in dark mode; `color` tints a monochrome icon instead.
const TECH_ICONS = {
  React: { icon: "logos:react" },
  "React Native": { icon: "logos:react" },
  "Next.js": { icon: "logos:nextjs-icon" },
  TypeScript: { icon: "logos:typescript-icon" },
  "Tailwind CSS": { icon: "logos:tailwindcss-icon" },
  "Node.js": { icon: "logos:nodejs-icon" },
  Express: { icon: "simple-icons:express" },
  MongoDB: { icon: "logos:mongodb-icon" },
  Django: { icon: "simple-icons:django", color: "#44b78b" },
  FastAPI: { icon: "logos:fastapi-icon" },
  Redis: { icon: "logos:redis" },
  Celery: { icon: "simple-icons:celery", color: "#37814a" },
  Stripe: { icon: "logos:stripe" },
  PostgreSQL: { icon: "logos:postgresql" },
  AWS: { icon: "simple-icons:amazonwebservices" },
  "CI/CD": { icon: "logos:github-actions" },
  DevOps: { icon: "lucide:infinity" },
  "AI Agents": { icon: "lucide:bot" },
  Postman: { icon: "logos:postman-icon" },
};

export const experienceList = experiences.map((e) => ({
  role: e.title,
  company: e.company_name,
  date: e.date,
  tech: (e.tech ?? []).map((name) => ({ name, ...(TECH_ICONS[name] ?? { icon: "lucide:code" }) })),
  highlights: e.points,
}));

export const skillGroups = [
  {
    category: "Languages",
    items: ["Python", "TypeScript", "JavaScript", "Rust", "SQL"],
  },
  {
    category: "Backend",
    items: ["Django", "Django REST Framework", "FastAPI", "Node.js", "Celery", "WebSockets"],
  },
  {
    category: "Data",
    items: ["PostgreSQL", "Redis", "pgvector", "MongoDB", "SQLAlchemy"],
  },
  {
    // Providers are not skills; what goes here is what I actually build with them.
    category: "AI / LLM",
    items: ["LLM evaluation", "Structured output", "RAG", "Embeddings", "AI agents", "MCP"],
  },
  {
    category: "Payments",
    items: ["Stripe", "Stripe Connect", "Plaid", "Webhooks", "Idempotency"],
  },
  {
    category: "Frontend",
    items: ["React", "Next.js", "React Native", "Tailwind CSS"],
  },
  {
    category: "Infrastructure",
    items: ["Docker", "AWS", "Cloudflare", "GitHub Actions", "Linux", "WebAssembly"],
  },
]

// One-line versions of each package's pitch for the list rows, plus an icon
// (the emoji in constants read as clip-art against the monochrome page).
const PACKAGE_EXTRAS = {
  "error-less": {
    icon: "lucide:bug",
    short: "Readable Node.js stack traces: syntax-highlighted code frames and fix hints, right in the terminal.",
  },
  "cron-safe": {
    icon: "lucide:alarm-clock-check",
    short: "A drop-in node-cron wrapper with retries, overlap locks and SQLite-backed job history.",
  },
  "node-network-tab": {
    icon: "lucide:network",
    short: "A terminal UI that shows your Node app's outgoing HTTP requests live: headers, payloads, timings.",
  },
  "express-rate-limit-redis-slim": {
    icon: "lucide:gauge",
    short: "A lean Express rate limiter built on atomic Redis Lua scripts.",
  },
  "zod-to-mock-data": {
    icon: "lucide:flask-conical",
    short: "Generates realistic mock data straight from your Zod schemas.",
  },
};

export const packages = npmPackages.map((p) => ({
  ...p,
  icon: "lucide:package",
  short: p.solution,
  ...PACKAGE_EXTRAS[p.name],
}));

/**
 * Contributions to other people's repositories, re-checked 2026-11-28
 * (shared/PROOF-BANK.md). Graphify says "commits shipped", never "merged PRs":
 * its maintainers cherry-pick commits and close the PR unmerged.
 * `color` is sampled from each project's logo and drives the hover glow.
 */
export const contributions = [
  {
    repo: "Graphify",
    stars: "154k",
    url: "https://github.com/Graphify-Labs/graphify/commits/v8/?author=rohit-jsfreaky",
    logo: "/images/oss/graphify.webp",
    color: "#408a57",
    count: 75,
    unit: "commits shipped",
    summary:
      "75 commits in a Python/tree-sitter code knowledge-graph engine (YC S26): sympy build 1,325 s to 139 s, Django peak memory 1.4 GB to 0.43 GB.",
  },
  {
    repo: "Rolldown",
    stars: "14k",
    url: "https://github.com/rolldown/rolldown/pull/10648",
    logo: "/images/oss/rolldown.webp",
    color: "#ff5403",
    count: 1,
    unit: "PR merged",
    summary: "A Rust fix in Vite's bundler so UMD dependencies skip the host page's AMD loader, with a regression test.",
  },
  {
    repo: "OpenClaw",
    stars: "395k",
    url: "https://github.com/openclaw/openclaw/pull/122591",
    logo: "/images/oss/openclaw.webp",
    color: "#f70515",
    count: 1,
    unit: "PR merged",
    summary: "Kept the default memory vaults in the configured state directory.",
  },
  {
    repo: "Reflex",
    stars: "29k",
    url: "https://github.com/reflex-dev/reflex/pull/6875",
    logo: "/images/oss/reflex.webp",
    color: "#6b53cc",
    count: 1,
    unit: "PR merged",
    summary: "Fixed a tutorial dialog that closed before required-field validation ran.",
  },
];

/** Three hackathon wins in 2026. No prize amounts or placings, on purpose. */
export const achievements = [
  {
    title: "3x hackathon winner (2026)",
    description: "Sibyl Labs (Dejo), Build with Elements by Unlayer (YC W22), Syndicate by Maximor (Tieout).",
  },
  {
    title: "75 commits shipped to Graphify (YC S26)",
    description: "Mostly bugs I found myself, across parsers for 15 languages.",
  },
]
