import { Chip, loadOgFonts, ogSize, photo, renderOg } from "@/lib/og";

export const alt = "Job Rotator: Connecting Talent with Opportunity";
export const size = ogSize;
export const contentType = "image/png";

// Read once at build time so the image is statically generated.
const fonts = await loadOgFonts();
const heroPhoto = await photo("interview.jpg");

export default function Image() {
  return renderOg({
    fonts,
    eyebrow: "Recruitment  /  Placement  /  Workforce rotation",
    headline: "Connecting Talent with Opportunity.",
    subline: "Find work that fits your life, or the people who will move your business forward.",
    cta: "Find a Job",
    visual: (
      <>
        <img src={heroPhoto} alt="" width={544} height={534} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "42% 30%" }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", background: "linear-gradient(0deg, rgba(28,25,22,0.55) 0%, rgba(28,25,22,0) 50%)" }} />
        <div style={{ position: "absolute", top: 22, left: 22, display: "flex", alignItems: "center", gap: 10, background: "rgba(255,255,255,0.94)", borderRadius: 999, padding: "6px 16px 6px 6px", fontSize: 17, fontWeight: 500 }}>
          <div style={{ display: "flex", border: "1.5px solid #cdc9c3", borderRadius: 999, padding: "3px 12px", fontSize: 14, color: "#545454" }}>Now hiring</div>
          Browse roles
        </div>
        <div style={{ position: "absolute", left: 22, right: 22, bottom: 22, display: "flex", flexDirection: "column", gap: 10 }}>
          <Chip title="Front-End Developer" company="Northpoint Digital" faded />
          <Chip title="Line Cook, Seasonal Rotation" company="Lumen & Pine Hotels" />
        </div>
      </>
    ),
  });
}
