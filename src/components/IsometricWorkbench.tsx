import { useEffect, useId, useMemo, useRef, useState } from 'preact/hooks';
import { ArrowRight } from 'lucide-preact';
import { projectHref } from '../lib/data';
import type { Project, SiteData, StatusMeta } from '../lib/types';
import { StatusBadge, StatusIcon } from './StatusBadge';

interface IsometricWorkbenchProps {
  site: SiteData;
  onNavigate: (hash: string) => void;
  onSelectStatus: (status: string) => void;
}

type Entry = { key: string; label: string; meta: StatusMeta } & (
  | { type: 'project'; project: Project }
  | { type: 'status'; status: string; count: number }
);

type Point = readonly [u: number, v: number, z?: number];
type Bay = { entry: Entry; index: number; u: number; v: number; height: number };

const sin60 = Math.sqrt(3) / 2;
const projectHeight: Record<StatusMeta['kind'], number> = {
  released: 33,
  beta: 28,
  in_development: 37,
  archived: 12,
  custom: 23,
};

function projectPoint([u, v, z = 0]: Point) {
  return [(u - v) * sin60, (u + v) / 2 - z] as const;
}

function path(points: readonly Point[], closed = false) {
  return (
    points
      .map((point, i) => {
        const [x, y] = projectPoint(point);
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`;
      })
      .join(' ') + (closed ? 'Z' : '')
  );
}

function corners(u: number, v: number, w: number, d: number, z = 0): Point[] {
  return [
    [u, v, z],
    [u + w, v, z],
    [u + w, v + d, z],
    [u, v + d, z],
  ];
}

function faceLine(u: number, v: number, w: number, d: number, z: number) {
  return path([
    [u, v + d, z],
    [u + w, v + d, z],
    [u + w, v, z],
  ]);
}

function volume(u: number, v: number, w: number, d: number, base: number, top: number) {
  const [a, b, c, e] = corners(u, v, w, d, top);
  const [, bottomB, bottomC, bottomE] = corners(u, v, w, d, base);
  return {
    top: path([a, b, c, e], true),
    front: path([e, c, bottomC, bottomE], true),
    side: path([b, c, bottomC, bottomB], true),
  };
}

function makeDrawing(entries: Entry[]) {
  const n = entries.length;
  const single = n === 1;
  const width = single ? 112 : 82;
  const depth = single ? 82 : 62;
  const pitch = entries[0]?.type === 'status' ? 134 : 120;
  const columns = Math.max(1, Math.ceil(Math.sqrt(n)));
  const rows = Math.max(1, Math.ceil(n / columns));
  const originU = 38;
  const originV = 44;
  const matU = originU + (columns - 1) * pitch + width + 35;
  const matV = originV + (rows - 1) * pitch + depth + 40;
  const largest = Math.max(
    1,
    ...entries.map((entry) => (entry.type === 'status' ? entry.count : 1)),
  );
  const unit = Math.min(15, 96 / largest);

  const bays = entries.map(
    (entry, index): Bay => ({
      entry,
      index,
      u: originU + (index % columns) * pitch,
      v: originV + Math.floor(index / columns) * pitch,
      height: entry.type === 'status' ? entry.count * unit : projectHeight[entry.meta.kind],
    }),
  );

  const byProject = new Map<string, Bay>();
  for (const bay of bays) {
    if (bay.entry.type === 'project') byProject.set(bay.entry.project.id, bay);
  }

  // Route between sockets through the gutters in the plane of the board.
  const traces = bays.flatMap((child) => {
    if (child.entry.type !== 'project') return [];
    const parent = byProject.get(child.entry.project.parent);
    if (!parent || parent === child) return [];

    const start = child.u + width / 2;
    const end = parent.u + width / 2;
    const offset = 12 + (child.index % 3) * 4;
    const childLane = child.v - offset;
    const parentLane = parent.v - offset;
    const gutter = child.u - 15;
    const route: Point[] = [
      [start, child.v - 3],
      [start, childLane],
    ];

    if (childLane !== parentLane) route.push([gutter, childLane], [gutter, parentLane]);
    route.push([end, parentLane], [end, parent.v - 3]);
    return [{ child, parent, d: path(route) }];
  });

  const top = Math.min(0, ...bays.map(({ u, v, height }) => (u + v) / 2 - height - 7));
  const viewBox = [
    -matV * sin60 - 21,
    top - 20,
    (matU + matV) * sin60 + 42,
    (matU + matV) / 2 + 48 - top,
  ].join(' ');

  const grid = [
    ...Array.from({ length: Math.floor(matU / 11) }, (_, i) => {
      const x = (i + 1) * 11;
      return path([
        [x, 0],
        [x, matV],
      ]);
    }),
    ...Array.from({ length: Math.floor(matV / 11) }, (_, i) => {
      const y = (i + 1) * 11;
      return path([
        [0, y],
        [matU, y],
      ]);
    }),
  ].join(' ');

  const rails = [
    path([
      [13, 17],
      [13, matV - 14],
    ]),
    path([
      [17, 17],
      [17, matV - 18],
    ]),
    ...Array.from({ length: rows }, (_, i) => {
      const v = originV + i * pitch - 27;
      return (
        path([
          [13, v],
          [matU - 15, v],
        ]) +
        path([
          [17, v + 4],
          [matU - 20, v + 4],
        ])
      );
    }),
  ].join(' ');

  return {
    width,
    depth,
    matU,
    matV,
    viewBox,
    grid,
    rails,
    traces,
    bays: bays.sort((a, b) => a.u + a.v - b.u - b.v || a.u - b.u),
  };
}

function plateNumber(index: number) {
  return String(index + 1).padStart(2, '0');
}

function Hardware({ bay, w, d }: { bay: Bay; w: number; d: number }) {
  const { u, v, entry, height } = bay;
  const base = 4;
  const top = base + height;
  const kind = entry.meta.kind;
  const wire = kind === 'in_development';
  const bevel = kind === 'beta' ? 7 : 3;
  const chassis = volume(u, v, w, d, base, top);
  const foot = volume(u - 4, v - 3, w + 8, d + 6, 0, base);
  const lid: Point[] = [
    [u + 7 + bevel, v + 7, top],
    [u + w - 7 - bevel, v + 7, top],
    [u + w - 7, v + 7 + bevel, top],
    [u + w - 7, v + d - 7 - bevel, top],
    [u + w - 7 - bevel, v + d - 7, top],
    [u + 7 + bevel, v + d - 7, top],
    [u + 7, v + d - 7 - bevel, top],
    [u + 7, v + 7 + bevel, top],
  ];

  const layers = entry.type === 'status' ? entry.count : 1;
  const bandSpacing = Math.max(1, Math.ceil(layers / 8));
  const ledZ = top - Math.min(7, height / 2);
  const led = path([
    [u + 9, v + d, ledZ],
    [u + w * 0.47, v + d, ledZ],
  ]);
  const [markX, markY] = projectPoint([u + w - 5, v + d + 12]);
  const [portX, portY] = projectPoint([u + w / 2, v - 3]);

  return (
    <>
      <path class="iwb__shadow" d={path(corners(u - 3, v, w + 14, d + 13), true)} />
      <path class="iwb__bay" d={path(corners(u - 10, v - 7, w + 20, d + 18), true)} />
      <path class="iwb__skid" d={foot.front + foot.side} />
      <path class="iwb__flange" d={foot.top} />
      <circle class="iwb__port" cx={portX} cy={portY} r="2.7" />

      {wire && (
        <path
          class="iwb__rear"
          d={
            path([
              [u, v, top],
              [u, v, base],
              [u + w, v, base],
            ]) +
            path([
              [u, v, base],
              [u, v + d, base],
            ])
          }
        />
      )}

      <path class="iwb__face iwb__face--front" d={chassis.front} />
      <path class="iwb__face iwb__face--side" d={chassis.side} />
      <path class="iwb__face iwb__face--top" d={chassis.top} />
      <path class="iwb__lid" d={path(lid, true)} />
      <path
        class="iwb__etch"
        d={
          path(corners(u + w * 0.36, v + d * 0.32, w * 0.31, d * 0.36, top), true) +
          path(corners(u + w * 0.41, v + d * 0.38, w * 0.21, d * 0.24, top), true) +
          Array.from({ length: 5 }, (_, i) => {
            const x = u + w * 0.39 + i * w * 0.06;
            return (
              path([
                [x, v + d * 0.22, top],
                [x, v + d * 0.32, top],
              ]) +
              path([
                [x, v + d * 0.68, top],
                [x, v + d * 0.78, top],
              ])
            );
          }).join('')
        }
      />

      {[
        [u + 10, v + 10],
        [u + w - 10, v + 10],
        [u + w - 10, v + d - 10],
        [u + 10, v + d - 10],
      ].map(([x, y], i) => {
        const [cx, cy] = projectPoint([x, y, top]);
        return <circle key={i} class="iwb__rivet" cx={cx} cy={cy} r="1.7" />;
      })}

      <path
        class="iwb__seam"
        d={Array.from({ length: Math.floor((layers - 1) / bandSpacing) }, (_, i) =>
          faceLine(u, v, w, d, base + (height * ((i + 1) * bandSpacing)) / layers),
        ).join('')}
      />
      <path
        class="iwb__vent"
        d={Array.from({ length: 6 }, (_, i) => {
          const y = v + d * (0.22 + i * 0.1);
          const mid = base + height * 0.46;
          const half = Math.min(4, height * 0.24);
          return path([
            [u + w, y, mid - half],
            [u + w, y, mid + half],
          ]);
        }).join('')}
      />

      {!wire && (
        <>
          <path class="iwb__led-halo" d={led} />
          <path class="iwb__led" d={led} />
        </>
      )}

      <g class="iwb__number" transform={`translate(${markX},${markY})`}>
        <rect x="-11" y="-7" width="22" height="14" />
        <text textAnchor="middle" y="3.5">
          {plateNumber(bay.index)}
        </text>
      </g>
    </>
  );
}

function Diagram({
  drawing,
  activeKey,
  focusedKey,
  onPreview,
  onSelect,
}: {
  drawing: ReturnType<typeof makeDrawing>;
  activeKey: string;
  focusedKey: string | null;
  onPreview: (key: string, event: PointerEvent) => void;
  onSelect: (key: string) => void;
}) {
  const { width, depth, matU, matV, viewBox, grid, rails, traces, bays } = drawing;
  const slab = volume(0, 0, matU, matV, -9, 0);

  return (
    <svg class="iwb__diagram" viewBox={viewBox} aria-hidden="true" focusable="false">
      <path class="iwb__slab-shadow" d={path(corners(1, 5, matU + 6, matV + 7, -10), true)} />
      <path class="iwb__slab-front" d={slab.front} />
      <path class="iwb__slab-side" d={slab.side} />
      <path class="iwb__mat" d={slab.top} />
      <path class="iwb__grid" d={grid} />
      <path class="iwb__mat-rim" d={path(corners(6, 6, matU - 12, matV - 12), true)} />

      {corners(11, 11, matU - 22, matV - 22).map((point, i) => {
        const [cx, cy] = projectPoint(point);
        return <ellipse class="iwb__bolt" key={i} cx={cx} cy={cy} rx="3.8" ry="2.4" />;
      })}

      <path class="iwb__rails" d={rails} />
      {bays.map(({ entry, u, v }) => {
        const x = u + width / 2;
        const d = path([
          [x, v - 3],
          [x, v - 27],
          [x - 11, v - 27],
        ]);
        return (
          <g key={entry.key} data-kind={entry.meta.kind} data-lit={entry.key === activeKey}>
            <path class="iwb__tap" d={d} />
            <path class="iwb__flow" d={d} />
          </g>
        );
      })}

      {traces.map(({ child, parent, d }) => (
        <g
          key={child.entry.key}
          class="iwb__connection"
          data-lit={child.entry.key === activeKey || parent.entry.key === activeKey}
        >
          <path class="iwb__trace-halo" d={d} />
          <path class="iwb__trace" d={d} />
          <path class="iwb__flow" d={d} />
        </g>
      ))}

      {bays.map((bay) => (
        <g
          key={bay.entry.key}
          class="iwb__module"
          data-kind={bay.entry.meta.kind}
          data-lit={bay.entry.key === activeKey}
          data-focused={bay.entry.key === focusedKey}
          onPointerEnter={(event) => onPreview(bay.entry.key, event)}
          onClick={() => onSelect(bay.entry.key)}
        >
          <Hardware bay={bay} w={width} d={depth} />
        </g>
      ))}
    </svg>
  );
}

export function IsometricWorkbench({
  site,
  onNavigate,
  onSelectStatus,
}: IsometricWorkbenchProps) {
  const id = useId();
  const readoutTitle = useRef<HTMLHeadingElement>(null);
  const grouped = site.projects.length > 8;
  const entries = useMemo<Entry[]>(
    () =>
      grouped
        ? site.statusGroups
            .filter((group) => group.projects.length > 0)
            .map((group) => ({
              type: 'status',
              key: `status:${group.status}`,
              status: group.status,
              label: group.meta.label,
              meta: group.meta,
              count: group.projects.length,
            }))
        : site.projects.map((project) => ({
            type: 'project',
            key: `project:${project.id}`,
            project,
            label: project.name,
            meta: project.statusMeta,
          })),
    [grouped, site.projects, site.statusGroups],
  );
  const drawing = useMemo(() => makeDrawing(entries), [entries]);

  const [selection, setSelection] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const selected =
    entries.find((entry) => entry.key === selection) ??
    entries.find((entry) => entry.meta.usableToday) ??
    entries[0];
  const active = entries.find((entry) => entry.key === preview) ?? selected;
  const readyCount = site.projects.filter((project) => project.statusMeta.usableToday).length;

  useEffect(() => {
    if (preview === null) return;
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPreview(null);
    };
    window.addEventListener('keydown', dismiss);
    return () => window.removeEventListener('keydown', dismiss);
  }, [preview]);

  if (!active) return null;

  const select = (key: string) => {
    setSelection(key);
    setPreview(null);
    setAnnouncement(key);
  };
  const previewEntry = (key: string, event: PointerEvent) => {
    if (event.pointerType === 'mouse' || (event.pointerType === 'pen' && event.buttons === 0)) {
      setPreview(key);
    }
  };
  const pinPreview = () => {
    if (preview !== null) select(active.key);
  };

  const project = active.type === 'project' ? active.project : null;
  const parent =
    project && project.parent !== project.id ? site.projectsById.get(project.parent) : undefined;
  const href = project ? projectHref(project.id) : null;
  const label = grouped ? 'Availability groups' : 'Project modules';
  const summaryText = project
    ? project.summary || project.tagline || project.description
    : '';

  const controls = (
    <div class="iwb__controls" role="group" aria-label={label}>
      {entries.map((entry, index) => (
        <button
          type="button"
          key={entry.key}
          class="iwb__selector"
          data-kind={entry.meta.kind}
          data-lit={entry.key === active.key}
          aria-controls={`${id}-readout`}
          aria-current={entry.key === selected.key ? 'true' : undefined}
          onPointerEnter={(event) => previewEntry(entry.key, event)}
          onFocus={(event) => {
            if (event.currentTarget.matches(':focus-visible')) {
              setPreview(null);
              setFocused(entry.key);
            }
          }}
          onBlur={() => setFocused(null)}
          onClick={(event) => {
            select(entry.key);
            if (event.detail === 0) requestAnimationFrame(() => readoutTitle.current?.focus());
          }}
        >
          <span class="iwb__selector-number" aria-hidden="true">
            {plateNumber(index)}
          </span>
          <span class="iwb__selector-copy">
            <bdi class="iwb__selector-title">{entry.label}</bdi>
            <span class="iwb__selector-meta">
              <StatusIcon kind={entry.meta.kind} size={13} />
              <bdi>
                {entry.type === 'status'
                  ? `${entry.count} ${entry.count === 1 ? 'project' : 'projects'}`
                  : entry.meta.readiness || entry.meta.label}
              </bdi>
            </span>
          </span>
        </button>
      ))}
    </div>
  );

  return (
    <section
      class="iwb blueprint-frame"
      aria-labelledby={`${id}-title`}
      onPointerLeave={() => setPreview(null)}
    >
      <div class="iwb__header">
        <div class="iwb__heading">
          <span class="iwb__figure-id">Fig. 01</span>
          <h2 id={`${id}-title`}>Project availability</h2>
        </div>
        <span class="iwb__availability">
          <strong>{readyCount}</strong> of {site.projects.length} usable today
        </span>
      </div>

      <div class="iwb__layout">
        <div class="iwb__left">
          <figure class="iwb__figure" data-dense={entries.length > 12}>
            <Diagram
              drawing={drawing}
              activeKey={active.key}
              focusedKey={focused}
              onPreview={previewEntry}
              onSelect={select}
            />
            <figcaption>
              {grouped
                ? 'Select a stack to inspect or filter projects by status.'
                : 'Select a module to inspect a project. Solid units are usable today; dashed wireframes are in development.'}
            </figcaption>
          </figure>
          {entries.length > 8 ? (
            <details class="iwb__groups">
              <summary>Choose an availability group ({entries.length})</summary>
              {controls}
            </details>
          ) : (
            controls
          )}
        </div>

        <div
          class="iwb__readout"
          id={`${id}-readout`}
          role="region"
          aria-labelledby={`${id}-readout-label`}
        >
          <div class="iwb__readout-bar">
            <span id={`${id}-readout-label`}>Inspector readout</span>
            <span class="iwb__signal" data-kind={active.meta.kind} aria-hidden="true" />
          </div>
          <div class="iwb__readout-content">
            <StatusBadge meta={active.meta} />
            <h3 ref={readoutTitle} tabIndex={-1} dir="auto">
              {active.label}
            </h3>
            {project ? (
              <>
                {summaryText && <p dir="auto">{summaryText}</p>}
                <dl class="iwb__spec">
                  {project.audience && (
                    <div>
                      <dt>Who it’s for</dt>
                      <dd dir="auto">{project.audience}</dd>
                    </div>
                  )}
                  <div>
                    <dt>Availability</dt>
                    <dd dir="auto">{project.statusNote || active.meta.description}</dd>
                  </div>
                  {parent && (
                    <div>
                      <dt>Part of</dt>
                      <dd dir="auto">{parent.name}</dd>
                    </div>
                  )}
                </dl>
              </>
            ) : (
              active.type === 'status' && (
                <>
                  <p dir="auto">{active.meta.description}</p>
                  <p class="iwb__group-count">
                    <strong>{active.count}</strong>{' '}
                    {active.count === 1 ? 'project' : 'projects'} in this group
                  </p>
                </>
              )
            )}
          </div>

          {href ? (
            <a
              class="iwb__action"
              href={href}
              onFocus={pinPreview}
              onClick={(event) => {
                if (
                  event.button !== 0 ||
                  event.metaKey ||
                  event.ctrlKey ||
                  event.altKey ||
                  event.shiftKey
                ) {
                  return;
                }
                event.preventDefault();
                onNavigate(href);
              }}
            >
              Open project <ArrowRight size={17} aria-hidden="true" />
            </a>
          ) : (
            active.type === 'status' && (
              <button
                type="button"
                class="iwb__action"
                onFocus={pinPreview}
                onClick={() => {
                  select(active.key);
                  onSelectStatus(active.status);
                }}
              >
                {active.count === 1 ? 'Show 1 project' : `Show all ${active.count} projects`}
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            )
          )}
        </div>
      </div>

      <p class="iwb__sr" role="status">
        {announcement === selected.key && (
          <>
            Inspecting <bdi>{selected.label}</bdi>. <bdi>{selected.meta.badgeText}</bdi>.
          </>
        )}
      </p>
    </section>
  );
}
