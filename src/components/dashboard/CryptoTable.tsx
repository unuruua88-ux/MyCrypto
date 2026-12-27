'use client'

import { useState } from 'react'
import { Star, TrendingUp, TrendingDown, ArrowUpDown } from 'lucide-react'

const cryptoData = [
  {
    id: 1,
    symbol: 'BTC',
    name: 'Bitcoin',
    price: 44856.32,
    change24h: 2.45,
    change7d: 5.67,
    marketCap: 876543210000,
    volume: 28765432100,
    isWatching: true,
  },
  {
    id: 2,
    symbol: 'ETH',
    name: 'Ethereum',
    price: 2345.67,
    change24h: -1.23,
    change7d: 3.45,
    marketCap: 276543210000,
    volume: 15432100000,
    isWatching: true,
  },
  {
    id: 3,
    symbol: 'BNB',
    name: 'BNB',
    price: 312.45,
    change24h: 0.87,
    change7d: -2.34,
    marketCap: 48765432100,
    volume: 1234567890,
    isWatching: false,
  },
  {
    id: 4,
    symbol: 'SOL',
    name: 'Solana',
    price: 98.76,
    change24h: 15.23,
    change7d: 25.67,
    marketCap: 42345678900,
    volume: 3456789012,
    isWatching: false,
  },
  {
    id: 5,
    symbol: 'XRP',
    name: 'Ripple',
    price: 0.5423,
    change24h: -3.21,
    change7d: -5.43,
    marketCap: 28765432100,
    volume: 987654321,
    isWatching: false,
  },
  {
    id: 6,
    symbol: 'ADA',
    name: 'Cardano',
    price: 0.4567,
    change24h: 4.56,
    change7d: 8.90,
    marketCap: 16234567890,
    volume: 654321098,
    isWatching: false,
  },
]

const formatNumber = (num: number) => {
  if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`
  return `$${num.toLocaleString()}`
}

export default function CryptoTable() {
  const [sortBy, setSortBy] = useState<string>('marketCap')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(column)
      setSortOrder('desc')
    }
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-lg">Market Overview</h3>
        <div className="flex items-center gap-2">
          <button className="px-3 py-1.5 bg-accent-blue/10 text-accent-blue rounded-lg text-sm font-medium">
            All
          </button>
          <button className="px-3 py-1.5 text-dark-400 hover:bg-dark-700 rounded-lg text-sm font-medium transition-colors">
            Watchlist
          </button>
          <button className="px-3 py-1.5 text-dark-400 hover:bg-dark-700 rounded-lg text-sm font-medium transition-colors">
            Gainers
          </button>
          <button className="px-3 py-1.5 text-dark-400 hover:bg-dark-700 rounded-lg text-sm font-medium transition-colors">
            Losers
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-dark-600">
              <th className="text-left py-3 px-4 text-dark-400 font-medium text-sm">
                <span className="sr-only">Watchlist</span>
              </th>
              <th className="text-left py-3 px-4 text-dark-400 font-medium text-sm">#</th>
              <th className="text-left py-3 px-4 text-dark-400 font-medium text-sm">Name</th>
              <th
                className="text-right py-3 px-4 text-dark-400 font-medium text-sm cursor-pointer hover:text-white"
                onClick={() => handleSort('price')}
              >
                <div className="flex items-center justify-end gap-1">
                  Price
                  <ArrowUpDown className="w-4 h-4" />
                </div>
              </th>
              <th
                className="text-right py-3 px-4 text-dark-400 font-medium text-sm cursor-pointer hover:text-white"
                onClick={() => handleSort('change24h')}
              >
                <div className="flex items-center justify-end gap-1">
                  24h %
                  <ArrowUpDown className="w-4 h-4" />
                </div>
              </th>
              <th
                className="text-right py-3 px-4 text-dark-400 font-medium text-sm cursor-pointer hover:text-white"
                onClick={() => handleSort('change7d')}
              >
                <div className="flex items-center justify-end gap-1">
                  7d %
                  <ArrowUpDown className="w-4 h-4" />
                </div>
              </th>
              <th
                className="text-right py-3 px-4 text-dark-400 font-medium text-sm cursor-pointer hover:text-white"
                onClick={() => handleSort('marketCap')}
              >
                <div className="flex items-center justify-end gap-1">
                  Market Cap
                  <ArrowUpDown className="w-4 h-4" />
                </div>
              </th>
              <th className="text-right py-3 px-4 text-dark-400 font-medium text-sm">
                Volume (24h)
              </th>
              <th className="text-right py-3 px-4 text-dark-400 font-medium text-sm">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {cryptoData.map((crypto, index) => (
              <tr
                key={crypto.id}
                className="border-b border-dark-600/50 hover:bg-dark-700/50 transition-colors"
              >
                <td className="py-4 px-4">
                  <button className="text-dark-400 hover:text-accent-yellow transition-colors">
                    <Star
                      className={`w-4 h-4 ${crypto.isWatching ? 'fill-accent-yellow text-accent-yellow' : ''}`}
                    />
                  </button>
                </td>
                <td className="py-4 px-4 text-dark-400">{index + 1}</td>
                <td className="py-4 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-dark-600 rounded-full flex items-center justify-center font-bold text-xs">
                      {crypto.symbol.slice(0, 2)}
                    </div>
                    <div>
                      <p className="font-medium">{crypto.name}</p>
                      <p className="text-dark-400 text-sm">{crypto.symbol}</p>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4 text-right font-medium">
                  ${crypto.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
                <td className="py-4 px-4 text-right">
                  <div className={`flex items-center justify-end gap-1 ${crypto.change24h >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
                    {crypto.change24h >= 0 ? (
                      <TrendingUp className="w-4 h-4" />
                    ) : (
                      <TrendingDown className="w-4 h-4" />
                    )}
                    <span>{crypto.change24h >= 0 ? '+' : ''}{crypto.change24h.toFixed(2)}%</span>
                  </div>
                </td>
                <td className="py-4 px-4 text-right">
                  <span className={crypto.change7d >= 0 ? 'text-accent-green' : 'text-accent-red'}>
                    {crypto.change7d >= 0 ? '+' : ''}{crypto.change7d.toFixed(2)}%
                  </span>
                </td>
                <td className="py-4 px-4 text-right text-dark-400">
                  {formatNumber(crypto.marketCap)}
                </td>
                <td className="py-4 px-4 text-right text-dark-400">
                  {formatNumber(crypto.volume)}
                </td>
                <td className="py-4 px-4 text-right">
                  <button className="px-3 py-1.5 bg-accent-blue/10 text-accent-blue rounded-lg text-sm font-medium hover:bg-accent-blue/20 transition-colors">
                    Trade
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
