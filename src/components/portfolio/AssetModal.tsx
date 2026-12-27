'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import { searchCoins, type Coin } from '@/lib/coins'
import { formatPrice } from '@/lib/format'

export interface Holding {
  id: string
  symbol: string
  name: string
  amount: number
  avgPrice: number
}

interface Props {
  holding: Holding | null // null бол шинээр нэмнэ
  holdings: Holding[]
  coins: Coin[]
  onClose: () => void
  onSaved: () => Promise<unknown>
}

export default function AssetModal({ holding, holdings, coins, onClose, onSaved }: Props) {
  const [query, setQuery] = useState('')
  const [coin, setCoin] = useState<{ symbol: string; name: string } | null>(holding)
  const [amount, setAmount] = useState(holding ? String(holding.amount) : '')
  const [price, setPrice] = useState(holding ? String(holding.avgPrice) : '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const results = query.trim() ? searchCoins(coins, query).slice(0, 5) : coins.slice(0, 5)
  const held =
    !holding && coin && holdings.find((h) => h.symbol === coin.symbol.toUpperCase() && h.name === coin.name)

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!coin || saving) return
    setSaving(true)
    setError('')
    try {
      const values = { amount: Number(amount), avgPrice: Number(price) }
      const response = await fetch('/api/portfolio', {
        method: holding ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          holding ? { id: holding.id, ...values } : { symbol: coin.symbol, name: coin.name, ...values }
        ),
      })
      if (!response.ok) {
        const data = await response.json().catch(() => null)
        setError(data?.error ?? 'Could not save. Please try again')
        setSaving(false)
        return
      }
      await onSaved()
      onClose()
    } catch {
      setError('Could not save. Please try again')
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
    >
      <form
        onSubmit={save}
        role="dialog"
        aria-modal="true"
        aria-labelledby="asset-title"
        className="card w-full max-w-md space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 id="asset-title" className="text-lg font-semibold">{holding ? 'Edit Asset' : 'Add Asset'}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="p-1 text-dark-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {!coin ? (
          <div className="space-y-2">
            <input
              autoFocus
              type="text"
              aria-label="Find a coin"
              placeholder="Find a coin, e.g. BTC"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
              className="input-dark w-full"
            />
            {results.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setCoin(item)
                  setPrice(String(item.current_price ?? ''))
                }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-dark-700 text-left"
              >
                <img src={item.image} alt="" className="w-6 h-6 rounded-full" />
                <span className="font-medium truncate">{item.name}</span>
                <span className="text-dark-400 text-sm uppercase">{item.symbol}</span>
                <span className="ml-auto">${formatPrice(item.current_price)}</span>
              </button>
            ))}
            {!results.length && (
              <p className="px-3 py-2 text-dark-400 text-sm">
                {coins.length ? 'No coins found' : 'Loading coins...'}
              </p>
            )}
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between p-3 bg-dark-700 rounded-lg">
              <span className="font-medium">
                {coin.name} <span className="text-dark-400 text-sm uppercase">{coin.symbol}</span>
              </span>
              {!holding && (
                <button type="button" onClick={() => setCoin(null)} className="text-accent-blue text-sm hover:underline">
                  Change
                </button>
              )}
            </div>
            <label className="block text-sm text-dark-400">
              Amount
              <input
                autoFocus
                required
                type="number"
                min="0"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="input-dark w-full mt-1"
              />
            </label>
            <label className="block text-sm text-dark-400">
              Average buy price, 1 coin (USD)
              <input
                required
                type="number"
                min="0"
                step="any"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="input-dark w-full mt-1"
              />
            </label>
            {held && (
              <p className="text-sm text-dark-400">
                You already hold {formatPrice(held.amount)}. This will be added and the average price updated.
              </p>
            )}
            {error && <p role="alert" className="text-sm text-accent-red">{error}</p>}
            <button type="submit" disabled={saving} className="btn-primary w-full disabled:opacity-50">
              {saving ? 'Saving...' : 'Save'}
            </button>
          </>
        )}
      </form>
    </div>
  )
}
