import { useEffect, useState } from 'preact/hooks';

interface SafeProjectImageProps {
  src: string | null;
  alt: string;
  className: string;
  onVisibilityChange?: (visible: boolean) => void;
}

/**
 * Loads a project image strictly without leaving broken icons or empty boxes.
 * Pre-verifies via an off-DOM Image instance so missing files never flash or reserve empty layout space.
 */
export function SafeProjectImage({
  src,
  alt,
  className,
  onVisibilityChange,
}: SafeProjectImageProps) {
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  useEffect(() => {
    setLoadedSrc(null);
    onVisibilityChange?.(false);
    if (!src) return;

    let cancelled = false;
    const probe = new Image();
    probe.decoding = 'async';
    probe.onload = () => {
      if (cancelled) return;
      if (probe.naturalWidth > 0 && probe.naturalHeight > 0) {
        setLoadedSrc(src);
        onVisibilityChange?.(true);
      }
    };
    probe.onerror = () => {
      if (!cancelled) {
        setLoadedSrc(null);
        onVisibilityChange?.(false);
      }
    };
    probe.src = src;

    return () => {
      cancelled = true;
    };
  }, [src]);

  if (!loadedSrc) return null;

  return (
    <div class={className}>
      <img src={loadedSrc} alt={alt} decoding="async" />
    </div>
  );
}
