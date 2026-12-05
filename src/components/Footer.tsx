import { ArrowUp, Mail } from 'lucide-preact';
import type { ResolvedTheme } from '../lib/theme';
import type { Company } from '../lib/types';
import { BrandMark } from './BrandMark';
import { HalftoneBanner } from './HalftoneBanner';

interface FooterProps {
  company: Company;
  theme: ResolvedTheme;
  onNavigate: (hash: string) => void;
}

export function Footer({ company, theme, onNavigate }: FooterProps) {
  const scrollTop = () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  };

  return (
    <footer class="site-footer">
      <HalftoneBanner text={company.name} theme={theme} />

      <div class="container-frame footer-inner">
        <a
          href="#/"
          class="brand-lockup"
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.button !== 0) return;
            e.preventDefault();
            onNavigate('#/');
          }}
        >
          <BrandMark size={22} />
          <span class="brand-name" dir="auto">
            {company.name}
          </span>
          <span class="sr-only"> — home</span>
        </a>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem 1.25rem' }}>
          {company.email &&
            (company.email.mailto ? (
              <a href={company.email.mailto} class="footer-contact" dir="auto">
                <Mail size={15} strokeWidth={1.8} aria-hidden="true" />
                <span>{company.email.text}</span>
              </a>
            ) : (
              <span class="footer-contact" dir="auto">
                <Mail size={15} strokeWidth={1.8} aria-hidden="true" />
                <span>{company.email.text}</span>
              </span>
            ))}

          <button
            type="button"
            class="key-surface key-icon-only footer-top-btn"
            aria-label="Back to top"
            title="Back to top"
            onClick={scrollTop}
          >
            <ArrowUp size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
