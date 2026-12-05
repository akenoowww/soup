import { useEffect, useState } from 'preact/hooks';

export type ResolvedTheme = 'light' | 'dark';
export type StoredTheme = ResolvedTheme | null;

const STORAGE_KEY = 'color-scheme';

function getThemeMeta(): HTMLMetaElement | null {
  return document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
}

function getSystemTheme(): ResolvedTheme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function readStoredTheme(): StoredTheme {
  const metaContent = getThemeMeta()?.content;
  if (metaContent === 'light' || metaContent === 'dark') {
    return metaContent;
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Storage may be disabled in private contexts.
  }
  return null;
}

function applyThemeMeta(override: StoredTheme): void {
  const meta = getThemeMeta();
  if (meta) {
    meta.content = override ?? 'light dark';
  }
}

export function useTheme(): {
  resolved: ResolvedTheme;
  override: StoredTheme;
  toggle: () => void;
} {
  const [override, setOverride] = useState<StoredTheme>(() => readStoredTheme());
  const [system, setSystem] = useState<ResolvedTheme>(() => getSystemTheme());

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onMediaChange = () => {
      // Only update live system reading; never retroactively clear a stored override.
      setSystem(media.matches ? 'dark' : 'light');
    };
    media.addEventListener('change', onMediaChange);

    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      const next: StoredTheme =
        event.newValue === 'light' || event.newValue === 'dark' ? event.newValue : null;
      applyThemeMeta(next);
      setOverride(next);
    };
    window.addEventListener('storage', onStorage);

    return () => {
      media.removeEventListener('change', onMediaChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const resolved: ResolvedTheme = override ?? system;

  const toggle = () => {
    const currentSystem = getSystemTheme();
    const target: ResolvedTheme = resolved === 'dark' ? 'light' : 'dark';
    const nextOverride: StoredTheme = target === currentSystem ? null : target;
    applyThemeMeta(nextOverride);
    try {
      if (nextOverride) {
        localStorage.setItem(STORAGE_KEY, nextOverride);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Theme still applies even when localStorage is unavailable.
    }
    setOverride(nextOverride);
  };

  return { resolved, override, toggle };
}
