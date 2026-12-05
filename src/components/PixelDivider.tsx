/**
 * Procedural pixel-scatter blueprint divider inspired by trysoup.dev's section transitions.
 * Pure deterministic inline SVG — 0 external requests, instant paint, adapts to light & dark.
 */
const PIXELS: Array<[number, number, number, 'accent' | 'muted']> = [
  [42, 4, 0.28, 'muted'], [56, 12, 0.35, 'muted'], [78, 8, 0.22, 'muted'],
  [104, 15, 0.45, 'muted'], [128, 6, 0.25, 'muted'], [152, 18, 0.32, 'muted'],
  [178, 10, 0.4, 'muted'], [205, 4, 0.55, 'accent'], [220, 14, 0.38, 'muted'],
  [244, 8, 0.65, 'accent'], [262, 18, 0.42, 'muted'], [286, 6, 0.35, 'muted'],
  [304, 12, 0.72, 'accent'], [326, 4, 0.48, 'muted'], [344, 16, 0.85, 'accent'],
  [368, 9, 0.52, 'muted'], [392, 14, 0.75, 'accent'], [414, 5, 0.44, 'muted'],
  [436, 11, 0.9, 'accent'], [454, 18, 0.55, 'muted'], [478, 7, 0.68, 'accent'],
  [502, 14, 0.46, 'muted'], [524, 6, 0.82, 'accent'], [546, 16, 0.4, 'muted'],
  [570, 9, 0.62, 'accent'], [594, 14, 0.36, 'muted'], [618, 5, 0.48, 'muted'],
  [642, 17, 0.52, 'accent'], [668, 10, 0.34, 'muted'], [694, 6, 0.42, 'muted'],
  [720, 14, 0.3, 'muted'], [748, 8, 0.24, 'muted'], [776, 15, 0.2, 'muted'],
];

export function PixelDivider({ label }: { label?: string }) {
  return (
    <div class="pixel-divider" aria-hidden="true">
      <div class="pixel-divider-track">
        <span class="crosshair">+</span>
        <div class="pixel-divider-line" />
        <svg
          class="pixel-scatter-svg"
          viewBox="0 0 820 24"
          preserveAspectRatio="xMidYMid slice"
          shape-rendering="crispEdges"
        >
          {PIXELS.map(([x, y, opacity, tone], idx) => (
            <rect
              key={idx}
              x={x}
              y={y}
              width="4"
              height="4"
              opacity={opacity}
              fill={tone === 'accent' ? 'var(--accent)' : 'var(--ink-faint)'}
            />
          ))}
        </svg>
        <div class="pixel-divider-line" />
        <span class="crosshair">+</span>
      </div>
      {label && <span class="pixel-divider-label">{label}</span>}
    </div>
  );
}
