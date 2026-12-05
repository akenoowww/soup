import { prefersReducedMotion } from './router';

/**
 * Dynamically loads GSAP only when motion is allowed and after initial paint,
 * keeping first-load JS tiny (0ms TBT, instant FCP/LCP) while preserving smooth choreography.
 */
export function animateEntrance(container: HTMLElement | null): () => void {
  if (!container || prefersReducedMotion()) return () => {};
  let cancelled = false;
  let revert: (() => void) | null = null;

  void import('gsap').then(({ default: gsap }) => {
    if (cancelled || !container.isConnected) return;
    const targets = container.querySelectorAll<HTMLElement>('[data-anim="card"]');
    if (targets.length === 0) return;

    const visibleBatch = Array.from(targets).slice(0, 6);
    const ctx = gsap.context(() => {
      gsap.from(visibleBatch, {
        y: 10,
        opacity: 0,
        duration: 0.36,
        stagger: 0.04,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    }, container);
    revert = () => ctx.revert();
  });

  return () => {
    cancelled = true;
    revert?.();
  };
}
