import type { Metadata } from 'next'
import AppShell from '@/components/app-shell'
import './globals.css'

export const metadata: Metadata = {
  title: 'WebPilot — Website Testing Workspace',
  description: 'Discover, plan and automate website tests with your own Playwright runner.',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><AppShell>{children}</AppShell></body></html>
}
