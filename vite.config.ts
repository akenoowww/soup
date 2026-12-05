import { defineConfig, type Plugin } from 'vite';
import preact from '@preact/preset-vite';

/**
 * 1. Preloads primary variable Latin WOFF2 fonts so headings render immediately.
 * 2. Inlines the small compiled stylesheet directly into <head> to eliminate
 *    render-blocking CSS round-trips on slow mobile connections (Lighthouse Mobile).
 */
function optimizeCriticalPath(): Plugin {
  return {
    name: 'optimize-critical-path',
    enforce: 'post',
    transformIndexHtml(html, ctx) {
      if (!ctx.bundle) return html;
      let output = html;
      const tags: Array<{ tag: string; attrs: Record<string, string | boolean>; injectTo: 'head' }> = [];

      for (const [fileName, asset] of Object.entries(ctx.bundle)) {
        if (
          fileName.endsWith('.woff2') &&
          fileName.includes('latin-wght-normal') &&
          !fileName.includes('latin-ext')
        ) {
          tags.push({
            tag: 'link',
            attrs: {
              rel: 'preload',
              as: 'font',
              type: 'font/woff2',
              href: `./${fileName}`,
              crossorigin: '',
            },
            injectTo: 'head',
          });
        }

        if (fileName.endsWith('.css') && asset.type === 'asset' && typeof asset.source === 'string') {
          // Rewrite relative font url(./...) emitted for dist/assets/*.css to ./assets/... when inlined in index.html
          const inlinedCss = asset.source.replace(/url\(\.\/([^)]+)\)/g, 'url(./assets/$1)');
          const linkPattern = new RegExp(
            `<link[^>]+href=["']\\.?/?${fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]*>`,
            'i',
          );
          if (linkPattern.test(output)) {
            output = output.replace(linkPattern, `<style>${inlinedCss}</style>`);
            delete ctx.bundle[fileName];
          }
        }
      }

      return { html: output, tags };
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [preact(), optimizeCriticalPath()],
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    cssCodeSplit: false,
    assetsInlineLimit: 4096,
    target: 'es2022',
  },
});
