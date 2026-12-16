import { jobs } from "@/data/jobs";
import { formatSalary } from "@/lib/format";
import { loadOgFonts, og, ogSize, renderOg } from "@/lib/og";

export const alt = "Job Rotator job board: find your next role";
export const size = ogSize;
export const contentType = "image/png";

// Read once at build time so the image is statically generated.
const fonts = await loadOgFonts();

const PICKS = ["frontend-developer-northpoint", "rpn-float-pool-riverbend", "site-supervisor-rotational-keystone", "front-desk-agent-lumen-pine"];

export default function Image() {
  const rows = PICKS.map((id) => jobs.find((j) => j.id === id)!);
  return renderOg({
    fonts,
    eyebrow: "Job board",
    headline: "Find your next role.",
    subline: "Search roles across Ontario, save the ones you like and apply in a few minutes.",
    cta: "Browse jobs",
    visual: (
      <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: 24, width: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#ffffff", border: `1.5px solid ${og.LINE}`, borderRadius: 999, padding: "12px 20px", fontSize: 18, color: og.SOFT }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={og.SOFT} strokeWidth="2.2" strokeLinecap="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          Title, company or keyword
        </div>
        {rows.map((job, i) => (
          <div
            key={job.id}
            style={{
              display: "flex",
              flexDirection: "column",
              background: "#ffffff",
              borderRadius: 22,
              padding: "16px 20px",
              border: i === 0 ? `2px solid ${og.INK}` : `1.5px solid ${og.LINE}`,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: -0.6 }}>{job.title}</div>
              {i === 0 && <div style={{ display: "flex", width: 12, height: 12, borderRadius: 12, background: og.ACCENT }} />}
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 6, fontSize: 16, color: og.SOFT }}>
              <span>{job.location}</span>
              <span>·</span>
              <span>{job.type}</span>
              <span>·</span>
              <span style={{ color: og.INK, fontWeight: 500 }}>{formatSalary(job.salary)}</span>
            </div>
          </div>
        ))}
      </div>
    ),
  });
}
