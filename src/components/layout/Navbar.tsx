'use client'

import AlertBell from '@/components/alerts/AlertBell'
import WalletButton from '@/components/wallet/WalletButton'
import AuthButton from '@/components/auth/AuthButton'
import SearchBox from '@/components/layout/SearchBox'

export default function Navbar() {
  return (
    <header className="h-16 bg-dark-800 border-b border-dark-600 flex items-center justify-between px-6">
      {/* Search */}
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        <SearchBox />
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-4">
        {/* Market Status */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-dark-700 rounded-lg">
          <span className="w-2 h-2 bg-accent-green rounded-full animate-pulse"></span>
          <span className="text-sm text-dark-400">Market Open</span>
        </div>

        {/* Notifications */}
        <AlertBell />

        {/* Wallet Connect */}
        <WalletButton />

        {/* Auth Button */}
        <AuthButton />
      </div>
    </header>
  )
}
