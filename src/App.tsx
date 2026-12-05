import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { AboutSection } from './components/AboutSection';
import { Catalog, type CatalogFilters } from './components/Catalog';
import { CommandPalette } from './components/CommandPalette';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProjectDetail } from './components/ProjectDetail';
import { StatusDock } from './components/StatusDock';
import { loadSiteData } from './lib/data';
import { animateEntrance } from './lib/motion';
import { parseHash, prefersReducedMotion, runWithViewTransition } from './lib/router';
import { useTheme } from './lib/theme';
import type { Route, SiteData } from './lib/types';

export function App() {
  const { resolved: theme, toggle: toggleTheme } = useTheme();
  const [site, setSite] = useState<SiteData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  const [activeSection, setActiveSection] = useState<'overview' | 'projects' | 'about'>('overview');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [filters, setFilters] = useState<CatalogFilters>({
    query: '',
    status: '',
    category: '',
    tag: '',
  });

  const mainRef = useRef<HTMLElement>(null);
  const savedHomeScroll = useRef<number | null>(null);
  const prevViewRef = useRef<Route['view']>(route.view);

  const fetchDirectory = useCallback(() => {
    setLoadError(null);
    loadSiteData()
      .then((parsed) => {
        setSite(parsed);
      })
      .catch((err) => {
        setLoadError(err instanceof Error ? err.message : 'Unable to load directory data.');
      });
  }, []);

  useEffect(() => {
    fetchDirectory();
  }, [fetchDirectory]);

  // Global keyboard shortcuts: Cmd/Ctrl+K or '/' opens the Command Palette
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!site || site.projects.length <= 1) return;
      const target = event.target as HTMLElement | null;
      const isEditing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      } else if (event.key === '/' && !isEditing && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [site]);

  // Subtle GSAP entrance choreography when switching views
  useEffect(() => {
    if (!site) return;
    return animateEntrance(mainRef.current);
  }, [site, route.view, route.view === 'project' ? route.projectId : '']);

  const applyScrollAndFocus = useCallback((nextRoute: Route, moveFocus: boolean) => {
    const smooth = !prefersReducedMotion();
    if (nextRoute.view === 'home') {
      if (nextRoute.section) {
        const target = document.getElementById(nextRoute.section);
        if (target) {
          target.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
          if (moveFocus) target.focus({ preventScroll: true });
          return;
        }
      }
      if (savedHomeScroll.current !== null) {
        window.scrollTo(0, savedHomeScroll.current);
        savedHomeScroll.current = null;
      } else {
        window.scrollTo(0, 0);
      }
      if (moveFocus) {
        document.getElementById('page-heading')?.focus({ preventScroll: true });
      }
      return;
    }

    window.scrollTo(0, 0);
    if (moveFocus) {
      document.getElementById('page-heading')?.focus({ preventScroll: true });
    }
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const nextRoute = parseHash(window.location.hash);
      const viewChanged = prevViewRef.current !== nextRoute.view;
      if (prevViewRef.current === 'home' && nextRoute.view === 'project') {
        savedHomeScroll.current = window.scrollY;
      }
      prevViewRef.current = nextRoute.view;

      if (viewChanged) {
        runWithViewTransition(
          () => setRoute(nextRoute),
          () => applyScrollAndFocus(nextRoute, true),
        );
      } else {
        setRoute(nextRoute);
        requestAnimationFrame(() => applyScrollAndFocus(nextRoute, true));
      }
    };

    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [applyScrollAndFocus]);

  // Live scroll-spy for overview / projects / about on the home view
  useEffect(() => {
    if (!site || route.view !== 'home') {
      setActiveSection('projects');
      return;
    }
    const updateActive = () => {
      const aboutEl = document.getElementById('about');
      const projectsEl = document.getElementById('projects');
      const offset = 180;
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
      if (aboutEl && (atBottom || aboutEl.getBoundingClientRect().top <= offset)) {
        setActiveSection('about');
      } else if (projectsEl && projectsEl.getBoundingClientRect().top <= offset) {
        setActiveSection('projects');
      } else {
        setActiveSection('overview');
      }
    };
    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    return () => window.removeEventListener('scroll', updateActive);
  }, [site, route]);

  useEffect(() => {
    if (!site) return;
    if (route.view === 'home' && route.section) {
      requestAnimationFrame(() => applyScrollAndFocus(route, false));
    }
  }, [site]);

  useEffect(() => {
    if (!site) {
      document.title = loadError ? 'Directory unavailable' : 'Project Directory';
      return;
    }
    if (route.view === 'project') {
      const project = site.projectsById.get(route.projectId);
      document.title = project
        ? `${project.name} — ${site.company.name}`
        : `Project not found — ${site.company.name}`;
      return;
    }
    if (route.view === 'not-found') {
      document.title = `Page not found — ${site.company.name}`;
      return;
    }
    if (route.section === 'projects') {
      document.title = `Projects — ${site.company.name}`;
    } else if (route.section === 'about') {
      document.title = `About — ${site.company.name}`;
    } else {
      document.title = site.company.name;
    }
  }, [site, route, loadError]);

  const navigate = useCallback(
    (hash: string) => {
      const targetHash = hash.startsWith('#') ? hash : `#${hash}`;
      if (window.location.hash === targetHash) {
        const nextRoute = parseHash(targetHash);
        applyScrollAndFocus(nextRoute, true);
        return;
      }
      if (route.view === 'home' && targetHash.startsWith('#/projects/')) {
        savedHomeScroll.current = window.scrollY;
      }
      window.location.hash = targetHash;
    },
    [route.view, applyScrollAndFocus],
  );

  const handleSelectStatusFilter = useCallback(
    (status: string) => {
      setFilters((prev) => ({
        ...prev,
        status: prev.status === status ? '' : status,
      }));
      savedHomeScroll.current = null;
      navigate('#/projects');
    },
    [navigate],
  );

  const handleSelectTag = useCallback(
    (tag: string) => {
      setFilters({ query: '', status: '', category: '', tag });
      savedHomeScroll.current = null;
      navigate('#/projects');
    },
    [navigate],
  );

  if (loadError) {
    return (
      <div class="canvas-shell">
        <main id="main" tabIndex={-1} class="container-frame">
          <section class="blueprint-frame notice-box">
            <h1 id="page-heading" tabIndex={-1} class="section-heading">
              Could not load directory
            </h1>
            <p class="section-subtitle" style={{ marginBottom: '1.25rem' }}>
              {loadError}
            </p>
            <button type="button" class="key-ember" onClick={fetchDirectory}>
              Try again
            </button>
          </section>
        </main>
      </div>
    );
  }

  if (!site) {
    return null;
  }

  const hasAboutSection = Boolean(
    site.company.aboutParagraphs.length > 0 ||
      site.company.links.length > 0 ||
      site.company.email !== null,
  );

  const activeProject =
    route.view === 'project' ? (site.projectsById.get(route.projectId) ?? null) : null;

  return (
    <div class="canvas-shell">
      <a
        href="#main"
        class="skip-link"
        onClick={(e) => {
          e.preventDefault();
          const target = document.getElementById('page-heading') ?? document.getElementById('main');
          target?.focus();
        }}
      >
        Skip to content
      </a>

      <Header
        company={site.company}
        projectCount={site.projects.length}
        hasAboutSection={hasAboutSection}
        route={route}
        activeSection={activeSection}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={navigate}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      <main ref={mainRef} id="main" tabIndex={-1}>
        {route.view === 'home' && (
          <>
            <Hero
              site={site}
              hasAboutSection={hasAboutSection}
              onNavigate={navigate}
              onSelectStatusFilter={handleSelectStatusFilter}
              onOpenPalette={() => setPaletteOpen(true)}
            />
            <Catalog
              site={site}
              filters={filters}
              onFiltersChange={setFilters}
              onNavigate={navigate}
            />
            <AboutSection company={site.company} theme={theme} />
          </>
        )}

        {route.view === 'project' && activeProject && (
          <ProjectDetail
            key={activeProject.id}
            project={activeProject}
            site={site}
            onNavigate={navigate}
            onSelectTag={handleSelectTag}
          />
        )}

        {(route.view === 'not-found' || (route.view === 'project' && !activeProject)) && (
          <div class="container-frame">
            <section class="blueprint-frame notice-box">
              <div class="hero-eyebrow">
                <span class="ember-bullet" aria-hidden="true" />
                <span>404</span>
              </div>
              <h1 id="page-heading" tabIndex={-1} class="section-heading">
                Project not found
              </h1>
              <p class="section-subtitle" style={{ marginBottom: '1.5rem' }}>
                The requested project does not exist in the current directory.
              </p>
              <a
                href="#/projects"
                class="key-ember"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.button !== 0) return;
                  e.preventDefault();
                  navigate('#/projects');
                }}
              >
                Browse all projects
              </a>
            </section>
          </div>
        )}
      </main>

      <Footer company={site.company} theme={theme} onNavigate={navigate} />

      <StatusDock
        site={site}
        route={route}
        activeSection={activeSection}
        hasAboutSection={hasAboutSection}
        onNavigate={navigate}
        onFocusSearch={() => setPaletteOpen(true)}
      />

      <CommandPalette
        site={site}
        open={paletteOpen}
        theme={theme}
        onClose={() => setPaletteOpen(false)}
        onNavigate={navigate}
        onSelectStatus={handleSelectStatusFilter}
        onToggleTheme={toggleTheme}
      />
    </div>
  );
}
