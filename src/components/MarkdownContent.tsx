import { Fragment, type ReactNode } from "react";

interface MarkdownContentProps {
  content: string;
  className?: string;
}

function isSafeUrl(url: string): boolean {
  return /^(https?:\/\/|\/)/i.test(url.trim());
}

function isTableSeparator(line: string | undefined): boolean {
  if (!line) return false;
  return /^\s*\|?(\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?\s*$/.test(line) ||
    /^\s*\|\s*:?-{3,}:?\s*\|\s*$/.test(line);
}

function parseTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function parseAlignment(sep: string): "left" | "center" | "right" {
  const s = sep.trim();
  if (s.startsWith(":") && s.endsWith(":")) return "center";
  if (s.endsWith(":")) return "right";
  return "left";
}

/** Parses inline markdown: links, bold, italic, and inline code into React nodes. */
function renderInline(text: string): ReactNode[] {
  const pattern = /(\[[^\]]+\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  const parts = text.split(pattern);

  return parts.map((part, idx) => {
    if (!part) return null;

    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code
          key={idx}
          className="rounded border border-ink/30 bg-lilac/60 px-1.5 py-0.5 font-mono text-[0.85em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong key={idx} className="font-bold">
          {renderInline(part.slice(2, -2))}
        </strong>
      );
    }

    if (part.startsWith("*") && part.endsWith("*") && part.length >= 2) {
      return (
        <em key={idx} className="italic">
          {renderInline(part.slice(1, -1))}
        </em>
      );
    }

    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      if (isSafeUrl(href)) {
        return (
          <a
            key={idx}
            href={href.trim()}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-flame underline underline-offset-4 transition hover:opacity-80"
          >
            {label}
          </a>
        );
      }
      return <Fragment key={idx}>{label}</Fragment>;
    }

    return <Fragment key={idx}>{part}</Fragment>;
  });
}

/** Lightweight, XSS-safe Markdown renderer returning React elements. */
export function MarkdownContent({ content, className = "" }: MarkdownContentProps) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i++;
      continue;
    }

    // Fenced code block
    if (line.trim().startsWith("```")) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      blocks.push(
        <pre
          key={blocks.length}
          className="overflow-x-auto rounded-xl border border-ink/30 bg-lilac/70 p-3 font-mono text-xs leading-relaxed"
        >
          <code>{codeLines.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    // Headings (#, ##, ###)
    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      const cls =
        level === 1
          ? "font-display text-xl font-extrabold"
          : level === 2
            ? "font-display text-lg font-bold"
            : "font-display text-base font-bold";
      blocks.push(
        <h4 key={blocks.length} className={cls}>
          {renderInline(text)}
        </h4>,
      );
      i++;
      continue;
    }

    // Blockquote
    if (line.trim().startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push(
        <blockquote
          key={blocks.length}
          className="border-l-2 border-flame pl-3 italic opacity-85"
        >
          {renderInline(quoteLines.join(" "))}
        </blockquote>,
      );
      continue;
    }

    // Unordered list
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul key={blocks.length} className="grid list-disc gap-1 pl-5">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ""));
        i++;
      }
      blocks.push(
        <ol key={blocks.length} className="grid list-decimal gap-1 pl-5">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    // GFM Table
    if (line.includes("|") && isTableSeparator(lines[i + 1])) {
      const headers = parseTableRow(line);
      const alignments = parseTableRow(lines[i + 1]).map(parseAlignment);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes("|")) {
        rows.push(parseTableRow(lines[i]));
        i++;
      }
      blocks.push(
        <div key={blocks.length} className="overflow-x-auto rounded-xl border border-ink/50">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-ink/50 bg-sun/60">
              <tr>
                {headers.map((h, idx) => (
                  <th
                    key={idx}
                    style={{ textAlign: alignments[idx] ?? "left" }}
                    className="px-3 py-2 font-display font-bold"
                  >
                    {renderInline(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/25">
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className="transition-colors hover:bg-sun/30">
                  {headers.map((_, cIdx) => (
                    <td
                      key={cIdx}
                      style={{ textAlign: alignments[cIdx] ?? "left" }}
                      className="px-3 py-2"
                    >
                      {renderInline(row[cIdx] ?? "")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    // Paragraph (collect consecutive non-special lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith("```") &&
      !(lines[i].includes("|") && isTableSeparator(lines[i + 1])) &&
      !/^(#{1,3})\s+/.test(lines[i]) &&
      !lines[i].trim().startsWith("> ") &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i])
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    blocks.push(
      <p key={blocks.length} className="leading-relaxed">
        {renderInline(paraLines.join(" "))}
      </p>,
    );
  }

  return <div className={`grid gap-3 opacity-90 ${className}`}>{blocks}</div>;
}
