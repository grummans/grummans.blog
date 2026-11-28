/// <reference types="vite/client" />

declare module 'virtual:posts' {
  import type { Post } from './types'
  const posts: Post[]
  export default posts
}
