import type { Metadata } from 'next'
import './globals.css'
import AppLayout from '../components/layout/AppLayout'

export const metadata: Metadata = {
  title: 'AegisOps',
  description: 'Autonomous Software Operations Layer',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <AppLayout>{children}</AppLayout>
      </body>
    </html>
  )
}

