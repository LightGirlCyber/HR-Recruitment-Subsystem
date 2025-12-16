// app/layout.tsx
import './globals.css'
import { Inter } from 'next/font/google'

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
})

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-white min-h-screen`}>
        {/* NO NAVBAR HERE! Each route group has its own */}
        <main className="bg-white">
          {children}
        </main>
      </body>
    </html>
  )
}