import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    // CoinGecko-гийн үнэгүй хязгаарт багтахын тулд хариуг 60 секунд хадгална
    const response = await fetch('https://api.coingecko.com/api/v3/global', {
      next: { revalidate: 60 },
    })
    if (!response.ok) throw new Error(`CoinGecko: ${response.status}`)
    return NextResponse.json(await response.json())
  } catch (error) {
    // Хуучин зохиомол үнэ үзүүлэхийн оронд алдааг хэлнэ
    console.error('Error fetching crypto data:', error)
    return NextResponse.json({ error: 'Price data is unavailable' }, { status: 503 })
  }
}
