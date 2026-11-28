import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { after, describe, it } from 'node:test'
import { loadPosts, parsePost, ssgPaths } from './content.ts'
import { collectTags, tagSlug } from '../src/utils/tags.ts'
import { highlight } from '../src/utils/highlight.ts'

const tmpDirs: string[] = []
const makeContentDir = () => {
  const dir = mkdtempSync(join(tmpdir(), 'posts-'))
  tmpDirs.push(dir)
  mkdirSync(join(dir, 'posts'))
  return join(dir, 'posts')
}
after(() => tmpDirs.forEach((dir) => rmSync(dir, { recursive: true, force: true })))

describe('parsePost', () => {
  it('reads required and optional frontmatter', () => {
    const post = parsePost(
      'hello-world.md',
      '---\ntitle: Hello World\ndate: 2024-05-06\ndescription: A first post\ntags:\n  - Vue 3\n  - Testing\n---\n\n# Hi\n',
    )
    assert.equal(post.slug, 'hello-world')
    assert.equal(post.title, 'Hello World')
    assert.equal(post.date, '2024-05-06')
    assert.equal(post.description, 'A first post')
    assert.deepEqual(post.tags, ['Vue 3', 'Testing'])
    assert.match(post.html, /<h1>Hi<\/h1>/)
  })

  it('defaults the optional fields', () => {
    const post = parsePost('bare.md', '---\ntitle: Bare\ndate: "2024-01-31"\n---\nbody\n')
    assert.equal(post.description, '')
    assert.deepEqual(post.tags, [])
    assert.equal(parsePost('windows.md', '---\r\ntitle: Windows\r\ndate: 2024-01-31\r\n---\r\nbody\r\n').date, '2024-01-31')
  })

  it('rejects a missing or empty title', () => {
    assert.throws(() => parsePost('a.md', '---\ndate: 2024-01-01\n---\n'), /missing required frontmatter "title"/)
    assert.throws(() => parsePost('a.md', '---\ntitle: "  "\ndate: 2024-01-01\n---\n'), /"title"/)
  })

  it('names the post when YAML frontmatter cannot be parsed', () => {
    assert.throws(() => parsePost('broken.md', '---\ntitle: [oops\ndate: 2024-01-01\n---\n'), /content\/posts\/broken\.md: invalid frontmatter/)
  })

  it('rejects an invalid date', () => {
    assert.throws(() => parsePost('a.md', '---\ntitle: A\n---\n'), /"date"/)
    assert.throws(() => parsePost('a.md', '---\ntitle: A\ndate: 06/05/2024\n---\n'), /"date"/)
    assert.throws(() => parsePost('a.md', '---\ntitle: A\ndate: "2024-02-30"\n---\n'), /"date"/)
  })

  it('rejects unquoted YAML dates that the parser normalizes', () => {
    for (const date of ['2024-02-30', '2024-13-01', '2024-01-00', '2024-01-32']) {
      assert.throws(() => parsePost('a.md', `---\ntitle: A\ndate: ${date}\n---\n`), /"date"/)
    }
  })

  it('parses the same source twice', () => {
    const source = '---\ntitle: Twice\ndate: 2024-01-02\n---\nbody\n'
    assert.equal(parsePost('first.md', source).date, '2024-01-02')
    assert.equal(parsePost('second.md', source).date, '2024-01-02')
  })

  it('rejects an invalid slug', () => {
    assert.throws(() => parsePost('Hello_World.md', '---\ntitle: A\ndate: 2024-01-01\n---\n'), /invalid slug/)
    assert.throws(() => parsePost('Bad.md', '---\ntitle: A\ndate: 2024-01-01\n---\n'), /invalid slug/)
  })

  it('rejects malformed tags', () => {
    assert.throws(() => parsePost('a.md', '---\ntitle: A\ndate: 2024-01-01\ntags: node\n---\n'), /"tags"/)
    assert.throws(() => parsePost('a.md', '---\ntitle: A\ndate: 2024-01-01\ntags: null\n---\n'), /"tags"/)
    assert.throws(() => parsePost('a.md', '---\ntitle: A\ndate: 2024-01-01\ntags: [1, 2]\n---\n'), /"tags"/)
    assert.throws(() => parsePost('a.md', '---\ntitle: A\ndate: 2024-01-01\ntags: ["  "]\n---\n'), /empty tag/)
    assert.throws(() => parsePost('a.md', '---\ntitle: A\ndate: 2024-01-01\ntags: [Vue, vue]\n---\n'), /duplicate/)
  })

  it('escapes raw HTML in the body', () => {
    const post = parsePost(
      'xss.md',
      '---\ntitle: XSS\ndate: 2024-01-01\n---\n\n<script>alert(1)</script>\n\n<img src=x onerror="alert(2)">\n',
    )
    assert.ok(!post.html.includes('<script'), post.html)
    assert.ok(!post.html.includes('<img'), post.html)
    assert.match(post.html, /&lt;script&gt;/)
  })

  it('escapes the fence language before it reaches markup', () => {
    const post = parsePost('fence.md', '---\ntitle: F\ndate: 2024-01-01\n---\n\n```"><img src=x>\ncode\n```\n')
    assert.ok(!post.html.includes('<img'), post.html)
    assert.match(post.html, /class="language-&quot;&gt;&lt;img"/)
    assert.match(post.html, /copy-code-btn/)
  })

  it('highlights known fence languages', () => {
    const post = parsePost('code.md', '---\ntitle: C\ndate: 2024-01-01\n---\n\n```js\nconst a = 1\n```\n')
    assert.match(post.html, /hljs-keyword|language-js/)
  })
})

