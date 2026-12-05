import { useMemo, useRef, useState } from 'preact/hooks';
import Fuse from 'fuse.js';
import { ArrowRight, LayoutGrid, List, Search, X } from 'lucide-preact';
import { projectHref } from '../lib/data';
import type { SiteData } from '../lib/types';
import { PixelDivider } from './PixelDivider';
import { ProjectCard } from './ProjectCard';
import { StatusBadge, StatusIcon } from './StatusBadge';

export interface CatalogFilters {
  query: string;
  status: string;
  category: string;
  tag: string;
}

interface CatalogProps {
  site: SiteData;
  filters: CatalogFilters;
  onFiltersChange: (next: CatalogFilters) => void;
  onNavigate: (hash: string) => void;
}

export function Catalog({ site, filters, onFiltersChange, onNavigate }: CatalogProps) {
  const { projects, projectsById, childrenById, statusGroups, categories, tags } = site;
  const searchRef = useRef<HTMLInputElement>(null);
  const composingRef = useRef(false);
  const [viewMode, setViewMode] = useState<'cards' | 'index'>('cards');

  const fuse = useMemo(
    () =>
      new Fuse(projects, {
        keys: [
          { name: 'name', weight: 3 },
          { name: 'tagline', weight: 2 },
          { name: 'summary', weight: 1.8 },
          { name: 'audience', weight: 1.4 },
          { name: 'category', weight: 1.4 },
          { name: 'tags', weight: 1.6 },
          { name: 'statusNote', weight: 1.1 },
          { name: 'description', weight: 0.9 },
          { name: 'id', weight: 1.5 },
        ],
        threshold: 0.34,
        ignoreLocation: true,
      }),
    [projects],
  );

  const filtered = useMemo(() => {
    const trimmed = filters.query.trim();
    const baseList = trimmed ? fuse.search(trimmed).map((r) => r.item) : projects;

    return baseList.filter((project) => {
      if (filters.status && project.status !== filters.status) return false;
      if (filters.category && project.category !== filters.category) return false;
      if (filters.tag && !project.tags.includes(filters.tag)) return false;
      return true;
    });
  }, [projects, fuse, filters]);

  const isFiltering = Boolean(
    filters.query.trim() || filters.status || filters.category || filters.tag,
  );

  const clearAll = () => {
    onFiltersChange({ query: '', status: '', category: '', tag: '' });
    searchRef.current?.focus();
  };

  const showControls = projects.length > 1;

  return (
    <section id="projects" tabIndex={-1} class="catalog-section">
      <div class="container-frame">
        <PixelDivider label="02 / FULL PORTFOLIO" />

        <div class="catalog-top">
          <div>
            <h2 id="projects-heading" class="section-heading">
              Every project, explained clearly
            </h2>
            <p class="section-subtitle">
              What each tool does in plain words, who it is built for, and whether you can use it today.
            </p>
          </div>

          <div class="catalog-view-controls">
            <span class="catalog-counter">
              {filtered.length} / {projects.length}
            </span>
            {projects.length > 1 && (
              <div class="view-toggle" role="group" aria-label="Catalog layout">
                <button
                  type="button"
                  class="view-toggle-btn"
                  aria-pressed={viewMode === 'cards'}
                  aria-label="Cards view"
                  title="Cards view"
                  onClick={() => setViewMode('cards')}
                >
                  <LayoutGrid size={15} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  class="view-toggle-btn"
                  aria-pressed={viewMode === 'index'}
                  aria-label="Compact index view"
                  title="Compact index view"
                  onClick={() => setViewMode('index')}
                >
                  <List size={15} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>

        {showControls && (
          <search aria-label="Filter and search projects">
            <form class="filter-bar" onSubmit={(e) => e.preventDefault()}>
              {statusGroups.length > 1 && (
                <div class="status-pills" role="group" aria-label="Filter by availability status">
                  <button
                    type="button"
                    class="filter-pill"
                    aria-pressed={filters.status === ''}
                    onClick={() => onFiltersChange({ ...filters, status: '' })}
                  >
                    <span>All</span>
                    <span>({projects.length})</span>
                  </button>
                  {statusGroups.map((group) => (
                    <button
                      key={group.status}
                      type="button"
                      class="filter-pill"
                      aria-pressed={filters.status === group.status}
                      dir="auto"
                      onClick={() =>
                        onFiltersChange({
                          ...filters,
                          status: filters.status === group.status ? '' : group.status,
                        })
                      }
                    >
                      <StatusIcon kind={group.meta.kind} size={13} />
                      <span>{group.meta.label}</span>
                      <span>({group.projects.length})</span>
                    </button>
                  ))}
                </div>
              )}

              <div class="filter-inputs">
                <div class="field-group">
                  <label class="field-label" htmlFor="catalog-search">
                    Search
                  </label>
                  <div class="search-wrap">
                    <Search size={15} class="search-icon" aria-hidden="true" />
                    <input
                      ref={searchRef}
                      id="catalog-search"
                      type="search"
                      name="q"
                      class="control-input"
                      placeholder="Search by name, purpose, audience, or tag…"
                      value={filters.query}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape' && filters.query) {
                          onFiltersChange({ ...filters, query: '' });
                        }
                      }}
                      onCompositionStart={() => {
                        composingRef.current = true;
                      }}
                      onCompositionEnd={(e) => {
                        composingRef.current = false;
                        onFiltersChange({
                          ...filters,
                          query: (e.currentTarget as HTMLInputElement).value,
                        });
                      }}
                      onInput={(e) => {
                        if (composingRef.current) return;
                        onFiltersChange({
                          ...filters,
                          query: (e.currentTarget as HTMLInputElement).value,
                        });
                      }}
                    />
                  </div>
                </div>

                {categories.length > 0 && (
                  <div class="field-group">
                    <label class="field-label" htmlFor="catalog-category">
                      Category
                    </label>
                    <select
                      id="catalog-category"
                      name="category"
                      class="control-select"
                      value={filters.category}
                      onChange={(e) =>
                        onFiltersChange({
                          ...filters,
                          category: (e.currentTarget as HTMLSelectElement).value,
                        })
                      }
                    >
                      <option value="">All categories</option>
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {tags.length > 0 && (
                  <div class="field-group">
                    <label class="field-label" htmlFor="catalog-tag">
                      Tag
                    </label>
                    <select
                      id="catalog-tag"
                      name="tag"
                      class="control-select"
                      value={filters.tag}
                      onChange={(e) =>
                        onFiltersChange({
                          ...filters,
                          tag: (e.currentTarget as HTMLSelectElement).value,
                        })
                      }
                    >
                      <option value="">All tags</option>
                      {tags.map((tag) => (
                        <option key={tag} value={tag}>
                          {tag}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </form>
          </search>
        )}

        <div class="filter-status-row">
          <span role="status" aria-live="polite" aria-atomic="true">
            {isFiltering
              ? `Showing ${filtered.length} of ${projects.length} projects`
              : `${projects.length} ${projects.length === 1 ? 'project' : 'projects'} listed`}
          </span>

          {isFiltering && (
            <button type="button" class="clear-filters-btn" onClick={clearAll}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <X size={13} aria-hidden="true" />
                <span>Clear filters</span>
              </span>
            </button>
          )}
        </div>

        {filtered.length > 0 ? (
          viewMode === 'cards' ? (
            <div class="project-grid">
              {filtered.map((project, idx) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  index={idx}
                  parentProject={
                    project.parent && project.parent !== project.id
                      ? (projectsById.get(project.parent) ?? null)
                      : null
                  }
                  childProjects={childrenById.get(project.id) ?? []}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          ) : (
            <div class="index-table" role="list" aria-label="Compact project index">
              {filtered.map((project, idx) => {
                const href = projectHref(project.id);
                return (
                  <article
                    key={project.id}
                    class="index-row"
                    data-status={project.statusMeta.kind}
                    role="listitem"
                  >
                    <div class="index-row-head">
                      <span class="card-index-num" aria-hidden="true">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <h3 class="index-row-title">
                        <a
                          href={href}
                          class="card-title-link"
                          onClick={(e) => {
                            if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.button !== 0) return;
                            e.preventDefault();
                            onNavigate(href);
                          }}
                        >
                          <span class="card-title-text" dir="auto">{project.name}</span>
                          <ArrowRight size={15} aria-hidden="true" />
                        </a>
                      </h3>
                      <StatusBadge meta={project.statusMeta} />
                    </div>
                    {(project.summary || project.tagline) && (
                      <p class="index-row-summary" dir="auto">
                        {project.summary || project.tagline}
                      </p>
                    )}
                    {project.audience && (
                      <p class="index-row-audience" dir="auto">
                        <strong>For:</strong> {project.audience}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )
        ) : (
          <div class="blueprint-frame" style={{ padding: '2rem', textAlign: 'center' }}>
            <p style={{ margin: 0, color: 'var(--ink-muted)' }}>
              {projects.length === 0
                ? 'No projects are listed in this directory.'
                : 'No projects match your current search or filters.'}
            </p>
            {isFiltering && (
              <button
                type="button"
                class="key-surface"
                style={{ marginTop: '1rem' }}
                onClick={clearAll}
              >
                Reset search &amp; filters
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
