import { useEffect, useRef } from 'preact/hooks';
import type { ResolvedTheme } from '../lib/theme';

interface HalftoneBannerProps {
  text: string;
  theme: ResolvedTheme;
}

/**
 * Dynamic full-width terracotta halftone dot-matrix wordmark inspired by trysoup.dev/zero.
 * Renders lazily when near the viewport via IntersectionObserver so initial TBT stays 0 ms.
 */
export function HalftoneBanner({ text, theme }: HalftoneBannerProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    let rafId = 0;
    let visible = false;
    let drawnOnce = false;

    const draw = () => {
      if (!visible && !drawnOnce) return;
      drawnOnce = true;

      const rect = canvas.getBoundingClientRect();
      const width = Math.max(300, Math.floor(rect.width));
      const height = Math.max(96, Math.floor(rect.height));

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      // Subtle architectural square background grid
      const gridStep = 28;
      ctx.strokeStyle = theme === 'dark' ? 'rgba(255,255,255,0.045)' : 'rgba(20,20,20,0.05)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= width; x += gridStep) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
      }
      for (let y = 0; y <= height; y += gridStep) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
      }
      ctx.stroke();

      const label = text.trim();
      if (!label) return;

      // Render sampled text onto a compact half-res buffer for instant <3ms dot sampling
      const scale = 2;
      const sw = Math.max(150, Math.floor(width / scale));
      const sh = Math.max(48, Math.floor(height / scale));
      const sample = document.createElement('canvas');
      sample.width = sw;
      sample.height = sh;
      const sctx = sample.getContext('2d', { willReadFrequently: true });
      if (!sctx) return;

      let fontSize = Math.floor(sh * 0.9);
      const fontFamily = '"Geist Variable", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      const maxTextWidth = sw * 0.88;
      sctx.font = `700 ${fontSize}px ${fontFamily}`;
      const measured = sctx.measureText(label).width;
      if (measured > maxTextWidth && measured > 0) {
        fontSize = Math.max(11, Math.floor(fontSize * (maxTextWidth / measured)));
      }

      sctx.font = `700 ${fontSize}px ${fontFamily}`;
      sctx.textAlign = 'center';
      sctx.textBaseline = 'middle';
      sctx.fillStyle = '#000000';
      sctx.fillText(label, sw / 2, sh * 0.53);

      const pixels = sctx.getImageData(0, 0, sw, sh).data;
      const step = 3; // 6px pitch at display size

      for (let sy = 1; sy < sh; sy += step) {
        const y = sy * scale;
        const verticalFade = 0.48 + (1 - sy / sh) * 0.45;
        for (let sx = 1; sx < sw; sx += step) {
          const alpha = pixels[(sy * sw + sx) * 4 + 3] / 255;
          if (alpha < 0.16) continue;

          const x = sx * scale;
          const hash = ((sx * 73856093) ^ (sy * 19349663)) & 255;
          const isEmber = hash % 5 !== 0;
          const dotSize = alpha > 0.7 ? 3 : 2;
          const finalAlpha = Math.min(0.9, alpha * verticalFade * (isEmber ? 0.82 : 0.42));

          if (theme === 'dark') {
            ctx.fillStyle = isEmber
              ? `rgba(224, 123, 79, ${finalAlpha.toFixed(2)})`
              : `rgba(236, 233, 227, ${(finalAlpha * 0.7).toFixed(2)})`;
          } else {
            ctx.fillStyle = isEmber
              ? `rgba(184, 72, 36, ${finalAlpha.toFixed(2)})`
              : `rgba(38, 38, 36, ${(finalAlpha * 0.55).toFixed(2)})`;
          }

          ctx.fillRect(x, y, dotSize, dotSize);
        }
      }
    };

    const scheduleDraw = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(draw);
    };

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              if (entries.some((e) => e.isIntersecting)) {
                visible = true;
                scheduleDraw();
              }
            },
            { rootMargin: '250px' },
          )
        : null;

    if (io) {
      io.observe(host);
    } else {
      visible = true;
      scheduleDraw();
    }

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            if (visible || drawnOnce) scheduleDraw();
          })
        : null;
    ro?.observe(canvas);

    return () => {
      cancelAnimationFrame(rafId);
      io?.disconnect();
      ro?.disconnect();
    };
  }, [text, theme]);

  return (
    <div ref={hostRef} class="halftone-banner" aria-hidden="true">
      <canvas ref={canvasRef} class="halftone-canvas" />
    </div>
  );
}
