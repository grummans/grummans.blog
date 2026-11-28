import { ViteSSG } from 'vite-ssg'
import './style.css'
import './assets/highlight-gruvbox.css'
import App from './App.vue'
import { routes } from './router'
import { initDarkMode } from './utils/darkMode'

// vite-ssg renders every route on the server and hydrates it in the browser.
export const createApp = ViteSSG(App, { routes }, ({ isClient }) => {
  // theme setup touches localStorage and document, so it is browser-only
  if (isClient) initDarkMode()
})
