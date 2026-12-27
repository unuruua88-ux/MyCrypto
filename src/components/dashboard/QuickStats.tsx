'use client'

import { TrendingUp, TrendingDown, DollarSign, BarChart3, Activity } from 'lucide-react'

const stats = [
  {
    name: 'Portfolio Value',
    value: '$24,563.00',
    change: '+12.5%',
    isPositive: true,
    icon: DollarSign,
  },
  {
    name: 'Total Profit/Loss',
    value: '$3,241.50',
    change: '+8.2%',
    isPositive: true,
    icon: TrendingUp,
  },
  {
    name: 'BTC Dominance',
    value: '52.4%',
    change: '-0.8%',
    isPositive: false,
    icon: BarChart3,
  },
  {
    name: 'Market Cap',
    value: '$2.1T',
    change: '+3.2%',
    isPositive: true,
    icon: Activity,
  },
]

export default function QuickStats() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <div key={stat.name} className="card-hover">
            <div className="flex items-center justify-between">
              <div className={`p-2 rounded-lg ${stat.isPositive ? 'bg-accent-green/10' : 'bg-accent-red/10'}`}>
                <Icon className={`w-5 h-5 ${stat.isPositive ? 'text-accent-green' : 'text-accent-red'}`} />
              </div>
              <div className={`flex items-center gap-1 text-sm ${stat.isPositive ? 'text-accent-green' : 'text-accent-red'}`}>
                {stat.isPositive ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                <span>{stat.change}</span>
              </div>
            </div>
            <div className="mt-4">
              <p className="text-dark-400 text-sm">{stat.name}</p>
              <p className="text-2xl font-bold mt-1">{stat.value}</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
