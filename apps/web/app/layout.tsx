import type { Metadata, Viewport } from 'next'
import './globals.css'
import AnnouncementBar from '../components/AnnouncementBar'
import Footer from '../components/Footer'

export const metadata: Metadata = {
  title: 'Melting Love',
  description: 'Handcrafted candles made with love - Create the perfect ambiance',
  icons: {
    icon: [
      { url: '/melting_candles_logo.png', type: 'image/png' },
    ],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="flex flex-col min-h-screen">
        <AnnouncementBar />
        <div className="flex-1">
          {children}
        </div>
        <Footer />
      </body>
    </html>
  )
}

