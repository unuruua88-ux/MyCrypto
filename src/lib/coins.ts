export interface Coin {
  id: string
  symbol: string
  name: string
  image: string
  current_price: number
  price_change_percentage_24h: number | null
}

// Үнийн жагсаалт татна. 5 секундэд хариу ирэхгүй бол хүсэлтийг цуцалж, нэг удаа дахин асууна.
export async function fetchCoins<T = Coin>(limit: 20 | 250, retry = true): Promise<T[]> {
  try {
    const response = await fetch(`/api/crypto?limit=${limit}`, { signal: AbortSignal.timeout(5000) })
    if (!response.ok) throw new Error('Failed to fetch data')
    return await response.json()
  } catch (error) {
    if (retry) return fetchCoins<T>(limit, false)
    throw error
  }
}

// Нэр эсвэл товчлолоор хайна. "BTC/USDT" гэж бичсэн ч BTC-г олно.
export function searchCoins<T extends { symbol: string; name: string }>(coins: T[], query: string): T[] {
  const q = query.toLowerCase().split('/')[0].trim()
  if (!q) return []
  // Яг таарсан нь түрүүнд, дараа нь эхлэл нь таарсан, эцэст нь дотор нь агуулсан
  const rank = (coin: T) => {
    const words = [coin.symbol.toLowerCase(), coin.name.toLowerCase()]
    if (words.includes(q)) return 0
    if (words.some((word) => word.startsWith(q))) return 1
    if (words.some((word) => word.includes(q))) return 2
    return 3
  }
  return coins
    .map((coin) => ({ coin, rank: rank(coin) }))
    .filter((item) => item.rank < 3)
    .sort((a, b) => a.rank - b.rank)
    .map((item) => item.coin)
}
