'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { Search } from 'lucide-react'
import { searchCoins, type Coin } from '@/lib/coins'
import { formatPrice } from '@/lib/format'

export default function SearchBox() {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const text = query.trim()

  // Жагсаалтыг хайж эхлэх үед л татна
  const { data, isLoading } = useQuery<Coin[]>({
    queryKey: ['crypto', 250],
    queryFn: async () => {
      const response = await fetch('/api/crypto?limit=250')
      if (!response.ok) throw new Error('Failed to fetch data')
      return response.json()
    },
    enabled: open && text !== '',
  })
  const results = searchCoins(data ?? [], text).slice(0, 6)

  const show = (value: string) => {
    setOpen(false)
    setQuery('')
    router.push(`/markets?q=${encodeURIComponent(value)}`)
  }

  return (
    <form
      className="relative flex-1"
      onSubmit={(e) => {
        e.preventDefault()
        if (text) show(text)
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false)
      }}
    >
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
      <input
        type="text"
        aria-label="Search coins"
        placeholder="Search coins, pairs..."
        value={query}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)} // Escape дарсны дараа дахин нээхэд
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
        }}
        className="input-dark w-full !pl-10"
      />

      {open && text && (
        <div className="absolute top-full mt-2 w-full bg-dark-800 border border-dark-600 rounded-lg shadow-xl overflow-hidden z-50">
          {results.map((coin) => {
            const change = coin.price_change_percentage_24h ?? 0
            return (
              <button
                key={coin.id}
                type="button"
                onMouseDown={(e) => e.preventDefault()} // Safari-д дарахаас өмнө хаагдахаас сэргийлнэ
                onClick={() => show(coin.symbol)}
                className="w-full flex items-center gap-3 px-4 py-2 hover:bg-dark-700 text-left"
              >
                <img src={coin.image} alt="" className="w-6 h-6 rounded-full" />
                <span className="font-medium truncate">{coin.name}</span>
                <span className="text-dark-400 text-sm uppercase">{coin.symbol}</span>
                <span className="ml-auto">${formatPrice(coin.current_price)}</span>
                <span className={`text-sm w-16 text-right ${change >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
                  {change >= 0 ? '+' : ''}{change.toFixed(2)}%
                </span>
              </button>
            )
          })}
          {!results.length && (
            <p className="px-4 py-3 text-dark-400 text-sm">
              {isLoading ? 'Searching...' : data ? 'No coins found' : 'Price data is unavailable'}
            </p>
          )}
        </div>
      )}
    </form>
  )
}
