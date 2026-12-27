import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getStripe, isPro, periodInfo } from '@/lib/stripe'

export const dynamic = 'force-dynamic'

export async function GET() {
  const session = await getServerSession(authOptions)
  const email = session?.user?.email
  const user = email ? await prisma.user.findUnique({ where: { email } }) : null
  const pro = isPro(user?.subscriptionStatus)

  // Цуцалсан эсэхийг Stripe-аас шууд асууна. Хариу ирээгүй ч Pro эрхийг нь харуулна
  const subscription =
    pro && user?.stripeSubscriptionId
      ? await getStripe()
          .subscriptions.retrieve(user.stripeSubscriptionId)
          .then(periodInfo)
          .catch((error) => {
            console.error('Subscription read failed:', error)
            return null
          })
      : null

  return NextResponse.json({ isPro: pro, currentPeriodEnd: user?.currentPeriodEnd ?? null, subscription })
}
