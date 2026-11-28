<template>
  <div class="flex flex-col min-h-[70vh] font-mono justify-center pl-8 md:pl-24 lg:pl-32 xl:pl-48 py-12">
    <div class="text-gruvbox-light-yellow dark:text-gruvbox-dark-yellow mb-8 md:mb-12 font-bold text-sm md:text-base">
      Good {{ timeOfDay }}, Grummans
    </div>

    <div class="mb-8 md:mb-10">
      <h2 class="text-gruvbox-light-orange dark:text-gruvbox-dark-orange font-bold mb-2">Recent files</h2>
      <ul v-if="recentPosts.length > 0" class="flex flex-col space-y-1">
        <li v-for="(post, index) in recentPosts" :key="post.slug" class="flex items-center group">
          <span class="text-gruvbox-light-gray dark:text-gruvbox-dark-gray mr-2 select-none">
            <span v-if="index === 0" class="group-hover:hidden">•</span>
            <span v-else class="group-hover:hidden">◦</span>
            <span class="hidden group-hover:inline">▸</span>
          </span>
          <RouterLink
            :to="'/posts/' + post.slug"
            class="flex items-center space-x-4 w-full"
            :class="index === 0 ? 'text-gruvbox-light-yellow dark:text-gruvbox-dark-yellow group-hover:text-gruvbox-light-yellow dark:group-hover:text-gruvbox-dark-yellow' : 'text-gruvbox-light-yellow/70 dark:text-gruvbox-dark-yellow/70 group-hover:text-gruvbox-light-yellow dark:group-hover:text-gruvbox-dark-yellow text-gruvbox-light-orange dark:text-gruvbox-dark-orange opacity-80 group-hover:opacity-100'"
          >
            <span class="truncate">{{ post.slug }}.md</span>
            <span class="text-xs flex-shrink-0 text-gruvbox-light-gray dark:text-gruvbox-dark-gray group-hover:text-gruvbox-light-aqua dark:group-hover:text-gruvbox-dark-aqua">{{ post.date }}</span>
          </RouterLink>
        </li>
      </ul>
      <div v-else class="text-gruvbox-light-gray dark:text-gruvbox-dark-gray">
        No files found.
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { posts } from '../posts'
import { SITE_TITLE, usePageHead } from '../utils/head'

usePageHead({ title: SITE_TITLE })

const recentPosts = posts.slice(0, 5)

// The hour is only known in the browser, so the greeting is filled in after mounting (hydration parity).
let cachedTimeOfDay = ''
const timeOfDay = ref('day')
onMounted(() => {
  if (!cachedTimeOfDay) {
    const hour = new Date().getHours()
    cachedTimeOfDay = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'
  }
  timeOfDay.value = cachedTimeOfDay
})
</script>
