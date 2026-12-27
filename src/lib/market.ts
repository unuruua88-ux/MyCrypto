import type { Coin } from '@/lib/coins'

export type MarketCoin = Coin & { last_updated: string } & Record<string, unknown>

// Серверт ашиглана. CoinGecko-гийн үнэгүй хязгаарт багтахын тулд нэг л хариуг 30 секунд хадгалж, хаа сайгүй ашиглана
export async function getMarketCoins(): Promise<MarketCoin[]> {
  const response = await fetch(
    'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=250&page=1&price_change_percentage=24h,7d',
    { next: { revalidate: 30 } }
  )
  if (!response.ok) throw new Error(`CoinGecko: ${response.status}`)
  return response.json()
}
