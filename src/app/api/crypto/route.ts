import { NextRequest, NextResponse } from 'next/server'
import type { Coin } from '@/lib/coins'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  // Хайлтад 250, бусад газарт 20 зоос
  const limit = request.nextUrl.searchParams.get('limit') === '250' ? 250 : 20
  try {
    // CoinGecko-гийн үнэгүй хязгаарт багтахын тулд нэг л хариуг 30 секунд хадгалж, хоёуланд нь ашиглана
    const response = await fetch(
      'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=250&page=1&price_change_percentage=24h,7d',
      { next: { revalidate: 30 } }
    )
    if (!response.ok) throw new Error(`CoinGecko: ${response.status}`)
    const coins: (Coin & Record<string, unknown>)[] = await response.json()
    return NextResponse.json(
      coins.slice(0, limit).map((coin) => ({
        id: coin.id,
        symbol: coin.symbol,
        name: coin.name,
        image: coin.image,
        current_price: coin.current_price,
        price_change_percentage_24h: coin.price_change_percentage_24h,
        price_change_percentage_7d_in_currency: coin.price_change_percentage_7d_in_currency,
        market_cap: coin.market_cap,
        total_volume: coin.total_volume,
      }))
    )
  } catch (error) {
    // Хуучин зохиомол үнэ үзүүлэхийн оронд алдааг хэлнэ
    console.error('Error fetching crypto data:', error)
    return NextResponse.json({ error: 'Price data is unavailable' }, { status: 503 })
  }
}
