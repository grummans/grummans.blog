import type { RouteRecordRaw } from 'vue-router'
import Home from '../views/Home.vue'
import About from '../views/About.vue'
import Posts from '../views/Posts.vue'
import Post from '../views/Post.vue'
import Tags from '../views/Tags.vue'
import Search from '../views/Search.vue'

// vite-ssg builds the router (memory history on the server, web history in the browser).
export const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: Home
  },
  {
    path: '/about',
    name: 'about',
    component: About
  },
  {
    path: '/posts',
    name: 'posts',
    component: Posts
  },
  {
    path: '/posts/:slug',
    name: 'post',
    component: Post,
    props: true
  },
  {
    path: '/tags',
    name: 'tags',
    component: Tags
  },
  {
    path: '/tags/:tag',
    name: 'tag',
    component: Posts,
    props: true
  },
  {
    path: '/search',
    name: 'search',
    component: Search
  }
]
