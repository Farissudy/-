/*
Noir Romance / Glassmorphism
- Dark wine background + soft pink hearts
- Big rounded glass cards
- Cinematic gradient + subtle noise
*/

export function HeartBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Base gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(1200px_800px_at_80%_10%,oklch(0.52_0.22_10/30%),transparent_60%),radial-gradient(900px_700px_at_10%_20%,oklch(0.34_0.14_350/35%),transparent_55%),radial-gradient(900px_700px_at_70%_85%,oklch(0.45_0.12_20/25%),transparent_60%),linear-gradient(180deg,oklch(0.14_0.03_353),oklch(0.11_0.03_353))]" />

      {/* Soft noise */}
      <div
        className="absolute inset-0 opacity-[0.13] mix-blend-overlay"
        style={{
          backgroundImage:
            "url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22160%22 height=%22160%22%3E%3Cfilter id=%22n%22 x=%220%22 y=%220%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%222%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22160%22 height=%22160%22 filter=%22url(%23n)%22 opacity=%220.35%22/%3E%3C/svg%3E')",
        }}
      />

      {/* Floating hearts */}
      <div className="absolute inset-0">
        {Array.from({ length: 18 }).map((_, i) => {
          const left = (i * 37) % 100;
          const size = 10 + ((i * 7) % 18);
          const delay = (i * 0.7) % 8;
          const dur = 10 + ((i * 3) % 10);
          const opacity = 0.12 + ((i % 6) * 0.03);
          return (
            <span
              key={i}
              className="absolute bottom-[-20%] text-primary"
              style={{
                left: `${left}%`,
                fontSize: `${size}px`,
                opacity,
                animation: `floatUp ${dur}s linear ${delay}s infinite`,
                filter: "drop-shadow(0 10px 14px oklch(0.72 0.19 12 / 0.15))",
              }}
            >
              ♥
            </span>
          );
        })}
      </div>

      <style>{`
        @keyframes floatUp {
          0% { transform: translateY(0) translateX(0) scale(1); }
          50% { transform: translateY(-65vh) translateX(12px) scale(1.05); }
          100% { transform: translateY(-120vh) translateX(-10px) scale(0.95); }
        }
      `}</style>
    </div>
  );
}
