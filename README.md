# Soup Project Directory

A static frontend for the new trysoup.dev. The site reads company and project content from `./site.json` at runtime. Each project has a shareable route at `/#/projects/<id>`.

## Build

With Node.js 20 or newer, run this command from the repository root:

```sh
npm ci && npm run build
```

The command creates `dist/` and `dist.zip`. The archive contains `index.html` and `site.json` at its root.

## Preview

```sh
python3 -m http.server 4173 --directory dist --bind 127.0.0.1
```

Open [the home page](http://127.0.0.1:4173/) or [a project page](http://127.0.0.1:4173/#/projects/soup-cli). To preview the stress dataset, replace `dist/site.json` with `data/site.stress.json` and reload. Running `npm run build` restores the original content.

## Design notes

The site is for first-time visitors without a technical background. The opening screen explains what the company does, and the complete catalog pairs each project's purpose with its intended audience and availability.

The workbench and labeled status badges show which tools are usable today. The full catalog fits on one page, with search, filters, and a compact view for longer lists. Project pages bring together documentation, installation instructions, and related projects. Fonts and decorative artwork are bundled for offline use. The interface renders data as plain text and allows only HTTP, HTTPS, and mailto links.

Next, I would test ten-second comprehension with non-technical readers using several datasets and use their feedback to refine the opening screen.

AI tools (Antigravity / Gemini, OpenAI Codex, and image generation) assisted with the isometric illustration, decorative imagery, code, and browser verification.
