import { NextRequest, NextResponse } from 'next/server'
import type Stripe from 'stripe'
import { prisma } from '@/lib/prisma'
import { getStripe, isPro, USER_ID_KEY } from '@/lib/stripe'

export async function POST(request: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!secret) {
    console.error('STRIPE_WEBHOOK_SECRET is not set')
    return NextResponse.json({ error: 'Webhook is not configured' }, { status: 500 })
  }

  let event: Stripe.Event
  try {
    event = getStripe().webhooks.constructEvent(
      await request.text(),
      request.headers.get('stripe-signature') ?? '',
      secret
    )
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  switch (event.type) {
    case 'customer.subscription.created':
    case 'customer.subscription.updated':
    case 'customer.subscription.deleted':
      // Алдаа гарвал 500 буцна, Stripe дараа нь дахин илгээнэ
      await saveSubscription(event.data.object.id)
  }

  return NextResponse.json({ received: true })
}

async function saveSubscription(id: string) {
  // Мэдэгдлүүд дараалал алдаж ирж болох тул хамгийн сүүлийн төлөвийг Stripe-аас авна
  const subscription = await getStripe().subscriptions.retrieve(id)

  const userId = subscription.metadata[USER_ID_KEY]
  if (!userId) return // өөр сайтын төлбөр
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) return

  // Хуучин захиалга цуцлагдахад шинэ захиалгын эрхийг хаахгүй
  const isOther = user.stripeSubscriptionId && user.stripeSubscriptionId !== id
  if (isOther && !isPro(subscription.status)) return

  const { customer } = subscription
  await prisma.user.update({
    where: { id: userId },
    data: {
      stripeCustomerId: typeof customer === 'string' ? customer : customer.id,
      stripeSubscriptionId: id,
      subscriptionStatus: subscription.status,
      currentPeriodEnd: new Date(subscription.items.data[0].current_period_end * 1000),
    },
  })
}
