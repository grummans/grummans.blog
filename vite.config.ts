import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import type { ViteSSGOptions } from 'vite-ssg'
import vue from '@vitejs/plugin-vue'

import { loadPosts, postsPlugin, ssgPaths } from './build/content.ts'

const ssgOptions: ViteSSGOptions = {
  // one directory per route so /posts/<slug> and /tags/<tag> work with or without a trailing slash
  dirStyle: 'nested',
  includedRoutes: (paths) => ssgPaths(paths, loadPosts()),
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    postsPlugin(),
  ],
  ssgOptions,
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  }
})
