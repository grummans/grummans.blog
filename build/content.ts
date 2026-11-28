import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import matter from 'gray-matter'
import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js'
import type { Plugin } from 'vite'
import type { Post } from '../src/types/index.ts'
import { collectTags, tagSlug } from '../src/utils/tags.ts'

const CONTENT_DIR = 'content/posts'
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

// raw HTML stays disabled: post bodies are authored Markdown, never trusted HTML.
const md = new MarkdownIt({ html: false, linkify: true, typographer: true })

md.renderer.rules.fence = (tokens, idx) => {
  const token = tokens[idx]
  const lang = token.info.trim().split(/\s+/)[0] || 'text'
  const highlighted = hljs.getLanguage(lang)
    ? hljs.highlight(token.content, { language: lang, ignoreIllegals: true }).value
    : escapeHtml(token.content)
  // the fence language is author input, so it is escaped wherever it lands in markup
  const codeLang = escapeHtml(lang)

  return `<div class="code-block-container my-6 rounded-lg border border-gruvbox-light-bg2 dark:border-gruvbox-dark-bg1 bg-gruvbox-light-bg0_h dark:bg-gruvbox-dark-bg0_h overflow-hidden">
    <div class="flex justify-between items-center px-4 py-2 bg-gruvbox-light-bg0_s dark:bg-gruvbox-dark-bg0_s text-gruvbox-light-gray dark:text-gruvbox-dark-gray text-xs font-sans font-bold uppercase border-b border-gruvbox-light-bg2 dark:border-gruvbox-dark-bg1">
      <span>${codeLang}</span>
      <button class="copy-code-btn hover:text-gruvbox-light-fg dark:hover:text-gruvbox-dark-fg transition-colors" type="button">Copy</button>
    </div>
    <pre class="hljs !m-0 !border-0 !rounded-none !bg-transparent"><code class="language-${codeLang}">${highlighted}</code></pre>
  </div>\n`
}

const formatDate = (value: unknown) => {
  // js-yaml parses an unquoted YYYY-MM-DD into a Date, so accept both forms
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10)
  return typeof value === 'string' ? value.trim() : ''
}

export function parsePost(filename: string, source: string): Post {
  const where = `${CONTENT_DIR}/${filename}`
  const slug = filename.slice(0, -'.md'.length)

  if (!SLUG_PATTERN.test(slug)) {
    throw new Error(`${where}: invalid slug "${slug}" (use lowercase letters, digits and single dashes)`)
  }

  let parsed: ReturnType<typeof matter>
  try {
    // an empty options object bypasses gray-matter's content cache, which drops the non-enumerable
    // `matter` property (and therefore date validation) when the same source is parsed twice
    parsed = matter(source, {})
  } catch (error) {
    throw new Error(`${where}: invalid frontmatter: ${error instanceof Error ? error.message : String(error)}`, { cause: error })
  }
  const { data, content, matter: frontmatter } = parsed

  const title = typeof data.title === 'string' ? data.title.trim() : ''
  if (!title) throw new Error(`${where}: missing required frontmatter "title"`)

  const date = formatDate(data.date)
  // YAML turns unquoted dates into Date and silently rolls invalid days/months forward.
  const rawDate = data.date instanceof Date
    ? frontmatter.match(/^[ \t]*date:[ \t]*(\d{4}-\d{2}-\d{2})(?:[ \t]*(?:#.*)?)?$/m)?.[1]
    : date
  if (rawDate !== date || !DATE_PATTERN.test(date) || new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) !== date) {
    throw new Error(`${where}: missing or invalid frontmatter "date" (expected YYYY-MM-DD)`)
  }

  if (data.description !== undefined && typeof data.description !== 'string') {
    throw new Error(`${where}: frontmatter "description" must be a string`)
  }
  const description = data.description?.trim() ?? ''

  const rawTags: unknown = data.tags === undefined ? [] : data.tags
  if (!Array.isArray(rawTags) || rawTags.some((tag) => typeof tag !== 'string')) {
    throw new Error(`${where}: frontmatter "tags" must be an array of strings`)
  }
  const tags = (rawTags as string[]).map((tag) => tag.trim())
  const tagSlugs = tags.map(tagSlug)
  if (tagSlugs.some((tag) => !tag)) {
    throw new Error(`${where}: frontmatter "tags" must not contain empty tag names`)
  }
  if (new Set(tagSlugs).size !== tagSlugs.length) {
    throw new Error(`${where}: frontmatter "tags" contains duplicate tag names`)
  }

  return { slug, title, date, description, tags, html: md.render(content) }
}

export function loadPosts(dir = CONTENT_DIR): Post[] {
  const root = resolve(dir)
  if (!existsSync(root)) return []

  const filenames = readdirSync(root)
    .filter((filename) => filename.endsWith('.md'))
    .sort()

  const seen = new Set<string>()
  for (const filename of filenames) {
    const key = filename.toLowerCase()
    if (seen.has(key)) throw new Error(`${dir}: duplicate slug "${filename}"`)
    seen.add(key)
  }

  return filenames
    .map((filename) => parsePost(filename, readFileSync(join(root, filename), 'utf8')))
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
}

// Static generation cannot render a template path, so post and tag routes are expanded from the
// validated content; `:` paths coming from the router are dropped.
export function ssgPaths(routePaths: string[], posts: Post[]): string[] {
  return [
    ...routePaths.filter((path) => !path.includes(':')),
    ...posts.map((post) => `/posts/${post.slug}`),
    ...collectTags(posts).map((tag) => `/tags/${tag.slug}`),
  ]
}

export function postsPlugin(): Plugin {
  const virtualId = 'virtual:posts'
  const resolvedId = '\0' + virtualId
  const contentDir = resolve(CONTENT_DIR)

  return {
    name: 'blog-posts',
    resolveId: (id) => (id === virtualId ? resolvedId : null),
    load: (id) => (id === resolvedId ? `export default ${JSON.stringify(loadPosts())}` : null),
    configureServer(server) {
      server.watcher.add(contentDir)
      const reload = (file: string) => {
        if (!resolve(file).startsWith(contentDir)) return
        const module = server.moduleGraph.getModuleById(resolvedId)
        if (module) void server.moduleGraph.invalidateModule(module)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('add', reload).on('change', reload).on('unlink', reload)
    },
  }
}
