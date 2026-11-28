<template>
  <div class="max-w-4xl mx-auto font-mono text-sm md:text-base">
    <div class="mb-8 border-b border-gruvbox-light-bg4 dark:border-gruvbox-dark-bg4 pb-4">
      <h1 class="text-xl font-bold text-gruvbox-light-yellow dark:text-gruvbox-dark-yellow mb-2">
        <span class="text-gruvbox-light-orange dark:text-gruvbox-dark-orange">$</span> cat tags.json | jq 'keys'
      </h1>
      <p class="text-gruvbox-light-gray dark:text-gruvbox-dark-gray">
        [ Explore tags and topics ]
      </p>
    </div>

    <div v-if="tags.length === 0" class="py-8 text-gruvbox-light-gray dark:text-gruvbox-dark-gray">
      No tags yet.
    </div>

    <template v-else>
      <div class="mb-12">
        <h2 class="text-gruvbox-light-purple dark:text-gruvbox-dark-purple font-bold mb-4">## All Tags</h2>
        <div class="flex flex-wrap gap-4">
          <RouterLink
            v-for="tag in tags"
            :key="tag.slug"
            :to="'/tags/' + tag.slug"
            class="text-gruvbox-light-fg dark:text-gruvbox-dark-fg hover:text-gruvbox-light-yellow dark:hover:text-gruvbox-dark-yellow hover:underline"
          >
            "{{ tag.name }}": <span class="text-gruvbox-light-blue dark:text-gruvbox-dark-blue">{{ tag.count }}</span>,
          </RouterLink>
        </div>
      </div>

      <div v-if="topTagsWithPosts.length > 0">
        <h2 class="text-gruvbox-light-purple dark:text-gruvbox-dark-purple font-bold mb-4">## Top Tags Preview</h2>
        <div class="space-y-8">
          <div v-for="entry in topTagsWithPosts" :key="entry.tag.slug">
            <h3 class="text-gruvbox-light-yellow dark:text-gruvbox-dark-yellow font-bold mb-2">
              [{{ entry.tag.name }}]
            </h3>

            <ul class="space-y-1">
              <li v-for="post in entry.posts" :key="post.slug" class="flex gap-2">
                <span class="text-gruvbox-light-green dark:text-gruvbox-dark-green">-rw-r--r--</span>
                <RouterLink
                  :to="'/posts/' + post.slug"
                  class="text-gruvbox-light-fg dark:text-gruvbox-dark-fg hover:text-gruvbox-light-aqua dark:hover:text-gruvbox-dark-aqua hover:underline truncate"
                >
                  {{ post.slug }}.md
                </RouterLink>
              </li>
            </ul>
            <div class="mt-2 text-xs">
              <RouterLink
                :to="'/tags/' + entry.tag.slug"
                class="text-gruvbox-light-gray dark:text-gruvbox-dark-gray hover:text-gruvbox-light-fg dark:hover:text-gruvbox-dark-fg hover:underline"
              >
                [ view all {{ entry.tag.count }} files ... ]
              </RouterLink>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { posts, tags } from '../posts'
import { tagSlug } from '../utils/tags'
import { usePageHead } from '../utils/head'

usePageHead({ title: 'Tags', description: 'Browse every tag used across the posts.' })

const topTagsWithPosts = computed(() =>
  tags
    .slice(0, 4)
    .map((tag) => ({
      tag,
      posts: posts.filter((post) => post.tags.some((name) => tagSlug(name) === tag.slug)).slice(0, 4),
    }))
    .filter((entry) => entry.posts.length > 0),
)
</script>
