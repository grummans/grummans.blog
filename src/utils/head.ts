import { toValue, type MaybeRefOrGetter } from 'vue'
import { useHead } from '@unhead/vue'

export const SITE_TITLE = 'Grummans Blog'
export const SITE_DESCRIPTION = 'A modern blog exploring technology, development, and digital innovation'

type HeadText = MaybeRefOrGetter<string>

const pageTitle = (title: HeadText) => {
  const value = toValue(title)
  return value === SITE_TITLE ? SITE_TITLE : `${value} | ${SITE_TITLE}`
}

const description = (text: HeadText | undefined) => () => toValue(text ?? '') || SITE_DESCRIPTION

// Route head tags; values may be getters so a reused view (e.g. /tags/:tag) updates them in place.
export function usePageHead(head: { title: HeadText; description?: HeadText; type?: 'website' | 'article' }) {
  useHead({
    title: () => pageTitle(head.title),
    meta: [
      { name: 'description', content: description(head.description) },
      { property: 'og:title', content: () => toValue(head.title) },
      { property: 'og:description', content: description(head.description) },
      { property: 'og:type', content: head.type ?? 'website' },
    ],
  })
}
