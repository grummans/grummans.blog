import content from 'virtual:posts'
import type { Post, Tag } from './types'
import { collectTags, tagSlug } from './utils/tags'

// Newest first; the order is fixed when the content is compiled.
export const posts: Post[] = content

export const tags: Tag[] = collectTags(posts)

export const findPost = (slug: string) => posts.find((post) => post.slug === slug)

export const postsWithTag = (slug: string) =>
  posts.filter((post) => post.tags.some((tag) => tagSlug(tag) === slug))
