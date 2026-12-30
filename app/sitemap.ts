import type { MetadataRoute } from 'next'
import { articleUrl, articles } from './articles/registry'

// Generated rather than hand-written: an article added to registry.ts must not
// need a second edit here to be indexed. The hand-written public/sitemap.xml it
// replaced had already drifted from the registry.
export const dynamic = 'force-static'

const SITE = 'https://tao-hpu.github.io'

// Paths are written without a trailing slash and without .html, matching
// trailingSlash: false in next.config.mjs and the URLs already indexed.
const PAGES: { path: string; changeFrequency: 'weekly' | 'monthly'; priority: number }[] = [
  { path: '/', changeFrequency: 'weekly', priority: 1.0 },
  { path: '/research', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/building', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/opensource', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/articles', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/music', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/music/perfectly-innocent', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/music/radio-edit', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/music/she-did-the-rest', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/music/a-little-louder', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/music/wheres-your-friend', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/music/table-for-three', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/music/off-the-record', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/music/exactly-my-type', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/music/out-back', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/music/save-me-this-dance', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/music/perfectly-innocent-song', changeFrequency: 'monthly', priority: 0.5 },
]

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...PAGES.map((p) => ({
      url: p.path === '/' ? `${SITE}/` : `${SITE}${p.path}`,
      changeFrequency: p.changeFrequency,
      priority: p.priority,
    })),
    ...articles.map((a) => ({
      url: articleUrl(a),
      lastModified: a.updated ?? a.date,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ]
}
