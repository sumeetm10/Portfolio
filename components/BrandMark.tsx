// =============================================================
// BrandMark — the red "SS" monogram, as plain JSX for next/og
// ImageResponse. Shared by app/icon.tsx and app/apple-icon.tsx
// so every icon (Google results, browser tab, home screen)
// matches public/favicon.svg.
// =============================================================

export default function BrandMark({ size }: { size: number }) {
  const radius = Math.round(size * 0.22);
  return (
    <div
      style={{
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#050507",
        borderRadius: radius,
        border: `${Math.max(2, Math.round(size / 40))}px solid rgba(239,68,68,0.6)`,
        color: "#ef4444",
        fontSize: Math.round(size * 0.46),
        fontWeight: 700,
        letterSpacing: "-0.02em",
        fontFamily: "monospace",
      }}
    >
      SS
    </div>
  );
}
