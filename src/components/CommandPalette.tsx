import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import Fuse from 'fuse.js';
import { ArrowRight, Command, Moon, Search, Sun, X } from 'lucide-preact';
import { projectHref } from '../lib/data';
import type { ResolvedTheme } from '../lib/theme';
import type { Project, SiteData } from '../lib/types';
import { StatusBadge } from './StatusBadge';

interface CommandPaletteProps {
  site: SiteData;
  open: boolean;
  theme: ResolvedTheme;
  onClose: () => void;
  onNavigate: (hash: string) => void;
  onSelectStatus: (status: string) => void;
  onToggleTheme: () => void;
}

type PaletteEntry =
  | { type: 'project'; id: string; project: Project }
  | { type: 'status'; id: string; status: string; label: string; count: number }
  | { type: 'theme'; id: string; label: string };

export function CommandPalette({
  site,
  open,
  theme,
  onClose,
  onNavigate,
  onSelectStatus,
  onToggleTheme,
}: CommandPaletteProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const fuse = useMemo(
    () =>
      new Fuse(site.projects, {
        keys: [
          { name: 'name', weight: 3 },
          { name: 'tagline', weight: 2 },
          { name: 'summary', weight: 1.5 },
          { name: 'audience', weight: 1.2 },
          { name: 'category', weight: 1.4 },
          { name: 'tags', weight: 1.6 },
          { name: 'statusNote', weight: 1 },
          { name: 'id', weight: 1.5 },
        ],
        threshold: 0.36,
        ignoreLocation: true,
      }),
    [site.projects],
  );

  const entries = useMemo<PaletteEntry[]>(() => {
    const trimmed = query.trim();
    const matchedProjects = trimmed
      ? fuse.search(trimmed, { limit: 10 }).map((r) => r.item)
      : site.projects.slice(0, 8);

    const list: PaletteEntry[] = matchedProjects.map((project) => ({
      type: 'project',
      id: `p:${project.id}`,
      project,
    }));

    if (!trimmed) {
      for (const group of site.statusGroups) {
        list.push({
          type: 'status',
          id: `s:${group.status}`,
          status: group.status,
          label: `Filter by ${group.meta.label}`,
          count: group.projects.length,
        });
      }
      list.push({
        type: 'theme',
        id: 'a:theme',
        label: theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme',
      });
    }

    return list;
  }, [query, fuse, site.projects, site.statusGroups, theme]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      setQuery('');
      if (!dialog.open) {
        dialog.showModal();
      }
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const execute = (entry: PaletteEntry) => {
    onClose();
    if (entry.type === 'project') {
      onNavigate(projectHref(entry.project.id));
    } else if (entry.type === 'status') {
      onSelectStatus(entry.status);
    } else {
      onToggleTheme();
    }
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (entries.length ? (prev + 1) % entries.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (entries.length ? (prev - 1 + entries.length) % entries.length : 0));
    } else if (event.key === 'Enter' && entries[activeIndex]) {
      event.preventDefault();
      execute(entries[activeIndex]);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      class="palette-dialog"
      aria-label="Quick directory launcher"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div class="palette-shell" onKeyDown={onKeyDown}>
        <div class="palette-head">
          <Search size={16} class="palette-search-icon" aria-hidden="true" />
          <label class="sr-only" htmlFor="palette-input">
            Jump to a project or action
          </label>
          <input
            ref={inputRef}
            id="palette-input"
            type="text"
            inputMode="search"
            autoComplete="off"
            spellcheck={false}
            class="palette-input"
            placeholder={`Search ${site.projects.length} projects or actions…`}
            value={query}
            onInput={(e) => setQuery((e.currentTarget as HTMLInputElement).value)}
          />
          <button
            type="button"
            class="palette-close"
            aria-label="Close launcher"
            onClick={onClose}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div class="palette-body">
          {entries.length === 0 ? (
            <p class="palette-empty">No matching projects found.</p>
          ) : (
            <ul class="palette-list" role="listbox" aria-label="Matching results">
              {entries.map((entry, idx) => {
                const selected = idx === activeIndex;
                return (
                  <li key={entry.id} role="option" aria-selected={selected}>
                    <button
                      type="button"
                      class="palette-item"
                      data-active={selected ? 'true' : undefined}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => execute(entry)}
                    >
                      {entry.type === 'project' && (
                        <>
                          <div class="palette-item-main">
                            <span class="palette-item-title" dir="auto">
                              {entry.project.name}
                            </span>
                            {(entry.project.tagline || entry.project.summary) && (
                              <span class="palette-item-sub" dir="auto">
                                {entry.project.tagline || entry.project.summary}
                              </span>
                            )}
                          </div>
                          <div class="palette-item-meta">
                            <StatusBadge meta={entry.project.statusMeta} compact />
                            <ArrowRight size={14} aria-hidden="true" />
                          </div>
                        </>
                      )}

                      {entry.type === 'status' && (
                        <>
                          <div class="palette-item-main">
                            <span class="palette-item-title" dir="auto">
                              {entry.label}
                            </span>
                          </div>
                          <div class="palette-item-meta">
                            <span class="palette-count">{entry.count}</span>
                            <ArrowRight size={14} aria-hidden="true" />
                          </div>
                        </>
                      )}

                      {entry.type === 'theme' && (
                        <>
                          <div class="palette-item-main">
                            <span class="palette-item-title">{entry.label}</span>
                          </div>
                          <div class="palette-item-meta">
                            {theme === 'dark' ? (
                              <Sun size={14} aria-hidden="true" />
                            ) : (
                              <Moon size={14} aria-hidden="true" />
                            )}
                          </div>
                        </>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div class="palette-foot">
          <span class="palette-hint">
            <kbd>↑</kbd> <kbd>↓</kbd> navigate
          </span>
          <span class="palette-hint">
            <kbd>↵</kbd> open
          </span>
          <span class="palette-hint">
            <kbd>Esc</kbd> close
          </span>
          <span class="palette-hint" style={{ marginInlineStart: 'auto' }}>
            <Command size={11} aria-hidden="true" /> fuzzy search
          </span>
        </div>
      </div>
    </dialog>
  );
}
