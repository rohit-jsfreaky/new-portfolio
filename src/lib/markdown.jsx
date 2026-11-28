// A small Markdown renderer for the blog posts in src/data/posts.js.
// Supports what the posts use: ## / ### headings, paragraphs, - and 1. lists,
// ``` code fences, and inline `code`, **bold** and [links](url).
// shortcut: no tables, images or nested lists; add a real parser if posts ever need them.

const slugify = (text) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const INLINE = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;

function inline(text, keyPrefix) {
  return text.split(INLINE).map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={key} className="rounded border border-[var(--line)] bg-[var(--chip)] px-1 py-px font-mono text-[0.86em] text-[var(--fg)]">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={key} className="font-semibold text-[var(--fg)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      return (
        <a key={key} href={link[2]} className="text-[var(--fg)] underline decoration-[var(--soft)] underline-offset-4 hover:decoration-[var(--fg)]">
          {link[1]}
        </a>
      );
    }
    return part;
  });
}

function toBlocks(source) {
  const lines = source.replace(/^\n+|\n+$/g, "").split("\n");
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith("```")) {
      const lang = line.slice(3).trim();
      const code = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith("```")) code.push(lines[i++]);
      blocks.push({ type: "code", lang, text: code.join("\n") });
      i += 1;
    } else if (/^#{2,3} /.test(line)) {
      blocks.push({ type: line.startsWith("### ") ? "h3" : "h2", text: line.replace(/^#{2,3} /, "") });
      i += 1;
    } else if (/^(- |\d+\. )/.test(line)) {
      const ordered = /^\d+\. /.test(line);
      const items = [];
      while (i < lines.length && /^(- |\d+\. )/.test(lines[i])) items.push(lines[i++].replace(/^(- |\d+\. )/, ""));
      blocks.push({ type: ordered ? "ol" : "ul", items });
    } else if (line.trim() === "") {
      i += 1;
    } else {
      const para = [];
      while (i < lines.length && lines[i].trim() !== "" && !/^(```|#{2,3} |- |\d+\. )/.test(lines[i])) para.push(lines[i++]);
      blocks.push({ type: "p", text: para.join(" ") });
    }
  }
  return blocks;
}

export function Markdown({ source }) {
  return toBlocks(source).map((b, i) => {
    const key = `b${i}`;
    switch (b.type) {
      case "h2":
        return (
          <h2 key={key} id={slugify(b.text)} style={{ fontFamily: '"Instrument Serif", Georgia, serif' }} className="mt-10 scroll-mt-20 text-[28px] leading-tight tracking-wide text-[var(--fg)]">
            {b.text}
          </h2>
        );
      case "h3":
        return (
          <h3 key={key} className="mt-7 text-[16px] font-semibold text-[var(--fg)]">
            {b.text}
          </h3>
        );
      case "code":
        return (
          <pre key={key} className="onyx-scroll mt-5 overflow-x-auto rounded-lg border border-[var(--line)] bg-[var(--card)] p-4 font-mono text-[12.5px] leading-relaxed text-[var(--fg)]">
            {b.lang && <span className="mb-2 block font-mono text-[10px] uppercase tracking-wider text-[var(--soft)]">{b.lang}</span>}
            <code>{b.text}</code>
          </pre>
        );
      case "ul":
      case "ol": {
        const List = b.type;
        return (
          <List key={key} className={b.type === "ol" ? "mt-4 list-decimal space-y-2 pl-5" : "mt-4 space-y-2"}>
            {b.items.map((item, j) => (
              <li key={j} className={b.type === "ul" ? "flex gap-3" : "pl-1"}>
                {b.type === "ul" && <span className="mt-[11px] size-1 shrink-0 rounded-full bg-[var(--soft)]" />}
                <span>{inline(item, `${key}-${j}`)}</span>
              </li>
            ))}
          </List>
        );
      }
      default:
        return (
          <p key={key} className="mt-4">
            {inline(b.text, key)}
          </p>
        );
    }
  });
}
