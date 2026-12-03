import type { Metadata } from 'next'
import { SITE_URL } from './site'

export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    authors: [{ name: 'Alicja', url: SITE_URL }],
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: 'Alicja.pro',
      locale: 'pl_PL',
      type: 'website',
    },
    twitter: { card: 'summary', title, description },
  }
}
