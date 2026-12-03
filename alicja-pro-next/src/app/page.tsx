import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { SITE_URL } from '@/lib/site'
import styles from './home.module.css'

const archivoBlack = localFont({
  src: './home-assets/archivo-black.woff2',
  weight: '400',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Alicja Pro',
  description: null,
  alternates: { canonical: null },
  icons: { icon: { url: '/ap.svg', type: 'image/svg+xml', sizes: 'any' } },
  openGraph: { title: 'Alicja Pro', siteName: 'Alicja Pro', locale: 'pl_PL', type: 'website' },
  twitter: { card: 'summary', title: 'Alicja Pro' },
}

export const viewport: Viewport = { themeColor: '#000000' }

export default function HomePage() {
  return (
    <main className={styles.home}>
      {/* Keep the canonical URL slashless on the static export. */}
      <link rel="canonical" href={SITE_URL} />
      <h1 className={`${styles.wordmark} ${archivoBlack.className}`}>
        <span>ALICJA</span>{' '}
        <span className={styles.secondLine}>PRO</span>
      </h1>
    </main>
  )
}
