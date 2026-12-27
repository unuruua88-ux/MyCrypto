'use client'

import { useEffect, useRef, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Bell, BellRing, Trash2 } from 'lucide-react'
import AuthButton from '@/components/auth/AuthButton'
import LocalTime from '@/components/LocalTime'
import { findBySymbol, isReached, type PriceAlert } from '@/lib/alerts'
import { fetchCoins, searchCoins, type Coin } from '@/lib/coins'
import { formatPrice } from '@/lib/format'
import { useDismiss } from '@/lib/useDismiss'

export default function AlertBell() {
  const { data: session } = useSession()
  const email = session?.user?.email
  const queryClient = useQueryClient()
  const box = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [coin, setCoin] = useState<Coin | null>(null)
  const [price, setPrice] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  useDismiss(box, open, setOpen)

  const { data: alerts, isError, refetch } = useQuery<PriceAlert[]>({
    queryKey: ['alerts', email],
    queryFn: async () => {
      const response = await fetch('/api/alerts')
      if (!response.ok) throw new Error('Failed to load alerts')
      return response.json()
    },
    enabled: !!email,
    refetchInterval: false, // Үнэ хүрсэн үед л доорх effect дахин асууна
  })
  const waiting = alerts?.filter((alert) => !alert.triggered) ?? []
  const reached = alerts?.filter((alert) => alert.triggered) ?? []
  const unread = reached.filter((alert) => alert.isActive)

  const { data: coins } = useQuery<Coin[]>({
    queryKey: ['crypto', 250],
    queryFn: () => fetchCoins(250),
    enabled: !!email && (open || waiting.length > 0),
  })

  // 30 секунд тутам ирэх үнийг хөтөч дээр шалгаж, хүрсэн бол серверээр баталгаажуулна
  useEffect(() => {
    const hit = alerts?.some((alert) => {
      const now = !alert.triggered && coins ? findBySymbol(coins, alert.symbol)?.current_price : null
      return now != null && isReached(alert, now)
    })
    if (hit) refetch()
  }, [alerts, coins, refetch])

  // Цэсийг нээхэд уншсанд тооцож, улаан тоог арилгана
  const unreadIds = unread.map((alert) => alert.id).join(',')
  useEffect(() => {
    if (!open || !unreadIds) return
    const ids = unreadIds.split(',')
    fetch('/api/alerts', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids }),
    })
      .then((response) => {
        if (!response.ok) return
        queryClient.setQueryData<PriceAlert[]>(['alerts', email], (old) =>
          old?.map((alert) => (ids.includes(alert.id) ? { ...alert, isActive: false } : alert))
        )
      })
      .catch(() => {})
  }, [open, unreadIds, email, queryClient])

  const target = Number(price)
  const current = coin ? (coins && findBySymbol(coins, coin.symbol.toUpperCase())?.current_price) ?? coin.current_price : 0
  const condition = target > current ? 'ABOVE' : 'BELOW'
  const valid = target > 0 && target !== current
  // Сануулга товчлолоор хадгалагддаг тул ижил товчлолтойгоос зөвхөн томыг нь санал болгоно
  const results = coins
    ? searchCoins(coins, query).filter((item) => findBySymbol(coins, item.symbol.toUpperCase()) === item).slice(0, 4)
    : []

  const send = async (url: string, init: RequestInit) => {
    setError('')
    try {
      const response = await fetch(url, init)
      if (response.ok) {
        await refetch()
        return true
      }
      const data = await response.json().catch(() => null)
      setError(data?.error ?? 'Something went wrong. Please try again')
    } catch {
      setError('Something went wrong. Please try again')
    }
    return false
  }

  const add = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!coin || !valid || saving) return
    setSaving(true)
    const ok = await send('/api/alerts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ symbol: coin.symbol, targetPrice: target, condition }),
    })
    setSaving(false)
    if (ok) {
      setCoin(null)
      setQuery('')
    }
  }

  const row = (alert: PriceAlert) => (
    <li key={alert.id} className="flex items-center gap-3 py-2 text-sm">
      {alert.triggered && <BellRing className="w-4 h-4 shrink-0 text-accent-green" />}
      <div>
        <p>
          <span className="font-semibold">{alert.symbol}</span>{' '}
          {alert.triggered
            ? alert.condition === 'ABOVE' ? 'rose to' : 'fell to'
            : alert.condition === 'ABOVE' ? 'rises to' : 'falls to'}{' '}
          ${formatPrice(alert.targetPrice)}
        </p>
        {alert.triggeredAt && <p className="text-xs text-dark-400"><LocalTime iso={alert.triggeredAt} /></p>}
      </div>
      <button
        onClick={() => send(`/api/alerts?id=${alert.id}`, { method: 'DELETE' })}
        aria-label={`Delete ${alert.symbol} alert`}
        className="ml-auto p-1 text-dark-400 hover:text-accent-red"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </li>
  )

  return (
    <div className="relative" ref={box}>
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={unread.length ? `Price alerts, ${unread.length} new` : 'Price alerts'}
        className="relative p-2 hover:bg-dark-700 rounded-lg transition-colors"
      >
        <Bell className="w-5 h-5 text-dark-400" />
        {unread.length > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-accent-red rounded-full text-white text-xs font-bold flex items-center justify-center">
            {unread.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 max-h-[75vh] overflow-y-auto bg-dark-800 border border-dark-600 rounded-xl shadow-xl z-50 p-4 space-y-4">
          <h2 className="font-semibold">Price Alerts</h2>

          {!email ? (
            <>
              <p className="text-sm text-dark-400">Sign in to get price alerts</p>
              <AuthButton />
            </>
          ) : (
            <>
              {!coin ? (
                <div className="space-y-1">
                  <input
                    type="text"
                    aria-label="Coin for alert"
                    placeholder="New alert: find a coin, e.g. BTC"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="input-dark w-full text-sm"
                  />
                  {results.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setCoin(item)
                        setPrice('')
                        setError('')
                      }}
                      className="w-full flex items-center gap-2 px-2 py-2 rounded-lg hover:bg-dark-700 text-left text-sm"
                    >
                      <img src={item.image} alt="" className="w-5 h-5 rounded-full" />
                      <span className="truncate">{item.name}</span>
                      <span className="text-dark-400 uppercase">{item.symbol}</span>
                      <span className="ml-auto">${formatPrice(item.current_price)}</span>
                    </button>
                  ))}
                  {query.trim() && !results.length && (
                    <p className="px-2 py-2 text-sm text-dark-400">{coins ? 'No coins found' : 'Loading coins...'}</p>
                  )}
                </div>
              ) : (
                <form onSubmit={add} className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="font-semibold">{coin.name}</span>
                    <span className="text-dark-400">Now ${formatPrice(current)}</span>
                  </div>
                  <input
                    autoFocus
                    required
                    type="number"
                    min="0"
                    step="any"
                    aria-label="Target price"
                    placeholder="Target price (USD)"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="input-dark w-full text-sm"
                  />
                  {valid && (
                    <p className="text-sm text-dark-400">
                      Alert me when it {condition === 'ABOVE' ? 'rises' : 'falls'} to ${formatPrice(target)}
                    </p>
                  )}
                  <div className="flex gap-2">
                    <button type="submit" disabled={!valid || saving} className="btn-primary flex-1 text-sm disabled:opacity-50">
                      {saving ? 'Saving...' : 'Create Alert'}
                    </button>
                    <button type="button" onClick={() => setCoin(null)} className="px-3 text-sm text-dark-400 hover:text-white">
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {error && <p role="alert" className="text-sm text-accent-red">{error}</p>}
              {isError && !alerts && <p className="text-sm text-accent-red">Could not load your alerts</p>}

              {reached.length > 0 && (
                <div>
                  <p className="text-xs text-dark-400 uppercase">Reached</p>
                  <ul>{reached.map(row)}</ul>
                </div>
              )}
              {waiting.length > 0 && (
                <div>
                  <p className="text-xs text-dark-400 uppercase">Waiting</p>
                  <ul>{waiting.map(row)}</ul>
                </div>
              )}
              {alerts && !alerts.length && <p className="text-sm text-dark-400">No alerts yet</p>}
              <p className="text-xs text-dark-400">Prices are checked while this site is open</p>
            </>
          )}
        </div>
      )}
    </div>
  )
}
