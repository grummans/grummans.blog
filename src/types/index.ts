// A post compiled from content/posts/<slug>.md at build time.
export interface Post {
  slug: string
  title: string
  /** Explicit publication date, YYYY-MM-DD. */
  date: string
  description: string
  tags: string[]
  html: string
}

export interface Tag {
  name: string
  slug: string
  count: number
}