describe('ssgPaths', () => {
  it('expands post and tag templates from validated posts', () => {
    const posts = [
      parsePost('hello-world.md', '---\ntitle: Hello\ndate: 2024-01-01\ntags: [Vue 3]\n---\n'),
      parsePost('second.md', '---\ntitle: Second\ndate: 2024-02-01\n---\n'),
    ]
    assert.deepEqual(ssgPaths(['/', '/posts', '/posts/:slug', '/tags', '/tags/:tag'], posts), [
      '/',
      '/posts',
      '/tags',
      '/posts/hello-world',
      '/posts/second',
      '/tags/vue-3',
    ])
  })

  it('keeps only the static routes when there is no content', () => {
    assert.deepEqual(ssgPaths(['/', '/posts', '/posts/:slug', '/tags/:tag'], []), ['/', '/posts'])
  })
})

describe('loadPosts', () => {
  it('returns an empty list for an empty content directory', () => {
    assert.deepEqual(loadPosts(makeContentDir()), [])
  })

  it('returns an empty list when the directory is missing', () => {
    assert.deepEqual(loadPosts(join(makeContentDir(), 'missing')), [])
  })

  it('sorts newest first by the explicit date', () => {
    const dir = makeContentDir()
    writeFileSync(join(dir, 'older.md'), '---\ntitle: Older\ndate: 2023-01-01\n---\n')
    writeFileSync(join(dir, 'newest.md'), '---\ntitle: Newest\ndate: 2025-12-31\n---\n')
    writeFileSync(join(dir, 'middle.md'), '---\ntitle: Middle\ndate: 2024-06-15\n---\n')
    writeFileSync(join(dir, 'notes.txt'), 'ignored')
    assert.deepEqual(
      loadPosts(dir).map((post) => post.slug),
      ['newest', 'middle', 'older'],
    )
  })

  it('fails the build on malformed metadata', () => {
    const dir = makeContentDir()
    writeFileSync(join(dir, 'broken.md'), '---\ntitle: Broken\n---\n')
    assert.throws(() => loadPosts(dir), /content\/posts\/broken\.md: missing or invalid frontmatter "date"/)
  })
})

describe('tags', () => {
  it('slugifies tag names for URLs', () => {
    assert.equal(tagSlug('Vue 3'), 'vue-3')
    assert.equal(tagSlug('  C++ / Rust '), 'c-rust')
    assert.equal(tagSlug('!!!'), '')
  })

  it('counts tags across posts, merging equal slugs', () => {
    assert.deepEqual(
      collectTags([{ tags: ['Vue', 'Vue 3'] }, { tags: ['vue', 'Go'] }]).map((tag) => [tag.slug, tag.name, tag.count]),
      [
        ['vue', 'Vue', 2],
        ['go', 'Go', 1],
        ['vue-3', 'Vue 3', 1],
      ],
    )
    assert.deepEqual(collectTags([]), [])
  })
})

describe('highlight', () => {
  it('splits text into plain and matching runs', () => {
    assert.deepEqual(highlight('Hello World', 'WORLD'), [
      { text: 'Hello ', match: false },
      { text: 'World', match: true },
    ])
    assert.deepEqual(highlight('Hello', ''), [{ text: 'Hello', match: false }])
  })

  it('keeps markup characters as plain text', () => {
    const parts = highlight('<img src=x>', '<')
    assert.ok(parts.every((part) => typeof part.text === 'string' && typeof part.match === 'boolean'))
    assert.equal(parts.map((part) => part.text).join(''), '<img src=x>')
  })
})
