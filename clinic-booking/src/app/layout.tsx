import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Infinite Clinic',
  description: 'Clinic Booking System',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-gray-100 text-gray-900 antialiased">
        {children}
      </body>
    </html>
  )
}
