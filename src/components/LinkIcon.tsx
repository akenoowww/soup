import {
  BookOpen,
  Code2,
  Download,
  FileText,
  Globe,
  Link2,
  MessageSquare,
  Play,
  Share2,
} from 'lucide-preact';
import type { LinkKind } from '../lib/types';

export function LinkIcon({ kind, size = 15 }: { kind: LinkKind; size?: number }) {
  switch (kind) {
    case 'site':
      return <Globe size={size} strokeWidth={1.8} aria-hidden="true" />;
    case 'docs':
      return <BookOpen size={size} strokeWidth={1.8} aria-hidden="true" />;
    case 'github':
      return <Code2 size={size} strokeWidth={1.8} aria-hidden="true" />;
    case 'download':
      return <Download size={size} strokeWidth={1.8} aria-hidden="true" />;
    case 'paper':
      return <FileText size={size} strokeWidth={1.8} aria-hidden="true" />;
    case 'video':
      return <Play size={size} strokeWidth={1.8} aria-hidden="true" />;
    case 'community':
      return <MessageSquare size={size} strokeWidth={1.8} aria-hidden="true" />;
    case 'social':
      return <Share2 size={size} strokeWidth={1.8} aria-hidden="true" />;
    default:
      return <Link2 size={size} strokeWidth={1.8} aria-hidden="true" />;
  }
}

export function linkKindLabel(kind: LinkKind): string {
  switch (kind) {
    case 'site':
      return 'Website';
    case 'docs':
      return 'Docs';
    case 'github':
      return 'Source';
    case 'download':
      return 'Download';
    case 'paper':
      return 'Paper';
    case 'video':
      return 'Video';
    case 'community':
      return 'Community';
    case 'social':
      return 'Social';
    default:
      return 'Link';
  }
}
