import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactNode } from "react";

export const ogSize = { width: 1200, height: 630 };

const INK = "#111111";
const SOFT = "#545454";
const LINE = "#e6e3df";
const SURFACE = "#f4f3f1";
const ACCENT = "#e9b43c";

function font(weight: 400 | 500 | 600) {
  return readFile(
    join(process.cwd(), `node_modules/@fontsource/inter-tight/files/inter-tight-latin-${weight}-normal.woff`),
  );
}

export type OgFonts = Awaited<ReturnType<typeof loadOgFonts>>;

/**
 * Call at module top level in an opengraph-image file, so the read happens
 * once at build time and the image stays statically generated.
 */
export async function loadOgFonts() {
  const [regular, medium, semibold] = await Promise.all([font(400), font(500), font(600)]);
  return [
    { name: "Inter Tight", data: regular, weight: 400 as const, style: "normal" as const },
    { name: "Inter Tight", data: medium, weight: 500 as const, style: "normal" as const },
    { name: "Inter Tight", data: semibold, weight: 600 as const, style: "normal" as const },
  ];
}

/** A local photo as a data URL, so the renderer needs no network. */
export async function photo(file: string) {
  const data = await readFile(join(process.cwd(), "src/assets", file));
  return `data:image/jpeg;base64,${data.toString("base64")}`;
}

function Mark({ size, color = INK }: { size: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <g transform="rotate(-30 16 16)" stroke={color} strokeWidth="3.4" strokeLinecap="round">
        <path d="M6.6 12.58A10 10 0 0 1 25.4 12.58" />
        <path d="M25.4 19.42A10 10 0 0 1 6.6 19.42" />
      </g>
    </svg>
  );
}

export function Chip({ title, company, faded }: { title: string; company: string; faded?: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "8px 20px 8px 8px",
        borderRadius: 999,
        background: faded ? "rgba(255,255,255,0.72)" : "rgba(255,255,255,0.95)",
        boxShadow: "0 10px 30px -12px rgba(0,0,0,0.35)",
      }}
    >
      <div style={{ display: "flex", width: 40, height: 40, borderRadius: 40, background: INK, alignItems: "center", justifyContent: "center" }}>
        <Mark size={20} color="#ffffff" />
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 19, fontWeight: 600, color: INK, letterSpacing: -0.3 }}>{title}</div>
        <div style={{ fontSize: 15, color: SOFT }}>{company}</div>
      </div>
    </div>
  );
}

/**
 * Shared link-preview layout, matching the site: white page, Inter Tight
 * headline on the left, a rounded visual card on the right.
 */
export function renderOg({
  fonts,
  eyebrow,
  headline,
  subline,
  cta,
  visual,
}: {
  fonts: OgFonts;
  eyebrow: string;
  headline: string;
  subline: string;
  cta: string;
  visual: ReactNode;
}) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#ffffff", padding: 48, fontFamily: "Inter Tight", color: INK }}>
        {/* Left: brand and message */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 560, paddingRight: 36, paddingTop: 8, paddingBottom: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Mark size={38} />
            <div style={{ fontSize: 30, fontWeight: 500, letterSpacing: -1 }}>Job Rotator</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex" }}>
              <div style={{ display: "flex", fontSize: 18, color: SOFT, border: `1.5px solid ${LINE}`, borderRadius: 999, padding: "6px 16px" }}>
                {eyebrow}
              </div>
            </div>
            <div style={{ fontSize: 70, fontWeight: 500, lineHeight: 1.02, letterSpacing: -3.2, marginTop: 22 }}>{headline}</div>
            <div style={{ fontSize: 24, color: SOFT, lineHeight: 1.4, marginTop: 20, maxWidth: 470 }}>{subline}</div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, background: INK, color: "#ffffff", fontSize: 20, fontWeight: 500, borderRadius: 999, padding: "12px 24px" }}>
              {cta}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 17 17 7M7 7h10v10" />
              </svg>
            </div>
            <div style={{ fontSize: 19, color: SOFT }}>jobrotator.vercel.app</div>
          </div>
        </div>

        {/* Right: visual card */}
        <div style={{ display: "flex", flex: 1, position: "relative", borderRadius: 36, overflow: "hidden", background: SURFACE }}>
          {visual}
        </div>
      </div>
    ),
    { ...ogSize, fonts },
  );
}

export const og = { INK, SOFT, LINE, SURFACE, ACCENT };
