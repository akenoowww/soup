import { ArrowUpRight, Mail } from 'lucide-preact';
import workbenchDark from '../assets/workbench-dark.webp';
import workbenchLight from '../assets/workbench-light.webp';
import type { ResolvedTheme } from '../lib/theme';
import type { Company } from '../lib/types';
import { LinkIcon } from './LinkIcon';
import { PixelDivider } from './PixelDivider';

interface AboutSectionProps {
  company: Company;
  theme: ResolvedTheme;
}

export function AboutSection({ company, theme }: AboutSectionProps) {
  const hasContent =
    company.aboutParagraphs.length > 0 || company.links.length > 0 || company.email !== null;

  if (!hasContent) return null;

  return (
    <section id="about" tabIndex={-1} class="about-section">
      <div class="container-frame">
        <PixelDivider label="03 / ABOUT THE COMPANY" />

        <div class="about-grid">
          <div class="about-left">
            <div class="hero-eyebrow" style={{ marginBottom: '0.6rem' }}>
              <span class="ember-bullet" aria-hidden="true" />
              <span>COMPANY</span>
            </div>
            <h2 id="about-heading" class="section-heading">
              About <bdi>{company.name}</bdi>
            </h2>

            {company.aboutParagraphs.length > 0 && (
              <div class="about-prose">
                {company.aboutParagraphs.map((paragraph, index) => (
                  <p key={index} dir="auto">
                    {paragraph}
                  </p>
                ))}
              </div>
            )}

            {company.email && (
              <div style={{ marginTop: '1.35rem' }}>
                {company.email.mailto ? (
                  <a href={company.email.mailto} class="key-surface" dir="auto">
                    <Mail size={15} strokeWidth={1.9} aria-hidden="true" />
                    <span>{company.email.text}</span>
                  </a>
                ) : (
                  <span class="key-surface" dir="auto">
                    <Mail size={15} strokeWidth={1.9} aria-hidden="true" />
                    <span>{company.email.text}</span>
                  </span>
                )}
              </div>
            )}

            {company.links.length > 0 && (
              <div style={{ marginTop: '2rem' }}>
                <h3 class="detail-block-title" style={{ marginBottom: '0.65rem' }}>
                  <span class="ember-bullet" aria-hidden="true" />
                  <span>Where to find us</span>
                </h3>
                <div class="about-links-grid">
                  {company.links.map((item, idx) =>
                    item.href ? (
                      <a
                        key={idx}
                        href={item.href}
                        class="resource-row"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span class="resource-row-main" dir="auto">
                          <LinkIcon kind={item.kind} size={15} />
                          <span>{item.label}</span>
                        </span>
                        <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
                      </a>
                    ) : (
                      <span key={idx} class="resource-row resource-row-inert" dir="auto">
                        <span class="resource-row-main">
                          <LinkIcon kind={item.kind} size={15} />
                          <span>{item.label}</span>
                        </span>
                      </span>
                    ),
                  )}
                </div>
              </div>
            )}
          </div>

          <figure class="blueprint-frame studio-specimen-figure">
            <div class="specimen-caption-bar" aria-hidden="true">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                <span class="ember-bullet" />
                <span>FIG. 02 / HARDWARE SPECIMEN</span>
              </span>
              <span>ISOMETRIC</span>
            </div>
            <img
              src={theme === 'dark' ? workbenchDark : workbenchLight}
              alt=""
              width={960}
              height={536}
              loading="lazy"
              decoding="async"
              class="studio-specimen-img"
            />
          </figure>
        </div>
      </div>
    </section>
  );
}
