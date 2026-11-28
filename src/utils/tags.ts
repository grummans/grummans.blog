import type { Tag } from '../types/index.ts'

export const tagSlug = (name: string) =>
  name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

// Tags are derived from content; names that slugify to the same value share one tag.
export function collectTags(posts: { tags: string[] }[]): Tag[] {
  const tags = new Map<string, Tag>()
  for (const post of posts) {
    for (const name of post.tags) {
      const slug = tagSlug(name)
      const tag = tags.get(slug)
      if (tag) tag.count++
      else tags.set(slug, { name, slug, count: 1 })
    }
  }
  return [...tags.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}
