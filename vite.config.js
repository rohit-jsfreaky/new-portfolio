import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { posts } from "./src/data/posts.js";

const SITE = "https://www.rohitbuilds.tech";

const escapeHtml = (text) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Swap the home page's title, description, canonical and social tags for a page's own. */
function withMeta(html, { title, description, path, image, type, jsonLd }) {
  const url = `${SITE}${path}`;
  const t = escapeHtml(title);
  const d = escapeHtml(description);
  const set = (pattern, value) => {
    if (!pattern.test(html)) throw new Error(`blog pages: no match for ${pattern} in dist/index.html`);
    html = html.replace(pattern, value);
  };
  set(/<title>[^<]*<\/title>/, `<title>${t}</title>`);
  set(/(<meta name="description" content=")[^"]*/, `$1${d}`);
  set(/(<link rel="canonical" href=")[^"]*/, `$1${url}`);
  set(/(<meta property="og:type" content=")[^"]*/, `$1${type}`);
  set(/(<meta property="og:url" content=")[^"]*/, `$1${url}`);
  set(/(<meta property="og:title" content=")[^"]*/, `$1${t}`);
  set(/(<meta property="og:description" content=")[^"]*/, `$1${d}`);
  set(/(<meta property="og:image" content=")[^"]*/, `$1${SITE}${image}`);
  set(/(<meta property="og:image:alt" content=")[^"]*/, `$1${t}`);
  set(/(<meta name="twitter:title" content=")[^"]*/, `$1${t}`);
  set(/(<meta name="twitter:description" content=")[^"]*/, `$1${d}`);
  set(/(<meta name="twitter:image" content=")[^"]*/, `$1${SITE}${image}`);
  if (jsonLd) html = html.replace("</head>", `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>\n  </head>`);
  return html;
}

/**
 * The site is a single-page app, so without this every blog URL would share the home page's
 * <head>. After the build, write dist/blog/index.html and dist/blog/<slug>/index.html with each
 * page's own meta tags (Vercel serves them as static files), and regenerate the sitemap.
 */
function blogPages() {
  return {
    name: "blog-pages",
    apply: "build",
    closeBundle() {
      const dist = resolve(import.meta.dirname, "dist");
      const shell = readFileSync(resolve(dist, "index.html"), "utf8");
      // Both /x.html (Vercel cleanUrls serves it at /x) and /x/index.html (any static host).
      const write = (path, html) => {
        mkdirSync(resolve(dist, `.${path}`), { recursive: true });
        writeFileSync(resolve(dist, `.${path}`, "index.html"), html);
        writeFileSync(resolve(dist, `.${path}.html`), html);
      };

      write(
        "/blog",
        withMeta(shell, {
          title: "Writing · Rohit Kumar Kashyap",
          description:
            "Engineering notes from real production work: payments, PostgreSQL, LLM systems and concurrency.",
          path: "/blog",
          image: "/og.png",
          type: "website",
        }),
      );

      for (const post of posts) {
        write(
          `/blog/${post.slug}`,
          withMeta(shell, {
            title: `${post.title} · Rohit Kumar Kashyap`,
            description: post.description,
            path: `/blog/${post.slug}`,
            image: `/og/${post.slug}.png`,
            type: "article",
            jsonLd: {
              "@context": "https://schema.org",
              "@type": "BlogPosting",
              headline: post.title,
              description: post.description,
              datePublished: post.date,
              image: `${SITE}/og/${post.slug}.png`,
              url: `${SITE}/blog/${post.slug}`,
              author: { "@type": "Person", name: "Rohit Kumar Kashyap", url: `${SITE}/` },
              keywords: post.tags.join(", "),
            },
          }),
        );
      }

      const today = new Date().toISOString().slice(0, 10);
      const urls = [
        { loc: `${SITE}/`, lastmod: today, priority: "1.00" },
        { loc: `${SITE}/blog`, lastmod: today, priority: "0.80" },
        ...posts.map((p) => ({ loc: `${SITE}/blog/${p.slug}`, lastmod: p.date, priority: "0.70" })),
      ];
      writeFileSync(
        resolve(dist, "sitemap.xml"),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
          .map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <priority>${u.priority}</priority>\n  </url>`)
          .join("\n")}\n</urlset>\n`,
      );
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [tailwindcss(), react(), blogPages()],
});
