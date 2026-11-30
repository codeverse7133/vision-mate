import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'WebPilot — Website Testing Workspace',
  description: 'Discover, plan, and automate website tests with your own browser runner.',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>
}
