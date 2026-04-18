import type { Metadata } from 'next'
import { Toaster } from 'react-hot-toast'
import './globals.css'

export const metadata: Metadata = {
  title: 'Nyx — Developer Software',
  description: 'Powerful software tools for modern development teams. One-time purchase, lifetime updates.',
  openGraph: {
    title: 'Nyx — Developer Software',
    description: 'Powerful software tools for modern development teams.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-nyx-bg text-white antialiased min-h-screen">
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: '#1a1a1a', color: '#f0f0f0', border: '1px solid #2a2a2a' },
          }}
        />
        {children}
      </body>
    </html>
  )
}
