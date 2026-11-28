import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@iconify/react/dist/iconify.js";
import {
  basics,
  about,
  quote,
  allProjects,
  experienceList,
  skillGroups,
  packages,
  contributions,
} from "./data/onyxData";
import { posts, postBySlug, readMinutes } from "./data/posts";
import { Markdown } from "./lib/markdown";

/**
 * Onyx — a bold black-and-white "craft" portfolio: bordered center column,
 * crosshatch rails, serif headings, real project screenshots, a filterable
 * tech stack, a live GitHub heatmap, and a built-in dark/light toggle.
 */

const cn = (...parts) => parts.filter(Boolean).join(" ");

const THEMES = {
  dark: {
    "--bg": "#0a0a0a",
    "--fg": "#f5f5f4",
    "--muted": "#a1a1aa",
    "--soft": "#63636b",
    "--line": "rgba(255,255,255,0.10)",
    "--stripe": "rgba(255,255,255,0.055)",
    "--hover": "rgba(255,255,255,0.05)",
    "--card": "#101010",
    "--chip": "#161616",
  },
  light: {
    "--bg": "#fcfcfb",
    "--fg": "#18181b",
    "--muted": "#52525b",
    "--soft": "#a1a1aa",
    "--line": "rgba(0,0,0,0.10)",
    "--stripe": "rgba(0,0,0,0.055)",
    "--hover": "rgba(0,0,0,0.04)",
    "--card": "#ffffff",
    "--chip": "#f4f4f5",
  },
};

/* Each #tag lights up in its own colour on hover (idea from heyalok.com); the cards stay calm until then. */
const TAG_HOVER = [
  "hover:text-sky-500 hover:bg-sky-500/10",
  "hover:text-emerald-500 hover:bg-emerald-500/10",
  "hover:text-indigo-400 hover:bg-indigo-400/10",
  "hover:text-amber-500 hover:bg-amber-500/10",
  "hover:text-teal-500 hover:bg-teal-500/10",
];

