import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { findBySymbol, isReached } from '@/lib/alerts'
import { authOptions } from '@/lib/auth'
import { getMarketCoins } from '@/lib/market'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

const MAX_WAITING = 20
const MAX_PRICE_AGE = 10 * 60 * 1000

const fail = (error: string, status: number) => NextResponse.json({ error }, { status })

async function getUser() {
  const session = await getServerSession(authOptions)
  const email = session?.user?.email
  return email ? prisma.user.findUnique({ where: { email }, select: { id: true } }) : null
}

// Хүлээгдэж буй сануулгуудыг одоогийн үнэтэй тулгаж, хүрснийг нь тэмдэглэнэ
async function checkAlerts(userId: string) {
  const waiting = await prisma.alert.findMany({ where: { userId, triggered: false } })
  if (!waiting.length) return
  const coins = await getMarketCoins()
  const reached = waiting.filter((alert) => {
    const coin = findBySymbol(coins, alert.symbol)
    // Хадгалсан хуучин үнээр худал сануулга өгөхгүй
    if (!coin || coin.current_price == null || !(Date.now() - Date.parse(coin.last_updated) < MAX_PRICE_AGE)) return false
    return isReached(alert, coin.current_price)
  })
  if (!reached.length) return
  await prisma.alert.updateMany({
    where: { id: { in: reached.map((alert) => alert.id) }, triggered: false },
    data: { triggered: true, triggeredAt: new Date() },
  })
}

export async function GET() {
  try {
    const user = await getUser()
    if (!user) return fail('Please sign in', 401)
    // Үнэ ирээгүй байсан ч жагсаалтаа харуулна
    await checkAlerts(user.id).catch((error) => console.error('Alert check failed:', error))
    const select = {
      id: true, symbol: true, targetPrice: true, condition: true, isActive: true, triggered: true, triggeredAt: true,
    }
    const [waiting, reached] = await Promise.all([
      prisma.alert.findMany({ where: { userId: user.id, triggered: false }, select, orderBy: { createdAt: 'desc' } }),
      prisma.alert.findMany({ where: { userId: user.id, triggered: true }, select, orderBy: { triggeredAt: 'desc' }, take: 20 }),
    ])
    return NextResponse.json([...reached, ...waiting])
  } catch (error) {
    console.error('Alerts read failed:', error)
    return fail('Could not load your alerts', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getUser()
    if (!user) return fail('Please sign in', 401)

    const body = await request.json().catch(() => null)
    const symbol = typeof body?.symbol === 'string' ? body.symbol.trim().toUpperCase() : ''
    const { targetPrice, condition } = body ?? {}
    if (!symbol || symbol.length > 50) return fail('Choose a coin', 400)
    if (typeof targetPrice !== 'number' || !Number.isFinite(targetPrice) || targetPrice <= 0 || targetPrice > 1e15) {
      return fail('Enter a valid price', 400)
    }
    if (condition !== 'ABOVE' && condition !== 'BELOW') return fail('Enter a valid price', 400)
    if ((await prisma.alert.count({ where: { userId: user.id, triggered: false } })) >= MAX_WAITING) {
      return fail(`You can have up to ${MAX_WAITING} waiting alerts`, 409)
    }

    await prisma.alert.create({ data: { userId: user.id, symbol, targetPrice, condition } })
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Alert create failed:', error)
    return fail('Could not save. Please try again', 500)
  }
}

// Хүрсэн сануулгуудыг уншсан болгоно
export async function PATCH(request: NextRequest) {
  try {
    const user = await getUser()
    if (!user) return fail('Please sign in', 401)
    const body = await request.json().catch(() => null)
    const ids = Array.isArray(body?.ids) ? body.ids.filter((id: unknown) => typeof id === 'string').slice(0, 100) : []
    await prisma.alert.updateMany({
      where: { id: { in: ids }, userId: user.id, triggered: true },
      data: { isActive: false },
    })
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Alert update failed:', error)
    return fail('Could not save. Please try again', 500)
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getUser()
    if (!user) return fail('Please sign in', 401)
    const id = request.nextUrl.searchParams.get('id')
    if (!id) return fail('Alert not found', 404)
    const { count } = await prisma.alert.deleteMany({ where: { id, userId: user.id } })
    return count ? NextResponse.json({ ok: true }) : fail('Alert not found', 404)
  } catch (error) {
    console.error('Alert delete failed:', error)
    return fail('Could not delete. Please try again', 500)
  }
}
