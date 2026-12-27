import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { isPro } from '@/lib/stripe'

const fail = (error: string, status: number) => NextResponse.json({ error }, { status })

async function getUser() {
  const session = await getServerSession(authOptions)
  const email = session?.user?.email
  return email ? prisma.user.findUnique({ where: { email } }) : null
}

const validNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1e15

export async function GET() {
  try {
    const user = await getUser()
    if (!user) return fail('Please sign in', 401)
    if (!isPro(user.subscriptionStatus)) return NextResponse.json({ pro: false, holdings: [] })
    const holdings = await prisma.portfolio.findMany({
      where: { userId: user.id },
      select: { id: true, symbol: true, name: true, amount: true, avgPrice: true },
      orderBy: { createdAt: 'asc' },
    })
    return NextResponse.json({ pro: true, holdings })
  } catch (error) {
    console.error('Portfolio read failed:', error)
    return fail('Could not load your portfolio', 500)
  }
}

// Шинэ крипто нэмнэ. Аль хэдийн байгаа бол тоог нэмж, дундаж үнийг дахин бодно.
export async function POST(request: NextRequest) {
  try {
    const user = await getUser()
    if (!user) return fail('Please sign in', 401)
    if (!isPro(user.subscriptionStatus)) return fail('Portfolio tracking is a Pro feature', 403)

    const body = await request.json().catch(() => null)
    const symbol = typeof body?.symbol === 'string' ? body.symbol.trim().toUpperCase() : ''
    const name = typeof body?.name === 'string' ? body.name.trim() : ''
    const { amount, avgPrice } = body ?? {}
    if (!symbol || symbol.length > 50 || !name || name.length > 100) return fail('Choose a coin', 400)
    if (!validNumber(amount) || amount === 0 || !validNumber(avgPrice)) {
      return fail('Enter a valid amount and price', 400)
    }

    const key = { userId_symbol: { userId: user.id, symbol } }
    const existing = await prisma.portfolio.findUnique({ where: key })
    // Өөр хоёр крипто ижил товчлолтой байж болно, тэднийг хольж болохгүй
    if (existing && existing.name !== name) {
      return fail(`You already hold another coin with the symbol ${symbol}`, 409)
    }
    if (existing) {
      const total = existing.amount + amount
      await prisma.portfolio.update({
        where: key,
        data: {
          amount: total,
          avgPrice: (existing.amount * existing.avgPrice + amount * avgPrice) / total,
        },
      })
    } else {
      await prisma.portfolio.create({ data: { userId: user.id, symbol, name, amount, avgPrice } })
    }
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Portfolio add failed:', error)
    return fail('Could not save. Please try again', 500)
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getUser()
    if (!user) return fail('Please sign in', 401)
    if (!isPro(user.subscriptionStatus)) return fail('Portfolio tracking is a Pro feature', 403)

    const body = await request.json().catch(() => null)
    const { id, amount, avgPrice } = body ?? {}
    if (typeof id !== 'string') return fail('Asset not found', 404)
    if (!validNumber(amount) || amount === 0 || !validNumber(avgPrice)) {
      return fail('Enter a valid amount and price', 400)
    }
    // userId шалгаснаар өөр хүний мөрийг өөрчлөх боломжгүй
    const { count } = await prisma.portfolio.updateMany({
      where: { id, userId: user.id },
      data: { amount, avgPrice },
    })
    return count ? NextResponse.json({ ok: true }) : fail('Asset not found', 404)
  } catch (error) {
    console.error('Portfolio update failed:', error)
    return fail('Could not save. Please try again', 500)
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getUser()
    if (!user) return fail('Please sign in', 401)
    const id = request.nextUrl.searchParams.get('id')
    if (!id) return fail('Asset not found', 404)
    const { count } = await prisma.portfolio.deleteMany({ where: { id, userId: user.id } })
    return count ? NextResponse.json({ ok: true }) : fail('Asset not found', 404)
  } catch (error) {
    console.error('Portfolio delete failed:', error)
    return fail('Could not delete. Please try again', 500)
  }
}
