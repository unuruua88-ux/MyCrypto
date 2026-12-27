import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/layout/Navbar'
import Sidebar from '@/components/layout/Sidebar'
import { Providers } from '@/components/providers/Providers'
import TradingViewTicker from '@/components/dashboard/TradingViewTicker'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'MyCrypto - AI-Powered Trading Platform',
  description: 'Modern cryptocurrency trading platform with AI chart analysis',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-dark-900 text-white`}>
        <Providers>
          {/* Live Price Ticker */}
          <TradingViewTicker />

          <div className="flex h-[calc(100vh-46px)] overflow-hidden">
            {/* Sidebar */}
            <Sidebar />

            {/* Main Content */}
            <div className="flex flex-col flex-1 overflow-hidden">
              {/* Navbar */}
              <Navbar />

              {/* Page Content */}
              <main className="flex-1 overflow-y-auto p-6">
                {children}
              </main>
            </div>
          </div>
        </Providers>
      </body>
    </html>
  )
}
