import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getStripe, isPro, periodInfo, USER_ID_KEY } from '@/lib/stripe'

const fail = (error: string, status: number) => NextResponse.json({ error }, { status })

// cancel: true  - дараагийн төлбөрийг зогсооно, төлсөн хугацаа дуустал Pro хэвээр
// cancel: false - цуцлалтыг буцаана
export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null)
    if (typeof body?.cancel !== 'boolean') return fail('Invalid request', 400)

    const session = await getServerSession(authOptions)
    const email = session?.user?.email
    const user = email ? await prisma.user.findUnique({ where: { email } }) : null
    if (!user) return fail('Please sign in first', 401)
    if (!user.stripeSubscriptionId) return fail('You do not have a subscription', 409)

    const stripe = getStripe()
    const subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId)
    // Өөр хүний болон өөр сайтын захиалгад хэзээ ч хүрэхгүй
    if (subscription.metadata[USER_ID_KEY] !== user.id || !isPro(subscription.status)) {
      return fail('You do not have an active subscription', 409)
    }

    const updated = await stripe.subscriptions.update(subscription.id, { cancel_at_period_end: body.cancel })
    return NextResponse.json(periodInfo(updated))
  } catch (error) {
    console.error('Subscription change failed:', error)
    return fail('Could not change your subscription. Please try again', 500)
  }
}
