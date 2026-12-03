import type { MetadataRoute } from 'next'
import { profiles, SITE_URL } from '@/lib/site'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/dykelifter', ...Object.values(profiles).map(({ path }) => path)].map((path) => ({
    url: `${SITE_URL}${path}`,
  }))
}
