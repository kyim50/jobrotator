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
            <g transform="rotate(-30 16 16)" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round">
              <path d="M6.6 12.58A10 10 0 0 1 25.4 12.58" />
              <path d="M25.4 19.42A10 10 0 0 1 6.6 19.42" />
            </g>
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
