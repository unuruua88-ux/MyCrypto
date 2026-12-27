'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import AuthButton from '@/components/auth/AuthButton'
import { fetchCoins, searchCoins } from '@/lib/coins'
import { useWatchlist } from '@/lib/useWatchlist'
import { Star, TrendingUp, TrendingDown, ArrowUpDown, Loader2 } from 'lucide-react'

interface CryptoData {
  id: string
  symbol: string
  name: string
  image: string
  current_price: number
  price_change_percentage_24h: number
  price_change_percentage_7d_in_currency: number
  market_cap: number
  total_volume: number
}

const formatNumber = (num: number) => {
  if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`
  return `$${num.toLocaleString()}`
}

export default function CryptoTable({ query = '' }: { query?: string }) {
  const [sortBy, setSortBy] = useState<string>('market_cap')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const watchlist = useWatchlist()
  const [filter, setFilter] = useState<'all' | 'watchlist' | 'gainers' | 'losers'>('all')

  // Хайлт, Watchlist хоёр топ 20-оос гадуурх криптог ч харуулна
  const limit = query || filter === 'watchlist' ? 250 : 20
  const { data: cryptoData = [], isPending, isError, isPlaceholderData, refetch } = useQuery<CryptoData[]>({
    queryKey: ['crypto', limit],
    queryFn: () => fetchCoins<CryptoData>(limit),
    placeholderData: (previous) => previous, // Таб солиход хүснэгт алга болохгүй
  })

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(column)
      setSortOrder('desc')
    }
  }

  const getFilteredData = () => {
    let filtered = query ? searchCoins(cryptoData, query) : [...cryptoData]

    switch (filter) {
      case 'watchlist':
        filtered = filtered.filter(c => watchlist.has(c))
        break
      case 'gainers':
        filtered = filtered.filter(c => c.price_change_percentage_24h > 0)
        break
      case 'losers':
        filtered = filtered.filter(c => c.price_change_percentage_24h < 0)
        break
    }

    return filtered.sort((a, b) => {
      const aVal = a[sortBy as keyof CryptoData] as number
      const bVal = b[sortBy as keyof CryptoData] as number
      return sortOrder === 'asc' ? aVal - bVal : bVal - aVal
    })
  }

  if (isPending) {
    return (
      <div className="card flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-accent-blue" />
        <span className="ml-2 text-dark-400">Loading market data...</span>
      </div>
    )
  }

  if (isError && !cryptoData.length) {
    return (
      <div className="card flex items-center justify-center h-64">
        <p className="text-accent-red">Failed to fetch crypto data</p>
        <button onClick={() => refetch()} className="ml-4 btn-primary">
          Retry
        </button>
      </div>
    )
  }

  const rows = getFilteredData()
  const onWatchlist = filter === 'watchlist'
  const emptyText = !onWatchlist
    ? 'No coins found'
    : watchlist.failed
      ? 'Could not load your watchlist'
      : !watchlist.loaded || isPlaceholderData
        ? 'Loading your watchlist...'
        : query
          ? 'No coins found'
          : 'No coins yet. Choose coins, then press the star ☆ on the left'

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-lg">Market Overview</h3>
        <div className="flex items-center gap-2">
          {(['all', 'watchlist', 'gainers', 'losers'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors capitalize ${
                filter === f
                  ? 'bg-accent-blue/10 text-accent-blue'
                  : 'text-dark-400 hover:bg-dark-700'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {watchlist.error && (
        <div role="alert" className="mb-4 flex items-center justify-between gap-4 text-sm text-accent-yellow">
          {watchlist.error}
          {watchlist.signedOut && <AuthButton />}
        </div>
      )}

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
                onClick={() => handleSort('current_price')}
              >
                <div className="flex items-center justify-end gap-1">
                  Price
                  <ArrowUpDown className="w-4 h-4" />
                </div>
              </th>
              <th
                className="text-right py-3 px-4 text-dark-400 font-medium text-sm cursor-pointer hover:text-white"
                onClick={() => handleSort('price_change_percentage_24h')}
              >
                <div className="flex items-center justify-end gap-1">
                  24h %
                  <ArrowUpDown className="w-4 h-4" />
                </div>
              </th>
              <th
                className="text-right py-3 px-4 text-dark-400 font-medium text-sm cursor-pointer hover:text-white"
                onClick={() => handleSort('price_change_percentage_7d_in_currency')}
              >
                <div className="flex items-center justify-end gap-1">
                  7d %
                  <ArrowUpDown className="w-4 h-4" />
                </div>
              </th>
              <th
                className="text-right py-3 px-4 text-dark-400 font-medium text-sm cursor-pointer hover:text-white"
                onClick={() => handleSort('market_cap')}
              >
                <div className="flex items-center justify-end gap-1">
                  Market Cap
                  <ArrowUpDown className="w-4 h-4" />
                </div>
              </th>
              <th className="text-right py-3 px-4 text-dark-400 font-medium text-sm">
                Volume (24h)
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((crypto, index) => (
              <tr
                key={crypto.id}
                className="border-b border-dark-600/50 hover:bg-dark-700/50 transition-colors"
              >
                <td className="py-4 px-4">
                  <button
                    onClick={() => watchlist.toggle(crypto)}
                    aria-label={`Watch ${crypto.name}`}
                    aria-pressed={watchlist.has(crypto)}
                    className="text-dark-400 hover:text-accent-yellow transition-colors"
                  >
                    <Star
                      className={`w-4 h-4 ${watchlist.has(crypto) ? 'fill-accent-yellow text-accent-yellow' : ''}`}
                    />
                  </button>
                </td>
                <td className="py-4 px-4 text-dark-400">{index + 1}</td>
                <td className="py-4 px-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={crypto.image}
                      alt={crypto.name}
                      className="w-8 h-8 rounded-full"
                    />
                    <div>
                      <p className="font-medium">{crypto.name}</p>
                      <p className="text-dark-400 text-sm uppercase">{crypto.symbol}</p>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4 text-right font-medium">
                  ${crypto.current_price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
                </td>
                <td className="py-4 px-4 text-right">
                  <div className={`flex items-center justify-end gap-1 ${crypto.price_change_percentage_24h >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
                    {crypto.price_change_percentage_24h >= 0 ? (
                      <TrendingUp className="w-4 h-4" />
                    ) : (
                      <TrendingDown className="w-4 h-4" />
                    )}
                    <span>{crypto.price_change_percentage_24h?.toFixed(2) || '0.00'}%</span>
                  </div>
                </td>
                <td className="py-4 px-4 text-right">
                  <span className={crypto.price_change_percentage_7d_in_currency >= 0 ? 'text-accent-green' : 'text-accent-red'}>
                    {crypto.price_change_percentage_7d_in_currency?.toFixed(2) || '0.00'}%
                  </span>
                </td>
                <td className="py-4 px-4 text-right text-dark-400">
                  {formatNumber(crypto.market_cap)}
                </td>
                <td className="py-4 px-4 text-right text-dark-400">
                  {formatNumber(crypto.total_volume)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length &&
          (onWatchlist && watchlist.signedOut ? (
            <div className="flex flex-col items-center gap-4 py-8">
              <p className="text-dark-400">Sign in to see your watchlist</p>
              <AuthButton />
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 py-8">
              <p className="text-dark-400">{emptyText}</p>
              {onWatchlist && watchlist.loaded && !isPlaceholderData && (
                <button onClick={() => setFilter('all')} className="btn-primary">Choose coins</button>
              )}
            </div>
          ))}
      </div>
    </div>
  )
}
