import type {Metadata} from 'next'
import {Inter} from 'next/font/google'
import {Toaster} from 'sonner'
import './globals.css'
import {StagewiseToolbar} from '@stagewise/toolbar-next'
import ReactPlugin from '@stagewise-plugins/react'
import {Providers} from './providers'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: 'Sentient Digital',
  description: 'Enrich your data with AI-powered insights',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang='en' className='light'>
      <body
        className={`${inter.variable} font-sans`}
        style={{
          backgroundColor: '#161618',
          color: '#FFFFFF',
        }}
      >
        <Providers>
          {children}
        </Providers>
        <StagewiseToolbar
          config={{
            plugins: [ReactPlugin],
          }}
        />

        <Toaster />
      </body>
    </html>
  )
}
