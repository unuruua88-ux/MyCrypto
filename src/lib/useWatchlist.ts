import { useRef, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useQuery, useQueryClient } from '@tanstack/react-query'

interface WatchedCoin {
  symbol: string
  name: string
}

const same = (a: WatchedCoin, b: WatchedCoin) =>
  a.symbol.toUpperCase() === b.symbol.toUpperCase() && a.name === b.name

export function useWatchlist() {
  const { data: session, status } = useSession()
  const email = session?.user?.email
  const queryClient = useQueryClient()
  const queryKey = ['watchlist', email]
  const pending = useRef(new Set<string>())
  const [error, setError] = useState('')

  const { data, isError } = useQuery<WatchedCoin[]>({
    queryKey,
    queryFn: async () => {
      const response = await fetch('/api/watchlist')
      if (!response.ok) throw new Error('Failed to load watchlist')
      return response.json()
    },
    enabled: !!email,
    refetchInterval: false,
  })

  const has = (coin: WatchedCoin) => !!data?.some((item) => same(item, coin))

  const toggle = async (coin: WatchedCoin) => {
    if (status === 'loading') return
    if (!email) return setError('Sign in to save coins to your watchlist')
    // Жагсаалт ирээгүй эсвэл энэ криптог хадгалж байх үед дахин дарсныг тооцохгүй
    if (!data || pending.current.has(coin.name)) return
    pending.current.add(coin.name)
    setError('')

    const { symbol, name } = coin
    const remove = has(coin)
    const apply = (add: boolean) =>
      queryClient.setQueryData<WatchedCoin[]>(queryKey, (old = []) => [
        ...old.filter((item) => !same(item, coin)),
        ...(add ? [{ symbol, name }] : []),
      ])

    // Одыг шууд өөрчилж, хадгалж чадаагүй бол буцаана
    await queryClient.cancelQueries({ queryKey })
    apply(!remove)
    try {
      const response = await fetch('/api/watchlist', {
        method: remove ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol, name }),
      })
      if (!response.ok) {
        const body = await response.json().catch(() => null)
        throw new Error(body?.error)
      }
    } catch (err) {
      apply(remove)
      setError((err instanceof Error && err.message) || 'Could not save. Please try again')
    } finally {
      pending.current.delete(coin.name)
    }
  }

  return { signedOut: status === 'unauthenticated', loaded: !!data, failed: isError && !data, error, has, toggle }
}
