<template>
  <div class="max-w-4xl mx-auto font-mono text-sm md:text-base">
    <div class="mb-6 border-b border-gruvbox-light-bg4 dark:border-gruvbox-dark-bg4 pb-4">
      <h1 class="text-xl font-bold text-gruvbox-light-yellow dark:text-gruvbox-dark-yellow mb-2">
        <span class="text-gruvbox-light-orange dark:text-gruvbox-dark-orange">$</span> ls -la ./posts
      </h1>
      <p class="text-gruvbox-light-gray dark:text-gruvbox-dark-gray">
        {{ subtitle }}
      </p>
    </div>

    <div v-if="tag" class="mb-4 text-gruvbox-light-aqua dark:text-gruvbox-dark-aqua flex gap-4 flex-wrap">
      <span>[grep filters]:</span>
      <span>tag:{{ tag }}</span>
      <RouterLink to="/posts" class="text-gruvbox-light-red dark:text-gruvbox-dark-red hover:underline">
        [ clear ]
      </RouterLink>
    </div>

    <div v-if="pagePosts.length > 0" class="overflow-x-auto">
      <table class="w-full text-left border-collapse whitespace-nowrap">
        <thead>
          <tr class="text-gruvbox-light-gray dark:text-gruvbox-dark-gray border-b border-gruvbox-light-bg4 dark:border-gruvbox-dark-bg4">
            <th class="py-2 pr-4 font-normal text-left">Permissions</th>
            <th class="py-2 pr-4 font-normal text-left">Date</th>
            <th class="py-2 font-normal text-left">Name</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="post in pagePosts"
            :key="post.slug"
            class="group hover:bg-gruvbox-light-bg1 dark:hover:bg-gruvbox-dark-bg1"
          >
            <td class="py-1 pr-4 text-gruvbox-light-green dark:text-gruvbox-dark-green">-rw-r--r--</td>
            <td class="py-1 pr-4 text-gruvbox-light-aqua dark:text-gruvbox-dark-aqua">{{ post.date }}</td>
            <td class="py-1 truncate max-w-xs sm:max-w-md">
              <RouterLink
                :to="'/posts/' + post.slug"
                class="text-gruvbox-light-fg dark:text-gruvbox-dark-fg group-hover:text-gruvbox-light-yellow dark:group-hover:text-gruvbox-dark-yellow font-bold group-hover:underline"
              >
                {{ post.slug }}.md
              </RouterLink>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-else class="py-8 text-gruvbox-light-gray dark:text-gruvbox-dark-gray">
      ls: cannot access matching files: No such file or directory
    </div>

    <div v-if="totalPages > 1" class="mt-8 flex justify-between items-center border-t border-gruvbox-light-bg4 dark:border-gruvbox-dark-bg4 pt-4">
      <button
        :disabled="currentPage === 1"
        class="px-2 py-1 text-gruvbox-light-blue dark:text-gruvbox-dark-blue hover:bg-gruvbox-light-bg1 dark:hover:bg-gruvbox-dark-bg1 disabled:opacity-50 disabled:cursor-not-allowed"
        @click="currentPage--"
      >
        &lt; prev
      </button>
      <span class="text-gruvbox-light-gray dark:text-gruvbox-dark-gray">
        page {{ currentPage }} / {{ totalPages }}
      </span>
      <button
        :disabled="currentPage === totalPages"
        class="px-2 py-1 text-gruvbox-light-blue dark:text-gruvbox-dark-blue hover:bg-gruvbox-light-bg1 dark:hover:bg-gruvbox-dark-bg1 disabled:opacity-50 disabled:cursor-not-allowed"
        @click="currentPage++"
      >
        next &gt;
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { posts, postsWithTag } from '../posts'
import { SITE_TITLE, usePageHead } from '../utils/head'

const props = defineProps<{
  tag?: string
}>()

usePageHead({
  title: () => (props.tag ? `Posts tagged ${props.tag}` : 'Posts'),
  description: () =>
    props.tag
      ? `Posts tagged ${props.tag} on ${SITE_TITLE}.`
      : 'All posts on Grummans Blog, newest first.',
})

const currentPage = ref(1)
const postsPerPage = 12

const filteredPosts = computed(() => (props.tag ? postsWithTag(props.tag) : posts))
const totalPages = computed(() => Math.ceil(filteredPosts.value.length / postsPerPage))
const pagePosts = computed(() => {
  const start = (currentPage.value - 1) * postsPerPage
  return filteredPosts.value.slice(start, start + postsPerPage)
})

const subtitle = computed(() => {
  if (props.tag) return `Showing posts tagged with "${props.tag}"`
  return 'Explore all articles, tutorials, and thoughts.'
})

watch(() => props.tag, () => {
  currentPage.value = 1
})
</script>
