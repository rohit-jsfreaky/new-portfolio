// All real data for the Onyx portfolio, adapted from src/constants
import {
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
      { event: "Sibyl Labs Hackathon", project: "Dejo (then Cairn)" },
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
  "Built Dejo (formerly Cairn), an MCP server that gives an AI agent memory of websites. On 19 real-site tasks: 19/19 right answers vs 17/19 for Playwright MCP, and 78% fewer tokens on every repeat run.",
  "Author of 5 npm developer tools (error-less, cron-safe and friends), and a contributor to OpenClaw, Graphify and Reflex.",
];

// Draft, written plainly; Rohit should rewrite it in his own words. **text** = bold.
export const about = [
  "Namaste, I'm Rohit.",
  "I build software **end to end**: the database, the API, the screen, and lately the **AI agent** on top of it.",
  "I like the **hard, low-level parts**. I wrote my own PDF engine in **Rust** instead of pulling in a library, just to see if it could be faster. It is.",
  "At work I take products **from an empty repo to real customers**. One of them now serves **500+ customers** and grows every month.",
  "Give me a problem and I'll stay on it **until it's solved**.",
];

export const quote =
  "I help growing brands and startups gain an unfair advantage through premium, results-driven web apps.";

// Top projects only (2026-11-06). Numbers match the resume (shared/resume/build_resume.py);
// screenshots taken from the live sites the same day. Company products are under Experience.
export const allProjects = [
  {
    name: "Dejo",
    tag: "Open source · AI agents",
    description:
      "A browser your AI agent remembers. It learns a website once, then replays it in one tool call with zero model calls. 19/19 right answers on real sites vs 17/19 for Playwright MCP, and 78% fewer tokens on every repeat run.",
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
      "Every PDF tool, running fully in your browser on a ~52k-line Rust engine I wrote with zero third-party crates. Faster than a leading online PDF suite on 50 of 55 benchmark jobs: median 7.9x, up to 170x, with half the memory.",
    live_url: "https://machpdf.rohitbuilds.tech",
    repo_url: null,
    image: "/assets/projects/machpdf.webp",
    tech: ["Rust", "WebAssembly", "React", "OCR"],
    featured: true,
  },
  {
    name: "Tieout",
    tag: "Hackathon winner · Syndicate by Maximor",
    description:
      "An agent that only works the invoices that broke. It investigates each exception, asks a human once, and learns the policy from that one decision. Built in about 3 hours.",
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
  {
    name: "MotherTongue",
    tag: "AI video",
    description:
      "Upload one video ad and get a different, ready-to-run version for each audience: its own words, voice and on-screen text, while the price and brand facts stay locked.",
    live_url: "https://mothertongue-flame.vercel.app",
    repo_url: "https://github.com/rohit-jsfreaky/MotherTongue",
    image: "/assets/projects/mothertongue.webp",
    tech: ["TypeScript", "Python", "LLMs"],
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
 * the Graphify commit count (54 on branch v8) was re-checked on 2026-11-06.
 * Graphify says "commits shipped", never "merged PRs" — that project's
 * maintainers cherry-pick and close the PR, so the merged count really is 0
 * while the commits are genuinely on main.
 * `color` is sampled from each project's logo and drives the hover glow.
 */
export const contributions = [
  {
    repo: "Graphify",
    stars: "143k",
    url: "https://github.com/Graphify-Labs/graphify",
    logo: "/images/oss/graphify.webp",
    color: "#408a57",
    count: 54,
    unit: "commits shipped",
    summary:
      "54 commits shipped in a Python/tree-sitter code knowledge-graph engine used by Claude Code, Cursor and Codex. Built by a YC S26 company.",
  },
  {
    repo: "OpenClaw",
    stars: "394k",
    url: "https://github.com/openclaw/openclaw",
    logo: "/images/oss/openclaw.webp",
    color: "#f70515",
    count: 1,
    unit: "PR merged",
    summary:
      "1 PR merged to main in an open-source personal AI assistant — fixed default vaults being dropped during memory-wiki configure.",
  },
  {
    repo: "Reflex",
    stars: "29k",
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
    title: "🏆 3x hackathon winner",
    description:
      "Three wins across Sibyl Labs, Unlayer (YC W22) and Syndicate by Maximor.",
  },
  {
    title: "🏆 Winner — Sibyl Labs Hackathon",
    description:
      "Built Dejo (then called Cairn), a browser-memory MCP server that lets an AI agent learn a site once and replay it with zero model calls.",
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
      "54 commits shipped in Graphify, a code knowledge-graph engine built by a YC S26 company.",
  },
];
