<template>
  <div class="max-w-4xl mx-auto font-mono text-sm md:text-base">
    <div class="mb-8 border-b border-gruvbox-light-bg4 dark:border-gruvbox-dark-bg4 pb-4">
      <h1 class="text-xl font-bold text-gruvbox-light-yellow dark:text-gruvbox-dark-yellow mb-2">
        <span class="text-gruvbox-light-orange dark:text-gruvbox-dark-orange">$</span> telescope find_files
      </h1>
    </div>

    <div class="mb-8 p-4 border border-gruvbox-light-bg4 dark:border-gruvbox-dark-bg4 bg-gruvbox-light-bg0_h dark:bg-gruvbox-dark-bg0_h shadow-[4px_4px_0_0_#a89984] dark:shadow-[4px_4px_0_0_#7c6f64] text-gruvbox-light-gray dark:text-gruvbox-dark-gray">
      <div class="flex items-center border-b border-gruvbox-light-bg4 dark:border-gruvbox-dark-bg4 pb-2">
        <span class="text-gruvbox-light-blue dark:text-gruvbox-dark-blue mr-2">&gt;</span>
        <input
          v-model="query"
          type="text"
          placeholder="Search titles, descriptions and tags..."
          aria-label="Search posts"
          class="flex-1 bg-transparent border-none focus:outline-none text-gruvbox-light-fg dark:text-gruvbox-dark-fg placeholder-gruvbox-light-bg4 dark:placeholder-gruvbox-dark-bg4 outline-none active:outline-none"
          autofocus
        >
      </div>
    </div>

    <div v-if="query.trim()">
      <div class="mb-4 text-gruvbox-light-aqua dark:text-gruvbox-dark-aqua">
        Matches found: {{ results.length }}
      </div>

      <ul v-if="results.length > 0" class="space-y-4">
        <li v-for="post in results" :key="post.slug" class="group">
          <div class="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2">
            <span class="text-gruvbox-light-green dark:text-gruvbox-dark-green whitespace-nowrap">./posts/</span>
            <RouterLink
              :to="'/posts/' + post.slug"
              class="text-gruvbox-light-fg dark:text-gruvbox-dark-fg font-bold group-hover:underline truncate"
            >
              <HighlightedText :text="post.slug + '.md'" :query="query" />
            </RouterLink>
          </div>

          <div class="pl-0 sm:pl-8 mt-1 text-gruvbox-light-gray dark:text-gruvbox-dark-gray text-sm">
            <span class="text-gruvbox-light-purple dark:text-gruvbox-dark-purple">Line 1: </span>
            <HighlightedText :text="post.title" :query="query" />
          </div>

          <div v-if="post.description" class="pl-0 sm:pl-8 text-gruvbox-light-gray dark:text-gruvbox-dark-gray text-sm">
            <span class="text-gruvbox-light-purple dark:text-gruvbox-dark-purple">Line 2: </span>
            <HighlightedText :text="post.description" :query="query" />
          </div>

          <div v-if="post.tags.length > 0" class="pl-0 sm:pl-8 text-sm">
            <RouterLink
              v-for="tag in post.tags"
              :key="tag"
              :to="'/tags/' + tagSlug(tag)"
              class="text-gruvbox-light-blue dark:text-gruvbox-dark-blue hover:underline mr-2"
            >
              [{{ tag }}]
            </RouterLink>
          </div>
        </li>
      </ul>

      <div v-else class="py-8 text-gruvbox-light-gray dark:text-gruvbox-dark-gray">
        No matching files.
      </div>
    </div>

    <div v-else-if="posts.length === 0" class="py-8 text-gruvbox-light-gray dark:text-gruvbox-dark-gray">
      No files found.
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
      <div>
        <h3 class="text-gruvbox-light-yellow dark:text-gruvbox-dark-yellow mb-2 font-bold">[ Quick Jumps ]</h3>
        <ul class="space-y-1">
          <li v-for="post in recentPosts" :key="post.slug">
            <span class="text-gruvbox-light-gray dark:text-gruvbox-dark-gray mr-2">*</span>
            <RouterLink
              :to="'/posts/' + post.slug"
              class="text-gruvbox-light-blue dark:text-gruvbox-dark-blue hover:underline hover:text-gruvbox-light-aqua dark:hover:text-gruvbox-dark-aqua truncate block max-w-[200px] sm:max-w-xs"
            >
              {{ post.slug }}.md
            </RouterLink>
          </li>
        </ul>
      </div>

      <div v-if="popularTags.length > 0">
        <h3 class="text-gruvbox-light-yellow dark:text-gruvbox-dark-yellow mb-2 font-bold">[ Top Tags ]</h3>
        <div class="flex flex-wrap gap-2">
          <RouterLink
            v-for="tag in popularTags"
            :key="tag.slug"
            :to="'/tags/' + tag.slug"
            class="text-gruvbox-light-gray dark:text-gruvbox-dark-gray hover:text-gruvbox-light-fg dark:hover:text-gruvbox-dark-fg hover:underline"
          >
            {{ tag.name }}({{ tag.count }})
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import HighlightedText from '../components/HighlightedText.vue'
import { posts, tags } from '../posts'
import { tagSlug } from '../utils/tags'
import { usePageHead } from '../utils/head'

usePageHead({ title: 'Search', description: 'Search posts by title, description and tags.' })

const query = ref('')

const recentPosts = posts.slice(0, 5)
const popularTags = tags.slice(0, 10)

const results = computed(() => {
  const needle = query.value.trim().toLowerCase()
  if (!needle) return []
  return posts.filter((post) =>
    [post.title, post.description, ...post.tags].some((field) => field.toLowerCase().includes(needle)),
  )
})
</script>
