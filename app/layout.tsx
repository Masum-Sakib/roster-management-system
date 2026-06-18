import type { Metadata } from 'next'
import './globals.css'
import Navbar from '@/components/ui/Navbar'

export const metadata: Metadata = {
  title: 'RosterApp',
  description: 'Shift roster management for P2M Fiverr team',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: 'var(--color-bg-page)' }}>
        <Navbar />
        {children}
      </body>
    </html>
  )
}