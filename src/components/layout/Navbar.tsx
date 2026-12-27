'use client'

import { useState } from 'react'
import { Search, Bell } from 'lucide-react'
import WalletButton from '@/components/wallet/WalletButton'
import AuthButton from '@/components/auth/AuthButton'

export default function Navbar() {
  const [searchQuery, setSearchQuery] = useState('')

  return (
    <header className="h-16 bg-dark-800 border-b border-dark-600 flex items-center justify-between px-6">
      {/* Search */}
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
          <input
            type="text"
            placeholder="Search coins, pairs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-dark w-full pl-10"
          />
        </div>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-4">
        {/* Market Status */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-dark-700 rounded-lg">
          <span className="w-2 h-2 bg-accent-green rounded-full animate-pulse"></span>
          <span className="text-sm text-dark-400">Market Open</span>
        </div>

        {/* Notifications */}
        <button className="relative p-2 hover:bg-dark-700 rounded-lg transition-colors">
          <Bell className="w-5 h-5 text-dark-400" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-accent-red rounded-full"></span>
        </button>

        {/* Wallet Connect */}
        <WalletButton />

        {/* Auth Button */}
        <AuthButton />
      </div>
    </header>
  )
}
