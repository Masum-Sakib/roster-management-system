import type { Metadata, Viewport } from 'next'
import './globals.css'
import NavbarWrapper from '@/components/ui/NavbarWrapper'
import { CycleProvider } from '@/lib/CycleContext'

export const metadata: Metadata = {
  title: 'RosterApp',
  description: 'Shift roster management for P2M Fiverr team',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: 'var(--color-bg-page)' }}>
        <CycleProvider>
          <NavbarWrapper />
          {children}
        </CycleProvider>
      </body>
    </html>
  )
}