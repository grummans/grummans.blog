<template>
  <template v-for="(part, index) in parts" :key="index"
    ><span
      v-if="part.match"
      class="bg-gruvbox-light-yellow text-gruvbox-light-bg dark:bg-gruvbox-dark-yellow dark:text-gruvbox-dark-bg px-1"
      >{{ part.text }}</span
    ><template v-else>{{ part.text }}</template></template
  >
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { highlight } from '../utils/highlight'

const props = defineProps<{
  text: string
  query: string
}>()

const parts = computed(() => highlight(props.text, props.query))
</script>
