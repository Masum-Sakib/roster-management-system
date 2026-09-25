import type { Metadata }                            from 'next'
import { Bricolage_Grotesque, Fraunces, JetBrains_Mono, Geist } from 'next/font/google'
import './globals.css'
import { CycleProvider }  from '@/lib/CycleContext'
import { UserProvider }   from '@/lib/UserContext'
import NavbarWrapper     from '@/components/ui/NavbarWrapper'
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const bricolage = Bricolage_Grotesque({
  subsets:  ['latin'],
  weight:   ['200', '400', '800'],
  variable: '--font-body',
  display:  'swap',
})

const fraunces = Fraunces({
  subsets:  ['latin'],
  weight:   ['200', '800'],
  variable: '--font-display',
  display:  'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets:  ['latin'],
  weight:   ['400', '700'],
  variable: '--font-mono',
  display:  'swap',
})

export const metadata: Metadata = {
  title:       'RosterApp — P2M',
  description: '24/7 shift roster management for Project 2morrow Software Ltd',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={cn(bricolage.variable, fraunces.variable, jetbrainsMono.variable, "font-sans", geist.variable)}
    >
      <body>
        <UserProvider>
          <CycleProvider>
            <NavbarWrapper>
              {children}
            </NavbarWrapper>
          </CycleProvider>
        </UserProvider>
      </body>
    </html>
  )
}