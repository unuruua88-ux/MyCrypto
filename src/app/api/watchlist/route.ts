import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

const MAX_COINS = 250

const fail = (error: string, status: number) => NextResponse.json({ error }, { status })

async function getUser() {
  const session = await getServerSession(authOptions)
  const email = session?.user?.email
  return email ? prisma.user.findUnique({ where: { email }, select: { id: true } }) : null
}

async function readCoin(request: NextRequest) {
  const body = await request.json().catch(() => null)
  const symbol = typeof body?.symbol === 'string' ? body.symbol.trim().toUpperCase() : ''
  const name = typeof body?.name === 'string' ? body.name.trim() : ''
  return symbol && symbol.length <= 50 && name && name.length <= 100 ? { symbol, name } : null
}

export async function GET() {
  try {
    const user = await getUser()
    if (!user) return fail('Please sign in', 401)
    return NextResponse.json(
      await prisma.watchlist.findMany({ where: { userId: user.id }, select: { symbol: true, name: true } })
    )
  } catch (error) {
    console.error('Watchlist read failed:', error)
    return fail('Could not load your watchlist', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getUser()
    if (!user) return fail('Please sign in', 401)
    const coin = await readCoin(request)
    if (!coin) return fail('Choose a coin', 400)
    if ((await prisma.watchlist.count({ where: { userId: user.id } })) >= MAX_COINS) {
      return fail('Your watchlist is full', 409)
    }

    // Аль хэдийн байвал хэвээр үлдээнэ
    const saved = await prisma.watchlist.upsert({
      where: { userId_symbol: { userId: user.id, symbol: coin.symbol } },
      create: { userId: user.id, ...coin },
      update: {},
    })
    // Өөр хоёр крипто ижил товчлолтой байж болно
    if (saved.name !== coin.name) return fail(`${saved.name} with the symbol ${coin.symbol} is already in your watchlist`, 409)
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Watchlist add failed:', error)
    return fail('Could not save. Please try again', 500)
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getUser()
    if (!user) return fail('Please sign in', 401)
    const coin = await readCoin(request)
    if (!coin) return fail('Choose a coin', 400)
    await prisma.watchlist.deleteMany({ where: { userId: user.id, ...coin } })
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Watchlist delete failed:', error)
    return fail('Could not save. Please try again', 500)
  }
}
