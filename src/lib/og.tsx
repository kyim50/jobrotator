import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

/** Shared Open Graph card: ink background, the rotation mark, a headline. */
export function renderOg(headline: string, kicker: string) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#111111",
          color: "#FFFFFF",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -160,
            bottom: -220,
            width: 720,
            height: 720,
            borderRadius: 720,
            background: "radial-gradient(closest-side, rgba(216,210,203,0.22), rgba(216,210,203,0))",
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="72" height="72" viewBox="0 0 32 32" fill="none">
            <path d="M6.15 14.26A10 10 0 0 1 25.85 14.26" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
            <path d="M22.9 13.4 26.3 17.2 29.1 12.9" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M25.85 17.74A10 10 0 0 1 6.15 17.74" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="4" strokeLinecap="round" />
            <path d="M9.1 18.6 5.7 14.8 2.9 19.1" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{ fontSize: 44, fontWeight: 700, letterSpacing: -1 }}>Job Rotator</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 30, color: "#BDB6AE", fontWeight: 500 }}>{kicker}</div>
          <div style={{ fontSize: 84, fontWeight: 500, lineHeight: 1, letterSpacing: -3.5, maxWidth: 960 }}>
            {headline}
          </div>
        </div>
      </div>
    ),
    ogSize,
  );
}
