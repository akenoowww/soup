import { Archive, CheckCircle2, Clock3, FlaskConical, Tag } from 'lucide-preact';
import type { StatusMeta } from '../lib/types';

interface StatusBadgeProps {
  meta: StatusMeta;
  compact?: boolean;
}

export function StatusIcon({ kind, size = 14 }: { kind: StatusMeta['kind']; size?: number }) {
  switch (kind) {
    case 'released':
      return <CheckCircle2 size={size} strokeWidth={2} aria-hidden="true" />;
    case 'beta':
      return <FlaskConical size={size} strokeWidth={2} aria-hidden="true" />;
    case 'in_development':
      return <Clock3 size={size} strokeWidth={2} aria-hidden="true" />;
    case 'archived':
      return <Archive size={size} strokeWidth={2} aria-hidden="true" />;
    default:
      return <Tag size={size} strokeWidth={2} aria-hidden="true" />;
  }
}

export function StatusBadge({ meta, compact = false }: StatusBadgeProps) {
  const text = compact ? meta.label : meta.badgeText;
  return (
    <span class="status-badge" data-status={meta.kind} dir="auto">
      <StatusIcon kind={meta.kind} size={13} />
      <span>{text}</span>
    </span>
  );
}
