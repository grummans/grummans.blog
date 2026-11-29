# grummans.blog

A local-first personal blog. Posts are plain Markdown committed to this repository; the site is
compiled to static files at build time and served by Nginx from a Docker image. There is no backend,
no database and no runtime API. Every route is pre-rendered to HTML with Vite SSG and hydrated in
the browser.

Stack: Vue 3 + Vite + TypeScript + Tailwind CSS (Gruvbox/terminal look), `vite-ssg` + `@unhead/vue`
for static HTML generation and per-route head tags, `markdown-it` + `highlight.js` for build-time
Markdown, two-stage Docker/Nginx delivery.

## Requirements

- Node.js 24 (same major version as CI and the Docker builder stage)
- npm 11+
- Docker, only if you want to build the image locally

## Commands

```bash
npm ci           # clean install from package-lock.json
npm run dev      # dev server on http://localhost:5173
npm test         # content pipeline tests (node:test, no extra dependencies)
npm run build    # type check + static generation into dist/
npm run preview  # serve the built dist/ locally (uses trailing-slash directory URLs)
```

## Writing a post

1. Create `content/posts/<slug>.md`. The filename (without `.md`) is the slug and becomes
   `/posts/<slug>` in the URL: lowercase letters, digits and single dashes only
   (`my-first-post.md`, not `My_First_Post.md`).
2. Add frontmatter and Markdown body:

```md
---
title: Hello, world
date: 2025-01-02
description: A one-line summary used by search and the post header.
tags: [Vue, Tooling]
---

# Hello

Markdown body. Raw HTML is escaped, so `<div>markup</div>` is displayed as text.
```

- `title` — required, must be non-empty.
- `date` — required, `YYYY-MM-DD` (quoted or unquoted). This is the publication date and the only
  thing that decides ordering; git commit time and file modification time are ignored.
- `description` — optional string, used by search and the post header.
- `tags` — optional array of non-empty strings. Each tag gets `/tags/<slugified-name>`.

3. `npm run dev` (or `npm run build`) and check the post. Commit it; CI republishes the image.

`content/posts/` may be empty: the site builds and every page shows an empty state, so nothing needs
to be committed before the first article exists.

### Images

Put files in `public/images/` and reference them with an absolute URL:

```md
![Terminal screenshot](/images/terminal.png)
```

Only files under `public/` are copied into the build as-is; other local paths are not resolved.

### Build-time validation

`npm run build` (and therefore CI and the Docker image) fails, naming the offending file, when:

- the filename is not a valid slug,
- `title` is missing or blank,
- `date` is missing, not `YYYY-MM-DD`, or not a real calendar date (`2025-02-30`),
- `description` is present but not a string,
- `tags` is not an array of strings, contains an empty tag name, or repeats a tag.

The same checks run in `npm test` together with ordering, empty-content and output-safety
assertions.

## How content reaches the page

`build/content.ts` is a small Vite plugin that reads `content/posts/*.md` during the build, parses
frontmatter with `gray-matter`, renders the body with `markdown-it` (raw HTML disabled) and
`highlight.js`, and exposes the result as the `virtual:posts` module. Pages read that module through
`src/posts.ts`, so the browser never parses Markdown and no content is fetched at runtime. Editing a
post during `npm run dev` reloads the page.

## Static generation

`npm run build` runs `vite-ssg build`. It renders each route on the server, writes one directory per
route, and then hydrates that markup in the browser:

```
dist/index.html                 /
dist/posts/index.html           /posts
dist/posts/<slug>/index.html    /posts/<slug>   (one per post)
dist/tags/index.html            /tags
dist/tags/<tag>/index.html      /tags/<tag>     (one per tag)
dist/about/index.html           /about
dist/search/index.html          /search
```

Post and tag pages are enumerated from the same validated Markdown data as the UI, so a template path
such as `/posts/:slug` is never written to disk. With zero posts the build still produces the five
base pages and the empty states.

Each generated page contains its real content in the HTML source (an article has its title, date,
tags and rendered body), plus a route-specific `<title>`, meta description and `og:title`,
`og:description`, `og:type` tags, managed with `@unhead/vue` (`src/utils/head.ts`). Browser-only state
(the greeting hour and the stored theme) is applied after hydration, so the server and client markup
match.

## Structure

```
content/posts/        Markdown posts (slug = filename)
public/images/        Images served at /images/...
build/content.ts      Build-time loader, validation, Markdown rendering, SSG route list
build/content.test.ts Tests for loading, validation, ordering, escaping and route enumeration
src/posts.ts          Sorted posts and derived tags for the UI
src/router/index.ts   Route table (vite-ssg creates the router)
src/utils/head.ts     Per-route title, description and social meta tags
src/views/            Home, Posts, Post, Tags, Search, About
```

Routes keep `/posts`, `/posts/:slug`, `/tags` and `/tags/:tag`; Nginx's
`try_files $uri $uri/ /index.html` serves the generated directory for a deep link with or without a
trailing slash, and assets are linked by absolute `/assets/...` paths so they load from nested routes.

## Security notes

- Raw HTML is disabled in Markdown, and `v-html` is only used for markup generated during the build
  from validated content.
- A fence language is escaped before it is placed in `language-...` markup attributes.
- Post titles and descriptions are escaped in the visible page and in the generated head tags.
- Search results are highlighted by rendering plain text segments, not HTML strings.
- There are no API URLs, no `.env` files and no proxy configuration in the repository; `.env*` is
  ignored by git and excluded from the Docker build context.
- Production builds keep Vite's default (disabled) source maps.

## Docker and CI

```bash
docker build -t grummans.blog .
docker run --rm -p 5173:5173 grummans.blog
```

The image is Nginx on port 5173 serving `dist/` as non-root.

- `.github/workflows/ci.yml` runs `npm ci`, `npm test` and `npm run build` on pull requests and on
  `main`. After a successful build on `main` (or a manual CI run on `main`), it calls the reusable
  `.github/workflows/publish.yml` to push `ghcr.io/<owner>/<repo>` (`latest` and the commit SHA).
  Publish never runs for pull requests or after a failed test/build. It builds the image locally,
  blocks publication if Trivy finds HIGH/CRITICAL OS or library vulnerabilities, then logs in and pushes
  the exact scanned image. The scanner's vulnerability database must be reachable. Publish uses `GITHUB_TOKEN` with
  `contents: read` and `packages: write` only in the publish job.
  Dependabot checks pinned GitHub Actions weekly for updates.

On `main`, the deploy job starts only after publishing succeeds. It joins Headscale with an ephemeral,
  tagged CI node, then uses a restricted SSH key to run `deploy/deploy.sh` on server `100.64.0.4`.
  The server pulls the full commit-SHA image, updates `personal-blog/.env`, checks the homepage,
  and restores the previous SHA if the new deployment fails. The Compose template is in
  `deploy/compose.yaml`; the server copy lives at `/home/grummans/personal-blog/compose.yaml`.
  `BLOG_HEADSCALE_AUTHKEY` and `BLOG_DEPLOY_SSH_KEY` are GitHub Actions secrets; renew the
  Headscale pre-auth key before its 90-day expiration. Telegram notifications are not configured yet.

## Limitations

- Unknown post slugs still answer with the generated not-found view and an HTTP 200 rather than a real
  404, because Nginx falls back to `index.html` for unknown paths.
- No canonical URL, `og:url` or sitemap is generated: there is no production domain to absolute-ify
  them against yet.
- Search is a simple client-side match over title, description and tags — no full-text index and no
  pagination for results.
- Static generation ships the same content twice (HTML plus the client bundle), which is the trade-off
  of hydrating an interactive UI.
