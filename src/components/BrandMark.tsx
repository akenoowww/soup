export function BrandMark({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      shape-rendering="crispEdges"
      class="brand-mark-svg"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="24" height="24" fill="var(--accent)" />
      <rect x="0" y="0" width="24" height="2" fill="rgba(255, 224, 206, 0.38)" />
      <rect x="0" y="22" width="24" height="2" fill="var(--accent-lip)" />
      <rect x="5" y="5" width="4" height="4" fill="#ffffff" />
      <rect x="10" y="5" width="4" height="4" fill="#ffffff" opacity="0.38" />
      <rect x="15" y="5" width="4" height="4" fill="#ffffff" opacity="0.18" />
      <rect x="5" y="10" width="4" height="4" fill="#ffffff" opacity="0.38" />
      <rect x="10" y="10" width="4" height="4" fill="#ffffff" />
      <rect x="15" y="10" width="4" height="4" fill="#ffffff" opacity="0.38" />
      <rect x="5" y="15" width="4" height="4" fill="#ffffff" opacity="0.18" />
      <rect x="10" y="15" width="4" height="4" fill="#ffffff" opacity="0.38" />
      <rect x="15" y="15" width="4" height="4" fill="#ffffff" />
    </svg>
  );
}
