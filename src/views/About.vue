<template>
  <div class="max-w-4xl mx-auto font-mono text-sm md:text-base">
    <div class="mb-8 border-b border-gruvbox-light-bg4 dark:border-gruvbox-dark-bg4 pb-4">
      <h1 class="text-2xl font-bold text-gruvbox-light-yellow dark:text-gruvbox-dark-yellow mb-2">
        <span class="text-gruvbox-light-orange dark:text-gruvbox-dark-orange">$</span> cat ABOUT.md
      </h1>
    </div>

    <!-- Content -->
    <div class="prose max-w-none text-gruvbox-light-fg dark:text-gruvbox-dark-fg">
      <p class="mb-4">
        <span class="text-gruvbox-light-gray dark:text-gruvbox-dark-gray">/* TODO: I have many things to do */</span>
      </p>
      <p>
        Hi, I'm Grummans. This is my personal blog.
      </p>

      <p>
        Thanks for stopping by. I'd be happy if something here helps you learn a thing or two. If I remember correctly, Leo Messi once said, “Men shouldn't talk too much about themselves.” So I won't say much more about myself. If you'd like to get in touch, my contact details are below. ^^
      </p>

      <h2 class="text-gruvbox-light-green dark:text-gruvbox-dark-green mt-8 font-bold">Contact</h2>
      <ul class="list-none pl-0">
        <li>- GitHub: <a href="https://github.com/grummans" class="text-gruvbox-light-blue dark:text-gruvbox-dark-blue hover:underline">@grummans</a></li>
        <li>- Email: <a href="mailto:nguyenhaikiller@gmail.com" class="text-gruvbox-light-blue dark:text-gruvbox-dark-blue hover:underline">nguyenhaikiller@gmail.com</a></li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { usePageHead } from '../utils/head'

usePageHead({ title: 'About', description: 'Who writes this blog and how to get in touch.' })
</script>
