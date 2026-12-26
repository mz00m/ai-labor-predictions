import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactNode } from "react";
import Compass from "@/components/Compass";
import { cardSize } from "../share-metadata";

// Local assets keep card rendering independent of a font CDN or a running site.
const dir = join(process.cwd(), "src/lib/social/fonts");
const fonts = [
  { name: "Newsreader", weight: 700, style: "normal", data: readFileSync(join(dir, "newsreader-latin-700-normal.woff")) },
  { name: "Newsreader", weight: 700, style: "italic", data: readFileSync(join(dir, "newsreader-latin-700-italic.woff")) },
  { name: "Jakarta", weight: 700, style: "normal", data: readFileSync(join(dir, "plus-jakarta-sans-latin-700-normal.woff")) },
] as const;
const wordmark = readFileSync(join(process.cwd(), "public/jobsdata-wordmark.svg")).toString("base64");
const ink = "#181933";
const blue = "#4231ED";

// A still interpretation of the homepage wave, without axes or implied values.
function Wave({ offset }: { offset: number }) {
  return (
    <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", left: 0, top: offset }}>
      <defs>
        <linearGradient id="wave" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#3415e9" />
          <stop offset="31%" stopColor="#7954fb" />
          <stop offset="57%" stopColor="#438bbd" />
          <stop offset="78%" stopColor="#bb78ca" />
          <stop offset="100%" stopColor="#ff5235" />
        </linearGradient>
      </defs>
      {Array.from({ length: 32 }, (_, i) => {
        const t = i / 31;
        const d = `M-40 ${469 + 175*t} C356 ${448 + 232*t}, 515 ${766 - 289*t}, 847 ${549 + 64*t} S1200 ${379 + 198*t}, 1350 ${327 + 243*t}`;
        return <path key={i} d={d} stroke="url(#wave)" strokeWidth={2.55} fill="none" />;
      })}
    </svg>
  );
}

export function cardImage(section: string, children: ReactNode, { isPrivate = false, waveOffset = 0 } = {}) {
  return new ImageResponse(
    <div style={{
      ...cardSize, display: "flex", flexDirection: "column", background: "#fbfaf6",
      color: ink, padding: "54px 76px", fontFamily: "Jakarta", fontWeight: 700,
    }}>
      <Wave offset={waveOffset} />
      <div style={{ display: "flex", alignItems: "center", height: 66 }}>
        <Compass size={62} />
        {/* The outlined wordmark is identical to the one in the site header. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="" width={276} height={65} style={{ marginLeft: 11 }} src={"data:image/svg+xml;base64," + wordmark} />
        {section && <div style={{ display: "flex", marginLeft: "auto", color: blue, fontSize: 30, letterSpacing: -.8 }}>{section}</div>}
      </div>
      {children}
    </div>,
    {
      ...cardSize,
      fonts: [...fonts],
      headers: isPrivate
        ? { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" }
        : { "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400" },
    },
  );
}

type Cover = { title: string; section: string; note?: string };

// Balance the lines before rasterizing. A long occupation can use three lines.
function headline(title: string, hasNote: boolean) {
  if (title === "What does AI mean for your career?") return { lines: ["What does AI mean", "for your career?"], size: 109 };
  const words = title.split(/\s+/);
  const units = (line: string) => [...line].reduce((n, ch) =>
    n + (/[iljtfI.,’ ]/.test(ch) ? .29 : /[mwMW]/.test(ch) ? .86 : /[A-Z]/.test(ch) ? .69 : .51), 0);
  const width = units(title);
  const count = Math.min(words.length, width > 23 ? 3 : width > 8.1 ? 2 : 1);
  const lines: string[] = [];
  while (lines.length + 1 < count) {
    const goal = units(words.join(" ")) / (count - lines.length);
    let cut = 1;
    while (cut < words.length - (count - lines.length - 1) &&
      Math.abs(units(words.slice(0, cut + 1).join(" ")) - goal) < Math.abs(units(words.slice(0, cut).join(" ")) - goal)) cut++;
    lines.push(words.splice(0, cut).join(" "));
  }
  lines.push(words.join(" "));
  const size = Math.floor(Math.min(139, 1010 / Math.max(...lines.map(units)), (hasNote ? 228 : 287) / count));
  return { lines, size };
}

export function shareCard({ title, section, note }: Cover, isPrivate = false) {
  const { lines, size } = headline(title, !!note);
  return cardImage(section, (
    <div style={{ display: "flex", height: 342, flexDirection: "column", justifyContent: "center", alignItems: "flex-start", paddingTop: 24 }}>
      {lines.map((line, i) => {
        const emphasis = i === lines.length - 1 && i > 0;
        return <div key={i} style={{
          display: "flex", whiteSpace: "nowrap", fontFamily: "Newsreader", fontSize: size, lineHeight: 1,
          letterSpacing: -size * .042, color: emphasis ? blue : ink, fontStyle: emphasis ? "italic" : "normal",
        }}>{line}</div>;
      })}
      {note && <div style={{ display: "flex", fontSize: note.length > 58 ? 25 : 31, color: "#393959", marginTop: 10 }}>{note}</div>}
    </div>
  ), { isPrivate });
}
