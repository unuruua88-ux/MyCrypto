import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    // CoinGecko-гийн үнэгүй хязгаарт багтахын тулд хариуг 30 секунд хадгална
    const response = await fetch('https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=20&page=1&price_change_percentage=24h,7d', {
      next: { revalidate: 30 },
    })
    if (!response.ok) throw new Error(`CoinGecko: ${response.status}`)
    return NextResponse.json(await response.json())
  } catch (error) {
    // Хуучин зохиомол үнэ үзүүлэхийн оронд алдааг хэлнэ
    console.error('Error fetching crypto data:', error)
    return NextResponse.json({ error: 'Price data is unavailable' }, { status: 503 })
  }
}
