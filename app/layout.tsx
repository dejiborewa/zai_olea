import type { Metadata } from 'next'
import { Rubik } from 'next/font/google'
import Script from 'next/script'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import './globals.css'

const rubik = Rubik({
  variable: '--font-rubik',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'Zai Olea — Scent for Body & Home',
  description: 'Premium body oils and home diffusers crafted for the senses.',
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${rubik.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <Script
          src="https://js.paystack.co/v1/inline.js"
          strategy="beforeInteractive"
        />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
