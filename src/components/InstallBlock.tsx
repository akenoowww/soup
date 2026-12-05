import { useEffect, useRef, useState } from 'preact/hooks';
import { Check, Copy } from 'lucide-preact';

interface InstallBlockProps {
  command: string;
  projectName: string;
}

let lastAnnouncement = '';

function fallbackCopy(text: string): boolean {
  const previousFocus = document.activeElement as HTMLElement | null;
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
  document.body.append(textarea);
  textarea.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    textarea.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

export function InstallBlock({ command, projectName }: InstallBlockProps) {
  const codeId = 'project-install-command';
  const codeRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const timerRef = useRef<number | null>(null);
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    const codeEl = codeRef.current;
    const buttonEl = buttonRef.current;
    if (!codeEl || !buttonEl) return;

    const runCopy = async () => {
      let ok = false;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(command);
          ok = true;
        } else {
          ok = fallbackCopy(command);
        }
      } catch {
        ok = fallbackCopy(command);
      }

      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      setStatus(ok ? 'copied' : 'failed');

      let msg = ok ? 'Copied' : 'Copy failed';
      if (msg === lastAnnouncement) msg += '\u00A0';
      lastAnnouncement = msg;
      setAnnouncement('');
      requestAnimationFrame(() => setAnnouncement(msg));

      timerRef.current = window.setTimeout(() => {
        setStatus('idle');
        setAnnouncement('');
      }, 2400);
    };

    // Use native Invoker Commands when supported, else single click fallback.
    if ('CommandEvent' in window) {
      const onCommand = (event: Event) => {
        const cmdEvent = event as Event & { command?: string };
        if (cmdEvent.command === '--copy') {
          void runCopy();
        }
      };
      codeEl.addEventListener('command', onCommand);
      return () => {
        codeEl.removeEventListener('command', onCommand);
        if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      };
    }

    const onClick = () => {
      void runCopy();
    };
    buttonEl.addEventListener('click', onClick);
    return () => {
      buttonEl.removeEventListener('click', onClick);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [command]);

  return (
    <section class="terminal-block" aria-label={`Install ${projectName}`}>
      <div class="terminal-header">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem' }}>
          <span class="ember-bullet" aria-hidden="true" />
          <span>install</span>
          <span
            class="copy-tip"
            role="status"
            data-visible={announcement ? 'true' : 'false'}
            data-state={status}
          >
            {announcement}
          </span>
        </span>
        <div class="copy-control">
          <button
            ref={buttonRef}
            type="button"
            class="copy-btn"
            {...({ command: '--copy', commandfor: codeId } as Record<string, string>)}
            data-copied={status === 'copied' ? '' : undefined}
            data-failed={status === 'failed' ? '' : undefined}
          >
            {status === 'copied' ? (
              <Check size={14} strokeWidth={2.2} aria-hidden="true" />
            ) : (
              <Copy size={14} strokeWidth={1.9} aria-hidden="true" />
            )}
            <span>Copy command</span>
          </button>
        </div>
      </div>
      <div class="terminal-body">
        <div class="terminal-code-line">
          <span class="terminal-prompt" aria-hidden="true">$</span>
          <code ref={codeRef} id={codeId} class="terminal-code" dir="ltr">
            {command}
          </code>
        </div>
      </div>
    </section>
  );
}
