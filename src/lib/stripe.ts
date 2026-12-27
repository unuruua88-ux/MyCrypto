import Stripe from 'stripe'

let stripe: Stripe | undefined

// Түлхүүргүй үед build унахгүйн тулд анх хэрэглэх үед л үүсгэнэ
export function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error('STRIPE_SECRET_KEY is not set')
  return (stripe ??= new Stripe(process.env.STRIPE_SECRET_KEY))
}

// Энэ Stripe дансыг hellocrypto сайт бас ашигладаг, түүний webhook `userId`-г уншдаг.
// Төлбөрүүд холилдохгүйн тулд энэ сайт өөр нэр хэрэглэнэ.
export const USER_ID_KEY = 'mycryptoUserId'

export function isPro(status?: string | null) {
  return status === 'active' || status === 'trialing'
}

// Захиалга хэзээ сунгагдах, эсвэл цуцлагдсан бол хэзээ дуусах
export function periodInfo(subscription: Stripe.Subscription) {
  const end = subscription.cancel_at ?? subscription.items.data[0].current_period_end
  return {
    ending: subscription.cancel_at_period_end || subscription.cancel_at != null,
    endsAt: new Date(end * 1000).toISOString(),
  }
}
