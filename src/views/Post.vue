<template>
  <div class="max-w-4xl mx-auto font-mono text-sm md:text-base">
    <div v-if="!post" class="py-16 text-gruvbox-light-red dark:text-gruvbox-dark-red">
      <div class="mb-4">
        [ERROR]: cat: ./posts/{{ slug }}.md: No such file or directory
      </div>
      <RouterLink to="/posts" class="hover:underline text-gruvbox-light-blue dark:text-gruvbox-dark-blue">
        [ cd .. ]
      </RouterLink>
    </div>

    <div v-else class="overflow-visible">
      <header class="mb-8 border border-gruvbox-light-bg4 dark:border-gruvbox-dark-bg4 p-4 text-gruvbox-light-fg dark:text-gruvbox-dark-fg bg-gruvbox-light-bg0_h dark:bg-gruvbox-dark-bg0_h overflow-x-auto">
        <div class="text-gruvbox-light-yellow dark:text-gruvbox-dark-yellow font-bold mb-2 break-normal whitespace-normal text-xl md:text-2xl">
          # {{ post.title }}
        </div>
        <div class="text-gruvbox-light-gray dark:text-gruvbox-dark-gray grid grid-cols-[100px_1fr] gap-x-2">
          <span>Date:</span>
          <span class="text-gruvbox-light-purple dark:text-gruvbox-dark-purple">{{ post.date }}</span>
          <span>Tags:</span>
          <span class="text-gruvbox-light-blue dark:text-gruvbox-dark-blue flex flex-wrap gap-2">
            <RouterLink v-for="tag in post.tags" :key="tag" :to="'/tags/' + tagSlug(tag)" class="hover:underline">
              [{{ tag }}]
            </RouterLink>
            <span v-if="post.tags.length === 0">-</span>
          </span>
          <template v-if="post.description">
            <span>Summary:</span>
            <span class="break-words">{{ post.description }}</span>
          </template>
        </div>
      </header>

      <!-- Body is compiled from Markdown at build time with raw HTML disabled. -->
      <article class="prose dark:prose-invert max-w-none mb-12 markdown-body">
        <div v-html="post.html" @click="handleContentClick"></div>
      </article>

      <footer class="border-t border-gruvbox-light-bg4 dark:border-gruvbox-dark-bg4 pt-4 mt-8 flex flex-col md:flex-row justify-between text-sm text-gruvbox-light-gray dark:text-gruvbox-dark-gray">
        <div class="flex gap-4 mb-4 md:mb-0">
          <span>Share:</span>
          <button class="hover:text-gruvbox-light-fg dark:hover:text-gruvbox-dark-fg hover:underline" @click="copyLink">
            {{ copyLabel }}
          </button>
        </div>

        <RouterLink to="/posts" class="hover:text-gruvbox-light-blue dark:hover:text-gruvbox-dark-blue hover:underline">
          <span class="text-gruvbox-light-green dark:text-gruvbox-dark-green">:q</span> (Back to list)
        </RouterLink>
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { findPost } from '../posts'
import { tagSlug } from '../utils/tags'
import { SITE_TITLE, usePageHead } from '../utils/head'

const props = defineProps<{
  slug: string
}>()

const post = computed(() => findPost(props.slug))
const copyLabel = ref('[ Copy Link ]')

usePageHead({
  title: () => post.value?.title ?? 'Post not found',
  description: () => post.value?.description || `${post.value?.title ?? 'Post not found'} — a post on ${SITE_TITLE}.`,
  type: 'article',
})

const copyLink = async () => {
  try {
    await navigator.clipboard.writeText(window.location.href)
    copyLabel.value = '[ Copied ]'
  } catch {
    copyLabel.value = '[ Copy failed ]'
  }
  setTimeout(() => {
    copyLabel.value = '[ Copy Link ]'
  }, 2000)
}

const handleContentClick = async (e: MouseEvent) => {
  const target = e.target as HTMLElement
  if (!target.classList.contains('copy-code-btn')) return

  const container = target.closest('.code-block-container')
  const codeEl = container?.querySelector('code')
  if (!codeEl) return

  try {
    await navigator.clipboard.writeText(codeEl.innerText)
    const originalText = target.innerText
    target.innerText = 'Copied!'
    target.classList.add('text-gruvbox-light-green', 'dark:text-gruvbox-dark-green')
    setTimeout(() => {
      target.innerText = originalText
      target.classList.remove('text-gruvbox-light-green', 'dark:text-gruvbox-dark-green')
    }, 2000)
  } catch (err) {
    console.error('Failed to copy code:', err)
    target.innerText = 'Failed'
  }
}
</script>

<style scoped>
/* Markdown list offsets, notably for double-digit ordered lists */
:deep(.markdown-body ol),
:deep(.markdown-body ul) {
  list-style-position: outside;
  padding-left: 2.5em;
}
:deep(.markdown-body li) {
  margin-left: 0;
  padding-left: 0.25em;
}

:deep(.markdown-body code) {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;
}
</style>
