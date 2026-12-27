import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { isPro } from '@/lib/stripe'

export const dynamic = 'force-dynamic'

export async function GET() {
  const session = await getServerSession(authOptions)
  const email = session?.user?.email
  const user = email ? await prisma.user.findUnique({ where: { email } }) : null
  return NextResponse.json({
    isPro: isPro(user?.subscriptionStatus),
    currentPeriodEnd: user?.currentPeriodEnd ?? null,
  })
}
