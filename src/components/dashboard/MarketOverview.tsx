'use client'

import { useQuery } from '@tanstack/react-query'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface Coin {
  id: string
  symbol: string
  name: string
  image: string
  current_price: number
  price_change_percentage_24h: number | null
}

export default function MarketOverview() {
  const { data, isLoading } = useQuery<Coin[]>({
    queryKey: ['crypto'],
    queryFn: async () => {
      const response = await fetch('/api/crypto')
      if (!response.ok) throw new Error('Failed to fetch data')
      return response.json()
    },
  })

  // 24 цагт хамгийн их хөдөлсөн 5 зоос
  const topMovers = [...(data ?? [])]
    .map((coin) => ({ ...coin, change: coin.price_change_percentage_24h ?? 0 }))
    .sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
    .slice(0, 5)

  return (
    <div className="card h-full">
      <h3 className="font-semibold text-lg mb-4">Top Movers (24h)</h3>

      {!topMovers.length && (
        <p className="text-dark-400 text-sm">{isLoading ? 'Loading...' : 'Price data is unavailable'}</p>
      )}

      <div className="space-y-4">
        {topMovers.map((coin) => {
          const isPositive = coin.change >= 0
          const Icon = isPositive ? TrendingUp : TrendingDown
          return (
            <div key={coin.id} className="flex items-center justify-between p-3 bg-dark-700 rounded-lg">
              <div className="flex items-center gap-3">
                <img src={coin.image} alt={coin.name} className="w-10 h-10 rounded-full" />
                <div>
                  <p className="font-medium uppercase">{coin.symbol}</p>
                  <p className="text-dark-400 text-sm">{coin.name}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium">${coin.current_price.toLocaleString(undefined, { maximumFractionDigits: 6 })}</p>
                <div className={`flex items-center justify-end gap-1 text-sm ${isPositive ? 'text-accent-green' : 'text-accent-red'}`}>
                  <Icon className="w-3 h-3" />
                  <span>{isPositive ? '+' : ''}{coin.change.toFixed(2)}%</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
