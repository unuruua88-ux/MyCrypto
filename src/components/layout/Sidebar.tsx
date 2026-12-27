'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  LineChart,
  Wallet,
  Brain,
  History,
  Bell,
  Settings,
  TrendingUp,
  Crown,
} from 'lucide-react'

const menuItems = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Markets', href: '/markets', icon: TrendingUp },
  { name: 'Portfolio', href: '/portfolio', icon: Wallet },
  { name: 'AI Analysis', href: '/ai-analysis', icon: Brain },
  { name: 'Trade', href: '/trade', icon: LineChart },
  { name: 'History', href: '/history', icon: History },
  { name: 'Alerts', href: '/alerts', icon: Bell },
  { name: 'Pricing', href: '/pricing', icon: Crown },
  { name: 'Settings', href: '/settings', icon: Settings },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 bg-dark-800 border-r border-dark-600 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-dark-600">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-accent-purple to-accent-red rounded-xl flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg">MyCrypto</h1>
            <p className="text-xs text-dark-400">Pro Platform</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => {
          const isActive = pathname === item.href
          const Icon = item.icon

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-accent-blue/10 text-accent-blue border-l-2 border-accent-blue'
                  : 'text-dark-400 hover:text-white hover:bg-dark-700'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.name}</span>
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-dark-600">
        <div className="card-hover p-4 bg-gradient-to-r from-accent-purple/10 to-accent-blue/10 border-accent-purple/20">
          <p className="text-sm font-medium">Upgrade to Pro</p>
          <p className="text-xs text-dark-400 mt-1">Get unlimited AI analysis</p>
          <Link href="/pricing" className="btn-primary w-full mt-3 text-sm flex items-center justify-center gap-2">
            <Crown className="w-4 h-4" />
            Upgrade Now
          </Link>
        </div>
      </div>
    </aside>
  )
}
