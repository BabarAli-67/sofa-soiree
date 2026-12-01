import { Fragment, type ReactNode } from "react";

/**
 * A deliberately tiny, safe Markdown subset for chat replies:
 * paragraphs, line breaks, bullet / numbered lists, **bold**, _italic_ and
 * [links](https://…). Builds React nodes — never injects HTML.
 */

const INLINE = /(\*\*[^*\n]+\*\*|\[[^\]\n]+\]\([^)\s]+\)|(?<![\w*])_[^_\n]+_(?![\w])|(?<![\w*])\*[^*\s][^*\n]*\*(?![\w*])|https?:\/\/[^\s)]+)/g;
const LIST = /^\s*(?:[-*•]|\d+[.)])\s+/;

function safeHref(href: string) {
  return /^(https?:|tel:|mailto:|#)/i.test(href) ? href : null;
}

function Link({ href, children }: { href: string; children: ReactNode }) {
  const external = /^https?:/i.test(href);
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="font-semibold text-gold-300 underline decoration-gold-300/40 underline-offset-[3px] hover:decoration-gold-300"
    >
      {children}
    </a>
  );
}

function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const m of text.matchAll(INLINE)) {
    const start = m.index ?? 0;
    if (start > last) out.push(text.slice(last, start));
    const tok = m[0];
    const key = `${keyBase}-${i++}`;
    if (tok.startsWith("**")) {
      out.push(
        <strong key={key} className="font-semibold text-bone-50">
          {tok.slice(2, -2)}
        </strong>,
      );
    } else if (tok.startsWith("[")) {
      const [, label, href] = tok.match(/^\[([^\]]+)\]\(([^)]+)\)$/) ?? [];
      const safe = href ? safeHref(href) : null;
      out.push(safe ? <Link key={key} href={safe}>{label}</Link> : label);
    } else if (tok.startsWith("http")) {
      out.push(
        <Link key={key} href={tok}>
          {tok.replace(/^https?:\/\/(www\.)?/, "").slice(0, 32)}
          {tok.length > 40 ? "…" : ""}
        </Link>,
      );
    } else {
      out.push(<em key={key}>{tok.slice(1, -1)}</em>);
    }
    last = start + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function RichText({ text }: { text: string }) {
  const blocks = text.replace(/\r/g, "").trim().split(/\n{2,}/);
  return (
    <>
      {blocks.map((block, bi) => {
        const lines = block.split("\n");
        const groups: { list: boolean; ordered: boolean; lines: string[] }[] = [];
        for (const line of lines) {
          const isList = LIST.test(line);
          const ordered = /^\s*\d+[.)]\s/.test(line);
          const g = groups[groups.length - 1];
          if (g && g.list === isList && (!isList || g.ordered === ordered)) g.lines.push(line);
          else groups.push({ list: isList, ordered, lines: [line] });
        }
        return (
          <Fragment key={bi}>
            {groups.map((g, gi) => {
              const key = `${bi}-${gi}`;
              if (g.list) {
                const Tag = g.ordered ? "ol" : "ul";
                return (
                  <Tag key={key} className={`my-1.5 space-y-1 pl-5 first:mt-0 last:mb-0 ${g.ordered ? "list-decimal" : "list-disc marker:text-gold-400"}`}>
                    {g.lines.map((l, li) => (
                      <li key={li}>{inline(l.replace(LIST, ""), `${key}-${li}`)}</li>
                    ))}
                  </Tag>
                );
              }
              return (
                <p key={key} className="my-1.5 first:mt-0 last:mb-0">
                  {g.lines.map((l, li) => (
                    <Fragment key={li}>
                      {li > 0 ? <br /> : null}
                      {inline(l, `${key}-${li}`)}
                    </Fragment>
                  ))}
                </p>
              );
            })}
          </Fragment>
        );
      })}
    </>
  );
}

export function plainText(md: string) {
  return md
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*|__|(?<!\w)[_*](?!\s)|(?<!\s)[_*](?!\w)/g, "")
    .replace(LIST, "")
    .trim();
}