/** Four small "+" marks on the corners of a framed block. */
function CornerMarks() {
  const plus = (
    <svg viewBox="0 0 9 9" className="size-[9px] text-[var(--soft)]" aria-hidden="true">
      <path d="M4.5 0v9M0 4.5h9" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
  return (
    <>
      <span className="pointer-events-none absolute -left-[4.5px] -top-[4.5px]">{plus}</span>
      <span className="pointer-events-none absolute -right-[4.5px] -top-[4.5px]">{plus}</span>
      <span className="pointer-events-none absolute -bottom-[4.5px] -left-[4.5px]">{plus}</span>
      <span className="pointer-events-none absolute -bottom-[4.5px] -right-[4.5px]">{plus}</span>
    </>
  );
}

const STRIPES =
  "[background-image:repeating-linear-gradient(315deg,var(--stripe)_0,var(--stripe)_1px,transparent_1px,transparent_7px)]";

const serif = { fontFamily: '"Instrument Serif", Georgia, serif' };

/* ------------------------------ layout helpers ----------------------------- */

function Shell({ children, className }) {
  return (
    <div className={cn("mx-auto w-full max-w-[720px] border-x border-[var(--line)]", className)}>
      {children}
    </div>
  );
}

function SectionHeader({ title, aside }) {
  return (
    <div className={cn("w-full border-y border-[var(--line)]", STRIPES)}>
      <Shell className="flex items-center justify-between gap-4 bg-[var(--bg)] px-6 py-2.5 sm:px-8">
        <h2 style={serif} className="text-2xl tracking-wide text-[var(--fg)]">
          {title}
        </h2>
        {aside}
      </Shell>
    </div>
  );
}

function GapBand({ h = "h-7" }) {
  return (
    <div className={cn("w-full", STRIPES, h)}>
      <Shell className="h-full" />
    </div>
  );
}

/** Icon-only tile that slides its label out on hover. */
function TechTile({ tech }) {
  return (
    <span className="group inline-flex h-9 items-center rounded-lg border border-dashed border-[var(--line)] bg-[var(--chip)] px-[9px] transition-colors duration-200 hover:border-solid hover:bg-[var(--hover)]">
      <Icon
        icon={tech.icon}
        className="size-[18px] shrink-0 text-[var(--fg)]"
        style={tech.color ? { color: tech.color } : undefined}
      />
      <span className="max-w-0 overflow-hidden whitespace-nowrap text-[13px] font-medium opacity-0 transition-all duration-300 ease-out group-hover:ml-2 group-hover:max-w-[9rem] group-hover:opacity-100">
        {tech.name}
      </span>
    </span>
  );
}

/**
 * A canvas of square "pixels" in a brand colour. While `active`, they light up
 * outward from `originRef` and twinkle; they fade out when it goes false. The
 * loop only runs while something is changing, so idle cells cost nothing.
 */
function PixelGlow({ color, active, originRef }) {
  const canvasRef = useRef(null);
  const activeRef = useRef(active);
  const kick = useRef(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const SIZE = 6;
    const STEP = 8;
    let pixels = [];
    let w = 0;
    let h = 0;
    let raf = 0;
    let since = 0;
    let lastTwinkle = 0;

    const roll = (p) => {
      p.target = p.falloff * (0.3 + Math.random() * 0.7) * 0.95;
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = color;
      for (const p of pixels) {
        if (p.alpha < 0.01) continue;
        ctx.globalAlpha = p.alpha;
        ctx.fillRect(p.x, p.y, SIZE, SIZE);
      }
      ctx.globalAlpha = 1;
    };

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      let cx = w / 2;
      let cy = h / 2;
      const o = originRef.current?.getBoundingClientRect();
      if (o) {
        cx = o.left + o.width / 2 - rect.left;
        cy = o.top + o.height / 2 - rect.top;
      }
      const reach = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));

      pixels = [];
      for (let y = (h % STEP) / 2; y < h; y += STEP) {
        for (let x = (w % STEP) / 2; x < w; x += STEP) {
          const d = Math.hypot(x + SIZE / 2 - cx, y + SIZE / 2 - cy);
          const p = {
            x,
            y,
            falloff: Math.max(0, 1 - d / reach) ** 1.1,
            alpha: 0,
            target: 0,
            delay: reduce ? 0 : d * 1.4 + Math.random() * 140,
          };
          roll(p);
          pixels.push(p);
        }
      }
      draw();
    };

    const tick = (t) => {
      const on = activeRef.current;
      if (on && !reduce && t - lastTwinkle > 110) {
        lastTwinkle = t;
        for (const p of pixels) if (Math.random() < 0.06) roll(p);
      }
      let moving = false;
      for (const p of pixels) {
        const goal = on && t - since >= p.delay ? p.target : 0;
        const diff = goal - p.alpha;
        if (Math.abs(diff) > 0.004) {
          p.alpha += diff * (reduce ? 1 : on ? 0.2 : 0.1);
          moving = true;
        } else {
          p.alpha = goal;
        }
      }
      draw();
      raf = moving || (on && !reduce) ? requestAnimationFrame(tick) : 0;
    };

    kick.current = () => {
      since = performance.now();
      if (!raf) raf = requestAnimationFrame(tick);
    };

    build();
    const ro = new ResizeObserver(build);
    ro.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [color, originRef]);

  useEffect(() => {
    activeRef.current = active;
    kick.current();
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

/** One open-source project: logo, count, and a pixel glow in its colour on hover. */
function ContributionCell({ item, index }) {
  const [hot, setHot] = useState(false);
  const logoRef = useRef(null);
  const on = () => setHot(true);
  const off = () => setHot(false);

  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={on}
      onMouseLeave={off}
      onFocus={on}
      onBlur={off}
      aria-label={`${item.repo}: ${item.count} ${item.unit}, ${item.stars} stars on GitHub`}
      className={cn(
        "group relative isolate flex aspect-[4/5] flex-col items-center justify-between gap-3 overflow-hidden px-2.5 py-4 outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[var(--soft)] sm:px-4 sm:py-5",
        "border-[var(--line)]",
        // 2 columns on phones, 4 from sm up
        index < 2 && "border-b sm:border-b-0",
        index % 2 === 0 && "border-r",
        index === 1 && "sm:border-r",
      )}
    >
      <PixelGlow color={item.color} active={hot} originRef={logoRef} />

      <span className="relative flex w-full items-center justify-between gap-2 font-mono text-[10.5px] text-[var(--soft)]">
        <span className="truncate text-[var(--muted)] transition-colors duration-200 group-hover:text-[var(--fg)]">
          {item.repo}
        </span>
        <span className="hidden shrink-0 items-center gap-1 sm:flex">
          <Icon icon="lucide:star" className="size-3" />
          {item.stars}
        </span>
      </span>

      <span
        ref={logoRef}
        className="relative size-11 shrink-0 overflow-hidden rounded-xl ring-1 ring-white/10 transition-[transform,box-shadow] duration-500 ease-out group-hover:scale-110 sm:size-14 sm:rounded-[14px]"
        style={{ boxShadow: hot ? `0 0 36px -6px ${item.color}` : "0 0 0 0 transparent" }}
      >
        <img src={item.logo} alt="" width={56} height={56} className="h-full w-full object-cover" />
      </span>

      <span className="relative flex flex-col items-center text-center">
        <span style={serif} className="text-[30px] leading-none sm:text-[36px]">
          {item.count}
        </span>
        <span className="mt-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
          {item.unit}
        </span>
      </span>
    </a>
  );
}

/** Monochrome wins badge; hover or focus it to see which hackathons. */
function WinsBadge({ badge }) {
  return (
    <span className="group relative inline-flex">
      <button
        type="button"
        aria-describedby="wins-card"
        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-dashed border-[var(--line)] bg-[var(--chip)] py-1 pl-1 pr-2.5 text-[12px] font-medium text-[var(--fg)] transition-colors duration-200 hover:border-solid hover:border-[var(--soft)] focus-visible:border-solid focus-visible:border-[var(--soft)] focus-visible:outline-none"
      >
        <span className="grid size-5 place-items-center rounded bg-[var(--fg)] text-[var(--bg)]">
          <Icon icon="lucide:trophy" className="size-3" />
        </span>
        <span style={serif} className="text-[16px] leading-none">
          {badge.wins.length}×
        </span>
        {badge.label}
      </button>
      <span
        role="tooltip"
        id="wins-card"
        className="pointer-events-none invisible absolute left-0 top-full z-30 mt-2 w-[min(17rem,calc(100vw-9rem))] translate-y-1 rounded-lg border border-[var(--line)] bg-[var(--card)] p-1.5 opacity-0 shadow-xl shadow-black/20 transition-all duration-200 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100"
      >
        {badge.wins.map((w, i) => (
          <span
            key={w.event}
            className={cn("flex gap-3 px-2.5 py-2", i > 0 && "border-t border-dashed border-[var(--line)]")}
          >
            <span className="pt-px font-mono text-[10px] text-[var(--soft)]">0{i + 1}</span>
            <span className="min-w-0">
              <span className="block text-[12.5px] font-medium leading-snug">{w.event}</span>
              <span className="block text-[11.5px] text-[var(--muted)]">Won with {w.project}</span>
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}

/** All-time npm downloads per package, fetched live; empty until it lands. */
function useNpmDownloads(names) {
  const [counts, setCounts] = useState({});
  const key = names.join(",");

  useEffect(() => {
    if (!key) return undefined;
    let cancelled = false;
    const today = new Date().toISOString().slice(0, 10);
    Promise.all(
      key.split(",").map((name) =>
        fetch(`https://api.npmjs.org/downloads/point/2015-01-01:${today}/${name}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => [name, typeof d?.downloads === "number" ? d.downloads : null])
          .catch(() => [name, null]),
      ),
    ).then((pairs) => {
      if (!cancelled) setCounts(Object.fromEntries(pairs.filter(([, n]) => n !== null)));
    });
    return () => {
      cancelled = true;
    };
  }, [key]);

  return counts;
}

/** One npm package as a list row: icon, name, pitch, install command, links. */
function PackageRow({ pkg, downloads, first }) {
  const command = `npm i ${pkg.name}`;
  const [copied, copy] = useCopy(command);

  return (
    <div
      className={cn(
        "group flex gap-4 px-6 py-4 transition-colors duration-200 hover:bg-[var(--hover)] sm:px-8",
        !first && "border-t border-[var(--line)]",
      )}
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-dashed border-[var(--line)] bg-[var(--chip)] text-[var(--muted)] transition-colors duration-200 group-hover:border-solid group-hover:text-[var(--fg)]">
        <Icon icon={pkg.icon} className="size-4" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1 pt-1">
            <h3 className="break-words font-mono text-[14px] font-semibold leading-tight">{pkg.name}</h3>
            {downloads != null && (
              <span className="flex items-center gap-1 font-mono text-[10.5px] text-[var(--soft)]">
                <Icon icon="lucide:arrow-down-to-line" className="size-3 self-center" />
                {downloads.toLocaleString("en-US")}
              </span>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {[
              { href: pkg.npmLink, icon: "simple-icons:npm", label: `${pkg.name} on npm` },
              { href: pkg.githubLink, icon: "mdi:github", label: `${pkg.name} source on GitHub` },
            ].map((l) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={l.label}
                className="grid size-7 place-items-center rounded-md text-[var(--soft)] transition-colors hover:bg-[var(--chip)] hover:text-[var(--fg)]"
              >
                <Icon icon={l.icon} className="size-3.5" />
              </a>
            ))}
          </div>
        </div>

        <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--muted)]">{pkg.short}</p>

        <div className="mt-2.5 inline-flex max-w-full items-center rounded-md border border-[var(--line)] bg-[var(--chip)] py-0.5 pl-2.5 pr-0.5 font-mono text-[12px]">
          <span className="select-none text-[var(--soft)]">$</span>
          <span className="ml-2 min-w-0 truncate text-[var(--fg)]">{command}</span>
          <button
            type="button"
            onClick={copy}
            aria-label={copied ? "Install command copied" : `Copy install command for ${pkg.name}`}
            className="ml-2 grid size-6 shrink-0 place-items-center rounded text-[var(--muted)] transition-colors hover:bg-[var(--hover)] hover:text-[var(--fg)]"
          >
            <Icon
              icon={copied ? "lucide:check" : "lucide:copy"}
              className={cn("size-3.5", copied && "text-emerald-500")}
            />
          </button>
          <span aria-live="polite" className="sr-only">
            {copied ? "Install command copied" : ""}
          </span>
        </div>
      </div>
    </div>
  );
}

/** Copies `text`; `copied` stays true for a moment so the icon can flip to a check. */
function useCopy(text, onFail) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      onFail?.();
    }
  };

  return [copied, copy];
}

/** Email chip with a copy button that flips to a check for a moment. */
function CopyEmail({ email }) {
  const [copied, copy] = useCopy(email, () => {
    window.location.href = `mailto:${email}`;
  });

  return (
    <div className="inline-flex h-7 max-w-full items-center rounded-md border border-[var(--line)] bg-[var(--chip)] pl-2.5 pr-0.5">
      <Icon icon="lucide:mail" className="size-3.5 shrink-0 text-[var(--soft)]" />
      <a
        href={`mailto:${email}`}
        className="ml-2 min-w-0 truncate font-mono text-[12px] text-[var(--muted)] transition-colors hover:text-[var(--fg)]"
      >
        {email}
      </a>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Email copied" : "Copy email"}
        className="ml-1.5 grid size-6 shrink-0 place-items-center rounded text-[var(--muted)] transition-colors hover:bg-[var(--hover)] hover:text-[var(--fg)]"
      >
        <Icon
          icon={copied ? "lucide:check" : "lucide:copy"}
          className={cn("size-3.5", copied && "text-emerald-500")}
        />
      </button>
      <span aria-live="polite" className="sr-only">
        {copied ? "Email copied" : ""}
      </span>
    </div>
  );
}

/**
 * One job. The current role is always open; older ones collapse to a single
 * clickable row and expand with a grid-rows height transition.
 */
function ExperienceItem({ item, collapsible }) {
  const [open, setOpen] = useState(!collapsible);
  const expanded = !collapsible || open;

  const heading = (
    <>
      <div className="min-w-0">
        <h3 className="text-[15px] font-semibold">
          {item.role} <span className="text-[var(--soft)]">·</span>{" "}
          <span className="text-[var(--muted)]">{item.company}</span>
        </h3>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <span className="font-mono text-[11px] text-[var(--soft)]">{item.date}</span>
        {collapsible && (
          <span
            className={cn(
              "grid size-6 place-items-center rounded-full border border-[var(--line)] text-[var(--muted)] transition-all duration-300 group-hover:border-[var(--soft)] group-hover:text-[var(--fg)]",
              open && "rotate-180 bg-[var(--chip)] text-[var(--fg)]",
            )}
          >
            <Icon icon="lucide:chevron-down" className="size-3.5" />
          </span>
        )}
      </div>
    </>
  );

  const body = (
    <div className="px-6 pb-6 sm:px-8">
      {item.tech.length > 0 && (
        <>
          <p className="text-[12px] font-semibold">Technologies &amp; Tools</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {item.tech.map((t) => (
              <TechTile key={t.name} tech={t} />
            ))}
          </div>
        </>
      )}
      <ul className="mt-4 space-y-2">
        {item.highlights.map((h, j) => (
          <li key={j} className="flex gap-3 text-[13.5px] leading-relaxed text-[var(--muted)]">
            <span className="mt-[8px] size-1 shrink-0 rounded-full bg-[var(--soft)]" />
            {h}
          </li>
        ))}
      </ul>
    </div>
  );

  const headerClass =
    "flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-1 px-6 text-left sm:px-8";

  if (!collapsible) {
    return (
      <div>
        <div className={cn(headerClass, "pt-6 pb-4")}>{heading}</div>
        {body}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "border-t border-[var(--line)] transition-colors duration-300",
        expanded && "bg-[var(--hover)]",
      )}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={cn(
          headerClass,
          "group cursor-pointer py-4 transition-colors duration-200",
          !open && "hover:bg-[var(--hover)]",
        )}
      >
        {heading}
      </button>
      <div
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
        inert={!open}
      >
        <div className="overflow-hidden">{body}</div>
      </div>
    </div>
  );
}

/* --------------------------------- heatmap --------------------------------- */

const HEAT_OPACITY = [0.07, 0.25, 0.45, 0.7, 1];
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Deterministic pseudo-random fallback so the section never looks broken. */
function buildFallbackHeatmap(seedText) {
  let seed = 5381;
  for (let i = 0; i < seedText.length; i++) seed = (seed * 33) ^ seedText.charCodeAt(i);
  const cells = [];
  let s = seed >>> 0;
  for (let i = 0; i < 53 * 7; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const v = s % 100;
    cells.push(v < 34 ? 0 : v < 60 ? 1 : v < 80 ? 2 : v < 93 ? 3 : 4);
  }
  return { cells, total: cells.reduce((a, b) => a + b * 2, 0), live: false };
}

/** Live GitHub contributions for the last year (public API, no auth). */
function useGithubHeatmap(user) {
  const fallback = useMemo(() => buildFallbackHeatmap(user ?? ""), [user]);
  const [heatmap, setHeatmap] = useState(fallback);

  useEffect(() => {
    if (!user) return undefined;
    let cancelled = false;
    fetch(`https://github-contributions-api.jogruber.de/v4/${user}?y=last`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("bad status"))))
      .then((d) => {
        const contribs = d?.contributions ?? [];
        if (cancelled || contribs.length === 0) return;
        // pad so the first column starts on the right weekday
        const firstDow = new Date(contribs[0].date).getDay();
        const cells = Array(firstDow)
          .fill(null)
          .concat(contribs.map((c) => c.level));
        const total =
          d?.total?.lastYear ?? contribs.reduce((a, c) => a + c.count, 0);
        setHeatmap({ cells, total, live: true });
      })
      .catch(() => {}); // keep the fallback
    return () => {
      cancelled = true;
    };
  }, [user]);

  return heatmap;
}

/* --------------------------------- page ----------------------------------- */

const OnyxPortfolio = ({ route = { page: "home" } }) => {
  const [dark, setDark] = useState(true);
  const isHome = route.page === "home";
  const post = route.page === "post" ? postBySlug[route.slug] : null;
  // links to home sections work from the blog pages too
  const home = (hash) => (isHome ? hash : `/${hash}`);
  useEffect(() => {
    if (route.page === "blog") document.title = "Writing · Rohit Kumar Kashyap";
    else if (post) document.title = `${post.title} · Rohit Kumar Kashyap`;
  }, [route.page, post]);
  // "d" switches the theme, like heyalok.com; ignored while typing in a field.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "d" || e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^(input|textarea|select)$/i.test(e.target.tagName) || e.target.isContentEditable) return;
      setDark((v) => !v);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const heatmap = useGithubHeatmap(isHome ? basics.githubUser : null);
  const socials = basics.socials;
  const currentJob = experienceList[0];
  const npmDownloads = useNpmDownloads(isHome ? packages.map((p) => p.name) : []);
  const npmTotal = Object.values(npmDownloads).reduce((a, b) => a + b, 0);

  const monthLabels = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 12 }, (_, i) => MONTH_NAMES[(now.getMonth() + 1 + i) % 12]);
  }, []);

  const contactLinks = [
    { label: "GitHub", href: socials.github, icon: "mdi:github" },
    { label: "LinkedIn", href: socials.linkedin, icon: "mdi:linkedin" },
    { label: "Twitter", href: socials.twitter, icon: "simple-icons:x" },
    { label: "Mail", href: `mailto:${basics.email}`, icon: "lucide:mail" },
    { label: "Resume", href: basics.resume, icon: "lucide:file-text" },
  ];

  return (
    <div
      id="top"
      style={THEMES[dark ? "dark" : "light"]}
      className="min-h-dvh scroll-smooth bg-[var(--bg)] font-sans text-[var(--fg)] antialiased transition-colors duration-300"
    >
      {/* ------------------------------- nav ------------------------------- */}
      <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--bg)]/85 backdrop-blur-md">
        <Shell className="flex items-center justify-between px-6 py-3 sm:px-8">
          <a href={isHome ? "#top" : "/"} style={serif} className="text-xl tracking-wide">
            {basics.firstName}
          </a>
          <nav className="flex items-center gap-5 text-[13px] text-[var(--muted)]">
            {[
              ["Home", isHome ? "#top" : "/"],
              ["About", home("#about")],
              ["Projects", home("#projects")],
              ["Blog", "/blog"],
              ["Contact", home("#contact")],
            ].map(([label, href]) => (
              <a key={href} href={href} className="group relative transition-colors hover:text-[var(--fg)]">
                {label}
                <span className="absolute -bottom-0.5 left-0 h-px w-full origin-right scale-x-0 bg-current transition-transform duration-300 group-hover:origin-left group-hover:scale-x-100" />
              </a>
            ))}
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label="Toggle theme"
              title="Switch theme (or press d)"
              className="grid size-7 place-items-center rounded-full border border-[var(--line)] text-[var(--muted)] transition-all duration-300 hover:rotate-45 hover:text-[var(--fg)]"
            >
              <Icon icon={dark ? "lucide:sun" : "lucide:moon"} className="size-3.5" />
            </button>
          </nav>
        </Shell>
      </header>

      {route.page === "blog" && <BlogIndexPage />}
      {route.page === "post" && <BlogPostPage post={post} />}

      {isHome && (
      <>
      {/* ------------------------------ banner ------------------------------ */}
      <Shell className="px-2 pt-2 sm:px-3 sm:pt-3">
        <div className="relative h-36 overflow-hidden bg-[#0c1f1d] sm:h-44">
          <img
            src="/images/banner.webp"
            alt=""
            width={1600}
            height={533}
            className="h-full w-full object-cover object-[50%_45%]"
          />
          <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10" />
        </div>
      </Shell>

      {/* ----------------------------- identity ----------------------------- */}
      <Shell className="px-6 pb-6 sm:px-8">
        <div className="flex items-start gap-5">
          {/* photo overlaps the bottom of the banner */}
          <div className="relative z-10 -mt-12 grid size-24 shrink-0 place-items-center overflow-hidden rounded-2xl border-4 border-[var(--bg)] bg-[var(--chip)] shadow-lg">
            <img src={basics.avatar} alt={basics.name} className="h-full w-full object-cover" />
          </div>
          <div className="min-w-0 flex-1 pt-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <h1 style={serif} className="text-[28px] leading-tight tracking-wide">
                {basics.name}
              </h1>
              {basics.badge && <WinsBadge badge={basics.badge} />}
            </div>
            <p className="mt-1 text-[14px] text-[var(--muted)]">
              {currentJob.role} <span className="text-[var(--soft)]">at</span>{" "}
              <span className="font-medium text-[var(--fg)]">{currentJob.company}</span>
            </p>
            {/* email + socials share one 28 px row, same chip style */}
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <CopyEmail email={basics.email} />
              {[
                { label: "X (Twitter)", href: socials.twitter, icon: "simple-icons:x", size: "size-3" },
                { label: "LinkedIn", href: socials.linkedin, icon: "mdi:linkedin", size: "size-3.5" },
                { label: "GitHub", href: socials.github, icon: "mdi:github", size: "size-3.5" },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  title={s.label}
                  className="grid size-7 place-items-center rounded-md border border-[var(--line)] bg-[var(--chip)] text-[var(--muted)] transition-all duration-200 hover:-translate-y-0.5 hover:text-[var(--fg)]"
                >
                  <Icon icon={s.icon} className={s.size} />
                </a>
              ))}
              <a
                href={basics.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-7 items-center gap-1.5 rounded-md bg-[var(--fg)] px-2.5 text-[12px] font-semibold text-[var(--bg)] transition-transform duration-200 hover:-translate-y-0.5"
              >
                <Icon icon="lucide:file-text" className="size-3.5" />
                Resume
              </a>
            </div>
          </div>
        </div>
      </Shell>

      {/* ------------------------------- about ------------------------------ */}
      <div id="about" className="scroll-mt-14" />
      <SectionHeader title="About" />
      <Shell className="px-6 py-8 sm:px-8">
        <div className="relative border border-dashed border-[var(--line)] p-5 text-[15px] leading-7 sm:p-6">
          <CornerMarks />
          <div className="space-y-4">
          {about.map((line) => (
            <p key={line}>
              {line.split("**").map((part, i) =>
                i % 2 ? (
                  <strong key={i} className="font-semibold text-[var(--fg)]">{part}</strong>
                ) : (
                  <span key={i} className="text-[var(--muted)]">{part}</span>
                ),
              )}
            </p>
          ))}
          </div>
        </div>
      </Shell>

      {/* ----------------------------- experience --------------------------- */}
      <SectionHeader title="Experience" />
      <Shell>
        {experienceList.map((e, i) => (
          <ExperienceItem key={e.company + i} item={e} collapsible={i > 0} />
        ))}
      </Shell>

      {/* ------------------------ open source contributions ------------------ */}
      <SectionHeader
        title="Open Source"
        aside={
          <span className="hidden font-mono text-[10px] tracking-wider text-[var(--soft)] sm:inline">
            ( other people&apos;s repos )
          </span>
        }
      />
      <Shell>
        <div className="grid grid-cols-2 sm:grid-cols-4">
          {contributions.map((c, i) => (
            <ContributionCell key={c.repo} item={c} index={i} />
          ))}
        </div>
      </Shell>

      {/* ------------------------------ writing ----------------------------- */}
      <SectionHeader
        title="Writing"
        aside={
          <a
            href="/blog"
            className="group flex items-center gap-1 font-mono text-[12px] text-[var(--muted)] transition-colors hover:text-[var(--fg)]"
          >
            All posts
            <Icon
              icon="lucide:arrow-up-right"
              className="size-3 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
        }
      />
      <Shell>
        <PostList items={posts.slice(0, 4)} />
      </Shell>

      {/* ------------------------------ contact ----------------------------- */}
      <div id="contact">
        <SectionHeader title="Contact" />
        <Shell>
          <div className="flex flex-wrap">
            {contactLinks.map((l) => (
              <a
                key={l.label}
                href={l.href}
                target={l.href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noopener noreferrer"
                className="group flex min-w-[50%] flex-1 items-center justify-center gap-2.5 border-b border-r border-[var(--line)] px-4 py-4 text-[13px] font-medium transition-colors duration-200 last:border-r-0 hover:bg-[var(--hover)] sm:min-w-0 sm:border-b-0"
              >
                <span className="grid size-8 place-items-center rounded-lg border border-[var(--line)] bg-[var(--chip)] text-[var(--muted)] transition-colors group-hover:text-[var(--fg)]">
                  <Icon icon={l.icon} className={l.icon === "simple-icons:x" ? "size-3.5" : "size-4"} />
                </span>
                {l.label}
                <Icon
                  icon="lucide:arrow-up-right"
                  className="size-3.5 text-[var(--soft)] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--fg)]"
                />
              </a>
            ))}
          </div>
        </Shell>
      </div>

      {/* ------------------------------ projects ---------------------------- */}
      <div id="projects">
        <SectionHeader
          title="Projects"
          aside={
            <a
              href={socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-1 font-mono text-[12px] text-[var(--muted)] transition-colors hover:text-[var(--fg)]"
            >
              View all
              <Icon
                icon="lucide:arrow-up-right"
                className="size-3 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
          }
        />
        <Shell>
          <div className="grid sm:grid-cols-2">
            {allProjects.map((p, i) => (
              <ProjectCard key={p.name + i} project={p} index={i} />
            ))}
          </div>
          <div className="group flex items-center justify-center border-t border-[var(--line)] py-5">
            <span className="h-px w-12 bg-gradient-to-r from-transparent to-[var(--fg)] opacity-30 transition-opacity duration-300 group-hover:opacity-70 sm:w-20" />
            <a
              href={`${socials.github}?tab=repositories`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-md border border-[var(--line)] bg-[var(--card)] px-4 py-2 text-[13px] font-medium text-[var(--muted)] shadow-sm transition-colors hover:bg-[var(--hover)] hover:text-[var(--fg)]"
            >
              See all projects
              <Icon icon="lucide:chevron-right" className="size-3.5" />
            </a>
            <span className="h-px w-12 bg-gradient-to-r from-[var(--fg)] to-transparent opacity-30 transition-opacity duration-300 group-hover:opacity-70 sm:w-20" />
          </div>
        </Shell>
      </div>

      {/* ----------------------------- tech stack --------------------------- */}
      <TechStack groups={skillGroups} />

      {/* --------------------------- github activity ------------------------ */}
      <SectionHeader
        title="GitHub Activity"
        aside={
          heatmap.live ? (
            <span className="flex items-center gap-1.5 font-mono text-[11px] text-[var(--muted)]">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
              </span>
              Live
            </span>
          ) : undefined
        }
      />
      <Shell className="px-6 py-6 sm:px-8">
        {/* Cells size to the column width, so a full-width screen never scrolls;
            below sm the grid keeps a minimum width and scrolls instead. */}
        <div className="onyx-scroll overflow-x-auto pb-2 sm:overflow-visible sm:pb-0">
          <div className="min-w-[560px] sm:min-w-0">
            <div className="mb-1.5 flex justify-between pr-8 font-mono text-[10px] text-[var(--soft)]">
              {monthLabels.map((m, i) => (
                <span key={m + i}>{m}</span>
              ))}
            </div>
            <div className="grid auto-cols-fr grid-flow-col grid-rows-7 gap-[3px]">
              {heatmap.cells.map((lvl, i) =>
                lvl === null ? (
                  <span key={i} className="aspect-square w-full" />
                ) : (
                  <span
                    key={i}
                    className="aspect-square w-full rounded-[2px] bg-[var(--fg)] transition-transform duration-150 hover:scale-125"
                    style={{ opacity: HEAT_OPACITY[lvl] }}
                  />
                ),
              )}
            </div>
            <div className="mt-2.5 flex items-center justify-between font-mono text-[11px] text-[var(--muted)]">
              <span>{heatmap.total} contributions in the last year</span>
              <span className="flex items-center gap-1.5">
                Less
                {HEAT_OPACITY.map((o) => (
                  <span key={o} className="size-[10px] rounded-[2px] bg-[var(--fg)]" style={{ opacity: o }} />
                ))}
                More
              </span>
            </div>
          </div>
        </div>
      </Shell>

      {/* ------------------------------ npm packages ------------------------- */}
      <SectionHeader
        title="npm Packages"
        aside={
          <span className="hidden font-mono text-[10px] tracking-wider text-[var(--soft)] sm:inline">
            {npmTotal > 0
              ? `( ${npmTotal.toLocaleString("en-US")} downloads on npm )`
              : "( published on npm )"}
          </span>
        }
      />
      <Shell>
        {packages.map((pkg, i) => (
          <PackageRow key={pkg.id} pkg={pkg} downloads={npmDownloads[pkg.name]} first={i === 0} />
        ))}
      </Shell>

      {/* --------------------------- scrolled too far ----------------------- */}
      <SectionHeader title="Scrolled Too Far" />
      <Shell className="px-6 py-12 text-center sm:px-8">
        <p className="text-[14px] text-[var(--muted)]">
          If you&apos;ve read this far, you might be interested in what I do.
        </p>
        <a
          href={`mailto:${basics.email}`}
          className="group mt-5 inline-flex items-center gap-2 rounded-lg bg-[var(--fg)] px-5 py-2.5 text-[13px] font-semibold text-[var(--bg)] transition-transform duration-200 hover:-translate-y-0.5"
        >
          Let&apos;s Talk
          <Icon icon="lucide:arrow-right" className="size-3.5 transition-transform duration-200 group-hover:translate-x-1" />
        </a>
      </Shell>

      {/* -------------------------------- quote ----------------------------- */}
      <GapBand />
      <div className="w-full border-y border-[var(--line)]">
        <Shell className="px-8 py-14 text-center">
          <span style={serif} className="text-4xl text-[var(--soft)]">
            &ldquo;
          </span>
          <p style={serif} className="mx-auto -mt-2 max-w-md text-[26px] italic leading-snug">
            {quote}
          </p>
          <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.3em] text-[var(--soft)]">
            — {basics.name}
          </p>
        </Shell>
      </div>

      </>
      )}

      {/* ------------------------------- footer ----------------------------- */}
      <GapBand h="h-5" />
      <div className="w-full border-t border-[var(--line)]">
        <Shell className="border-b-0 px-6 py-8 text-center sm:px-8">
          <p className="text-[13px] text-[var(--muted)]">
            Designed &amp; Developed by <span className="font-semibold text-[var(--fg)]">{basics.name}</span>
          </p>
          <p className="mt-1 font-mono text-[11px] text-[var(--soft)]">
            © {new Date().getFullYear()} All rights reserved.
          </p>
        </Shell>
      </div>
    </div>
  );
};

/* ---------------------------------- blog ----------------------------------- */

const formatDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

function PostList({ items }) {
  return items.map((p, i) => (
    <a
      key={p.slug}
      href={`/blog/${p.slug}`}
      className={cn(
        "group block px-6 py-5 transition-colors duration-200 hover:bg-[var(--hover)] sm:px-8",
        i > 0 && "border-t border-[var(--line)]",
      )}
    >
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-[15px] font-semibold leading-snug">{p.title}</h3>
        <Icon
          icon="lucide:arrow-up-right"
          className="size-3.5 shrink-0 text-[var(--soft)] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--fg)]"
        />
      </div>
      <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--muted)]">{p.description}</p>
      <p className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-[var(--soft)]">
        <span>{formatDate(p.date)}</span>
        <span>{readMinutes(p)} min read</span>
        {p.tags.map((t) => (
          <span key={t}>#{t.toLowerCase().replace(/\s+/g, "-")}</span>
        ))}
      </p>
    </a>
  ));
}

function BlogIndexPage() {
  return (
    <>
      <Shell className="px-6 pb-8 pt-12 sm:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-[var(--soft)]">Engineering notes</p>
        <h1 style={serif} className="mt-3 text-[40px] leading-tight tracking-wide">
          Writing
        </h1>
        <p className="mt-3 max-w-xl text-[14.5px] leading-7 text-[var(--muted)]">
          Write-ups of real production problems I have worked on: payments, PostgreSQL, LLM systems and
          concurrency. Client products are described by pattern, and the code samples are small examples written for
          each post.
        </p>
      </Shell>
      <SectionHeader title={`${posts.length} posts`} />
      <Shell>
        <PostList items={posts} />
      </Shell>
    </>
  );
}

function BlogPostPage({ post }) {
  if (!post) {
    return (
      <Shell className="px-6 py-20 text-center sm:px-8">
        <h1 style={serif} className="text-[34px]">Post not found</h1>
        <a href="/blog" className="mt-4 inline-block text-[14px] text-[var(--muted)] underline underline-offset-4 hover:text-[var(--fg)]">
          See all posts
        </a>
      </Shell>
    );
  }
  const i = posts.indexOf(post);
  const next = posts[(i + 1) % posts.length];
  return (
    <>
      <Shell className="px-6 pb-8 pt-10 sm:px-8">
        <a
          href="/blog"
          className="group inline-flex items-center gap-1.5 font-mono text-[12px] text-[var(--muted)] transition-colors hover:text-[var(--fg)]"
        >
          <Icon icon="lucide:arrow-left" className="size-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
          All posts
        </a>
        <h1 style={serif} className="mt-6 text-[36px] leading-[1.1] tracking-wide sm:text-[42px]">
          {post.title}
        </h1>
        <p className="mt-4 text-[15px] leading-7 text-[var(--muted)]">{post.description}</p>
        <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-[var(--soft)]">
          <span>{basics.name}</span>
          <span>{formatDate(post.date)}</span>
          <span>{readMinutes(post)} min read</span>
          {post.tags.map((t) => (
            <span key={t}>#{t.toLowerCase().replace(/\s+/g, "-")}</span>
          ))}
        </p>
      </Shell>
      <GapBand />
      <Shell className="px-6 pb-12 pt-4 sm:px-8">
        <article className="text-[15.5px] leading-[1.8] text-[var(--muted)]">
          <Markdown source={post.body} />
        </article>
      </Shell>
      <SectionHeader title="Next post" />
      <Shell>
        <PostList items={[next]} />
      </Shell>
    </>
  );
}

/* ------------------------------ project card ------------------------------- */

function ProjectCard({ project: p, index }) {
  return (
    <div
      className={cn(
        "group border-[var(--line)] p-4 transition-colors duration-200 hover:bg-[var(--hover)] sm:p-5",
        index % 2 === 0 && "sm:border-r",
        index > 0 && "border-t",
        index === 1 && "sm:border-t-0",
      )}
    >
      {/* quiet tinted thumb (no loud colours) holding a real screenshot in a browser frame */}
      <div className="relative h-40 overflow-hidden rounded-lg border border-[var(--line)] bg-[linear-gradient(180deg,var(--hover),transparent)]">
        <span className="pointer-events-none absolute -top-3 left-3 select-none text-[7rem] font-black leading-none opacity-[0.06]">
          {p.name[0]}
        </span>
        {p.featured && (
          <div className="absolute -right-9 top-4 z-10 rotate-45 bg-amber-300 px-10 py-1 text-center font-mono text-[9px] font-bold uppercase tracking-wider text-black shadow-md">
            Featured
          </div>
        )}
        <div className="absolute inset-x-5 bottom-0 top-5 overflow-hidden rounded-t-lg bg-white shadow-[0_1px_2px_rgba(0,0,0,0.08),0_8px_24px_rgba(0,0,0,0.12)] transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.02]">
          <div className="flex gap-1 border-b border-neutral-100 px-2.5 py-2">
            <span className="size-1.5 rounded-full bg-neutral-300" />
            <span className="size-1.5 rounded-full bg-neutral-300" />
            <span className="size-1.5 rounded-full bg-neutral-300" />
          </div>
          <img
            src={p.image}
            alt={p.name}
            loading="lazy"
            className="h-full w-full object-cover object-top"
          />
        </div>
      </div>

      {/* name + live */}
      <div className="mt-4 flex items-center justify-between">
        <h3 className="text-[15px] font-semibold">{p.name}</h3>
        {p.live_url && (
          <span className="flex items-center gap-1.5 font-mono text-[11px] text-[var(--muted)]">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
            </span>
            Live
          </span>
        )}
      </div>
      <p className="mt-0.5 font-mono text-[11px] text-[var(--soft)]">{p.tag}</p>
      <p className="mt-2 text-[13px] leading-relaxed text-[var(--muted)] line-clamp-4">{p.description}</p>

      {/* stack + links */}
      <p className="mt-4 text-[10px] font-semibold uppercase tracking-widest text-[var(--soft)]">Stack</p>
      <div className="mt-1.5 flex items-center justify-between gap-3">
        <div className="-ml-2 flex flex-wrap gap-0.5">
          {p.tech.map((t, i) => (
            <span
              key={t}
              className={cn(
                "cursor-default rounded-sm px-2 py-0.5 font-mono text-[11px] text-[var(--muted)] transition-colors duration-300",
                TAG_HOVER[(index + i) % TAG_HOVER.length],
              )}
            >
              #{t}
            </span>
          ))}
        </div>
        <div className="flex shrink-0 items-center gap-2.5 text-[var(--soft)]">
          {p.live_url && (
            <a
              href={p.live_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${p.name} live site`}
              className="transition-all duration-200 hover:-translate-y-0.5 hover:text-[var(--fg)]"
            >
              <Icon icon="lucide:globe" className="size-4" />
            </a>
          )}
          {p.repo_url && (
            <a
              href={p.repo_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${p.name} repository`}
              className="transition-all duration-200 hover:-translate-y-0.5 hover:text-[var(--fg)]"
            >
              <Icon icon="mdi:github" className="size-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- tech stack ------------------------------- */

function TechStack({ groups }) {
  const [active, setActive] = useState("All");
  const tabs = ["All", ...groups.map((g) => g.category)];
  const items =
    active === "All"
      ? groups.flatMap((g) => g.items)
      : groups.find((g) => g.category === active)?.items ?? [];

  return (
    <>
      <SectionHeader
        title="Tech Stack"
        aside={
          <span className="hidden font-mono text-[10px] tracking-wider text-[var(--soft)] sm:inline">
            ( hover to play )
          </span>
        }
      />
      <Shell className="px-6 py-6 sm:px-8">
        <div className="flex flex-wrap gap-1 rounded-lg border border-[var(--line)] bg-[var(--chip)] p-1">
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setActive(t)}
              className={cn(
                "rounded-md px-3 py-1 text-[12px] font-medium transition-colors duration-200",
                active === t
                  ? "bg-[var(--fg)] text-[var(--bg)]"
                  : "text-[var(--muted)] hover:text-[var(--fg)]",
              )}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {items.map((item, i) => (
            <span
              key={item + i}
              className={cn(
                "flex cursor-default items-center gap-1.5 rounded-md border border-[var(--line)] bg-[var(--chip)] px-2.5 py-1.5 font-mono text-[12px] text-[var(--muted)] transition-all duration-200",
                "hover:-translate-y-1 hover:border-[var(--fg)] hover:bg-[var(--fg)] hover:text-[var(--bg)]",
                i % 2 === 0 ? "hover:rotate-2" : "hover:-rotate-2",
              )}
            >
              <span className="size-1 rounded-full bg-current opacity-60" />
              {item}
            </span>
          ))}
        </div>
      </Shell>
    </>
  );
}

export default OnyxPortfolio;
