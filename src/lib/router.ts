import type { Route } from './types';

export function parseHash(rawHash: string): Route {
  const hash = rawHash || '#/';
  if (hash === '#' || hash === '#/' || hash === '#main') {
    return { view: 'home', section: null };
  }
  if (hash === '#/projects' || hash === '#/projects/') {
    return { view: 'home', section: 'projects' };
  }
  if (hash === '#/about' || hash === '#/about/') {
    return { view: 'home', section: 'about' };
  }
  const match = /^#\/projects\/([^/?#]+)\/?$/.exec(hash);
  if (match) {
    try {
      return { view: 'project', projectId: decodeURIComponent(match[1]) };
    } catch {
      return { view: 'not-found' };
    }
  }
  return { view: 'not-found' };
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function runWithViewTransition(
  update: () => void,
  onFinished?: () => void,
): void {
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  };
  if (typeof doc.startViewTransition === 'function' && !prefersReducedMotion()) {
    try {
      const transition = doc.startViewTransition(() => {
        update();
      });
      if (onFinished) {
        transition.finished.finally(onFinished);
      }
      return;
    } catch {
      // Fall back to direct update if a concurrent transition fails.
    }
  }
  update();
  if (onFinished) {
    requestAnimationFrame(onFinished);
  }
}
