import type { Metadata } from 'next'
import localFont from 'next/font/local'
import styles from './page.module.css'

const anton = localFont({
  src: './fonts/anton.woff',
  weight: '700',
  variable: '--font-dl-anton',
  display: 'swap',
})

const inter = localFont({
  src: [
    { path: './fonts/inter-regular.woff', weight: '400' },
    { path: './fonts/inter-bold.woff', weight: '700' },
  ],
  variable: '--font-dl-inter',
  display: 'swap',
})

const url = 'https://alicja.pro/dykelifter'
const description = 'Trening siłowy dla wszystkich. Indywidualne plany w Hevy, współpraca online i treningi personalne w Warszawie. Przestrzeń dla osób LGBTQ+ i neuroróżnorodnych.'

export const metadata: Metadata = {
  title: 'Dyke Lifter',
  description,
  alternates: { canonical: null },
  openGraph: {
    title: 'Dyke Lifter',
    description,
    locale: 'pl_PL',
    siteName: 'Dyke Lifter',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'Dyke Lifter',
    description,
  },
  icons: { icon: { url: '/dykelifter/dl.svg', type: 'image/svg+xml', sizes: 'any' } },
}

export default function DykeLifterLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className={`${styles.site} ${anton.variable} ${inter.variable}`}>
      {/* React hoists these tags to the head and preserves the slashless URL. */}
      <link rel="canonical" href={url} />
      <meta property="og:url" content={url} />
      {children}
    </div>
  )
}
