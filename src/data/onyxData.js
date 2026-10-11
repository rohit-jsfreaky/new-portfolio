// All real data for the Onyx portfolio, adapted from src/constants
import {
  projects as personalProjects,
  companyProjects,
  npmPackages,
  experiences,
} from "../constants";

export const basics = {
  name: "Rohit Kumar Kashyap",
  firstName: "Rohit",
  headline: "Full-Stack Engineer · Django / FastAPI / React / Next.js",
  // Shown as a badge under the name. Three wins out of four entered, all
  // between July and September 2026.
  // The count on the badge is wins.length; hovering it lists these.
  badge: {
    label: "Hackathon Winner",
    wins: [
      { event: "Sibyl Labs Hackathon", project: "Cairn" },
      { event: "Build with Elements · Unlayer (YC W22)", project: "Shipped" },
      { event: "Syndicate by Maximor", project: "Tieout" },
    ],
  },
  location: "India",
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
  "Full-stack engineer at Techorigins, building and scaling production SaaS — a football transfer marketplace, an AI bookkeeping app, an AI product-photography studio, an agency task platform, and an email-verification API.",
  "Backend-heavy: took a 5-minute endpoint to under 1 second with indexing and layered Redis caching, and deduplicated roughly a million records across four data providers with pg_trgm.",
  "I ship AI features the honest way — LLM pipelines with multi-model fallback chains, prompt engineering measured on labeled test sets, and MCP servers so AI agents can use my APIs as tools.",
  "Built Cairn, an MCP server that gives an AI agent memory of websites. Published on PyPI, and measured over 90 benchmarked sessions at 52% fewer tool calls and 47% fewer tokens than Playwright MCP.",
  "Author of 5 npm developer tools (error-less, cron-safe and friends), and a contributor to OpenClaw, Graphify and Reflex.",
];

export const quote =
  "I help growing brands and startups gain an unfair advantage through premium, results-driven web apps.";

const companyCards = companyProjects.map((p) => ({
  name: p.name,
  tag: `Built at ${p.company}`,
  description: p.description,
  live_url: p.liveLink,
  repo_url: null,
  image: p.image,
  tech: p.techStack.slice(0, 5),
  featured: p.name === "TransferPitch",
}));

const personalCards = personalProjects.map((p) => ({
  name: p.name,
  tag: "Personal project",
  description: p.description,
  live_url: p.liveLink,
  repo_url: p.githubLink,
  image: p.image,
  tech: p.frameworks.slice(0, 5).map((f) => f.name),
  featured: p.name === "Cairn",
}));

// Cairn leads the grid; the rest keep their existing order.
const cards = [...companyCards, ...personalCards];
const lead = cards.findIndex((p) => p.name === "Cairn");

export const allProjects =
  lead > 0 ? [cards[lead], ...cards.filter((_, i) => i !== lead)] : cards;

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
    items: ["TypeScript", "Python", "SQL"],
  },
  {
    category: "Frontend",
    items: ["React", "Next.js", "React Native", "Tailwind CSS"],
  },
  {
    category: "Backend",
    items: ["Node.js", "Django", "FastAPI"],
  },
  {
    // Providers are not skills — what goes here is what I actually build with them.
    category: "AI / LLM",
    items: ["MCP", "AI Agents", "RAG", "LLM evaluation", "Vector search", "Multi-model routing"],
  },
  {
    category: "Databases",
    items: ["PostgreSQL", "Redis", "MongoDB", "Typesense", "pgvector"],
  },
  {
    category: "Infrastructure",
    items: ["AWS", "Docker", "Cloudflare", "GitHub Actions"],
  },
  {
    category: "Tools",
    items: ["Git", "Playwright", "Postman"],
  },
];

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
 * Contributions to other people's repositories. Star counts and the merged
 * state of every PR were checked against the GitHub API on 2026-09-28;
 * the Graphify commit count (29 on main) was re-checked on 2026-10-12.
 * Graphify says "commits shipped", never "merged PRs" — that project's
 * maintainers cherry-pick and close the PR, so the merged count really is 0
 * while the commits are genuinely on main.
 * `color` is sampled from each project's logo and drives the hover glow.
 */
export const contributions = [
  {
    repo: "OpenClaw",
    stars: "391k",
    url: "https://github.com/openclaw/openclaw",
    logo: "/images/oss/openclaw.webp",
    color: "#f70515",
    count: 1,
    unit: "PR merged",
    summary:
      "1 PR merged to main in an open-source personal AI assistant — fixed default vaults being dropped during memory-wiki configure.",
  },
  {
    repo: "Graphify",
    stars: "122k",
    url: "https://github.com/Graphify-Labs/graphify",
    logo: "/images/oss/graphify.webp",
    color: "#408a57",
    count: 29,
    unit: "commits shipped",
    summary:
      "29 commits shipped to main in a Python/tree-sitter code knowledge-graph engine used by Claude Code, Cursor and Codex. Built by a YC S26 company.",
  },
  {
    repo: "Reflex",
    stars: "28.9k",
    url: "https://github.com/reflex-dev/reflex",
    logo: "/images/oss/reflex.webp",
    color: "#6b53cc",
    count: 1,
    unit: "PR merged",
    summary:
      "1 PR merged to main in a Python web framework — fixed the dashboard tutorial's dialog closing before required-field validation could run.",
  },
];

/**
 * Three hackathon wins out of four entered, July to September 2026.
 * No prize amounts here on purpose: Rohit's call, and the build is the point.
 */
export const achievements = [
  {
    title: "🏆 3 hackathon wins from 4 entered",
    description:
      "Four hackathons in two months, won three of them.",
  },
  {
    title: "🏆 Winner — Sibyl Labs Hackathon",
    description:
      "Built Cairn, a browser-memory MCP server that lets an AI agent learn a site once and replay it with zero model calls.",
  },
  {
    title: "🏆 Winner — Build with Elements, Unlayer (YC W22)",
    description: "Built Shipped, an open-source developer tool.",
  },
  {
    title: "🏆 Winner — Syndicate by Maximor",
    description:
      "Built Tieout, an accounts-payable exception desk that learns a policy from a single human approval.",
  },
  {
    title: "🔀 Contributor at Graphify (YC S26)",
    description:
      "29 commits shipped to main in Graphify, a code knowledge-graph engine built by a YC S26 company.",
  },
];
