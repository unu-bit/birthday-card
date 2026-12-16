import type { Metadata, Viewport } from 'next'
import { Onest, Shantell_Sans } from 'next/font/google'
import { dateLine, party, title } from '@/lib/party'
import './globals.css'

// Ө and Ү live in the cyrillic-ext subset.
const display = Shantell_Sans({ subsets: ['cyrillic', 'cyrillic-ext', 'latin'], weight: '800', variable: '--font-display' })
const body = Onest({ subsets: ['cyrillic', 'cyrillic-ext', 'latin'], weight: ['400', '700'], variable: '--font-body' })

const description = `${dateLine}. ${party.venue.name}`

export const metadata: Metadata = {
  title,
  description,
  robots: { index: false, follow: false },
  openGraph: { title, description, type: 'website', locale: 'mn_MN' },
  twitter: { card: 'summary_large_image' },
}
export const viewport: Viewport = { themeColor: '#f497b1', viewportFit: 'cover' }

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="mn" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  )
}
