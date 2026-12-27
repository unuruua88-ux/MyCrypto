import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getStripe, isPro, USER_ID_KEY } from '@/lib/stripe'

export async function POST(request: NextRequest) {
  try {
    // Browser зөвхөн багцын нэр илгээнэ, үнийг сервер сонгоно
    const { plan } = await request.json()
    const price =
      plan === 'monthly' ? process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO_MONTHLY
      : plan === 'yearly' ? process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO_YEARLY
      : undefined
    if (!price) {
      return NextResponse.json({ error: 'Unknown plan' }, { status: 400 })
    }

    const session = await getServerSession(authOptions)
    const email = session?.user?.email
    const user = email ? await prisma.user.findUnique({ where: { email } }) : null
    if (!user) {
      return NextResponse.json({ error: 'Please sign in first' }, { status: 401 })
    }
    if (isPro(user.subscriptionStatus)) {
      return NextResponse.json({ error: 'You already have Pro' }, { status: 409 })
    }

    const metadata = { [USER_ID_KEY]: user.id }
    const site = request.nextUrl.origin
    const checkout = await getStripe().checkout.sessions.create({
      mode: 'subscription',
      line_items: [{ price, quantity: 1 }],
      success_url: `${site}/pricing?success=true`,
      cancel_url: `${site}/pricing?canceled=true`,
      ...(user.stripeCustomerId ? { customer: user.stripeCustomerId } : { customer_email: email! }),
      metadata,
      subscription_data: { metadata },
    })

    return NextResponse.json({ url: checkout.url })
  } catch (error) {
    console.error('Stripe checkout error:', error)
    return NextResponse.json({ error: 'Failed to create checkout session' }, { status: 500 })
  }
}
