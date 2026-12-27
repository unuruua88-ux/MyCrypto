import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { isPro } from '@/lib/stripe'

export const maxDuration = 60

const FREE_ANALYSES_PER_DAY = 3
const MODEL = process.env.GEMINI_MODEL || 'gemini-flash-lite-latest'

const price = { type: 'NUMBER', nullable: true }
// Gemini яг энэ хэлбэрээр хариулна
const SCHEMA = {
  type: 'OBJECT',
  properties: {
    isChart: { type: 'BOOLEAN' },
    symbol: { type: 'STRING', nullable: true },
    timeframe: { type: 'STRING', nullable: true },
    trend: { type: 'STRING', enum: ['BULLISH', 'BEARISH', 'NEUTRAL'] },
    entryPoint: price,
    stopLoss: price,
    takeProfit1: price,
    takeProfit2: price,
    takeProfit3: price,
    confidence: { type: 'INTEGER' },
    analysis: { type: 'STRING' },
  },
  required: [
    'isChart', 'symbol', 'timeframe', 'trend', 'entryPoint', 'stopLoss',
    'takeProfit1', 'takeProfit2', 'takeProfit3', 'confidence', 'analysis',
  ],
}

const PROMPT = `You are an expert technical analyst. Analyze this trading chart image.
- Set isChart to false if the image is not a price chart.
- Read the symbol, timeframe and prices from the image. Use null for anything you cannot read; never invent prices.
- Give entry, stop loss and three take profit levels, based on the price scale.
- confidence is 0-100.
- analysis: trend, support and resistance, visible indicators, and the main risk. Plain text, no markdown.`

function fail(error: string, status: number) {
  return NextResponse.json({ error }, { status })
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const email = session?.user?.email
    const user = email ? await prisma.user.findUnique({ where: { email } }) : null
    if (!user) return fail('Please sign in first', 401)

    const { image, language } = await request.json()
    const match = /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/.exec(typeof image === 'string' ? image : '')
    if (!match) return fail('Please upload a PNG, JPG or WebP image', 400)

    if (!isPro(user.subscriptionStatus)) {
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000)
      const used = await prisma.chartAnalysis.count({ where: { userId: user.id, createdAt: { gte: since } } })
      if (used >= FREE_ANALYSES_PER_DAY) {
        return fail(`Free plan allows ${FREE_ANALYSES_PER_DAY} analyses per day. Upgrade to Pro for unlimited.`, 429)
      }
    }

    if (!process.env.GEMINI_API_KEY) return fail('GEMINI_API_KEY is not configured', 503)

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: `${PROMPT}\n- Write the analysis text in ${language === 'en' ? 'English' : 'Mongolian (Cyrillic)'}.` },
            { inlineData: { mimeType: match[1], data: match[2] } },
          ],
        }],
        generationConfig: { responseMimeType: 'application/json', responseSchema: SCHEMA },
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(50_000),
    })
    if (!response.ok) {
      console.error('Gemini error:', response.status, (await response.text()).slice(0, 500))
      return response.status === 429
        ? fail('The AI free limit is used up for now. Please try again later.', 503)
        : fail('The AI service failed. Please try again.', 502)
    }

    const parts: { text?: string }[] = (await response.json()).candidates?.[0]?.content?.parts ?? []
    const { isChart, ...result } = JSON.parse(parts.map((part) => part.text ?? '').join(''))
    if (!isChart) return fail('This image does not look like a price chart', 422)

    // Харьцааг AI-аар таалгахгүй, үнээс нь бодно: сүүлийн зорилт хүртэлх ашиг / эрсдэл
    const { entryPoint, stopLoss, takeProfit3 } = result
    const risk = Math.abs(entryPoint - stopLoss)
    result.riskReward =
      entryPoint != null && stopLoss != null && takeProfit3 != null && risk > 0
        ? Math.round((Math.abs(takeProfit3 - entryPoint) / risk) * 10) / 10
        : null

    // Түүх хадгална, мөн өдрийн хязгаарыг үүгээр тоолно. Зургийг өөрийг нь хадгалахгүй.
    await prisma.chartAnalysis.create({
      data: {
        userId: user.id,
        imageUrl: '',
        symbol: result.symbol,
        timeframe: result.timeframe,
        trend: result.trend,
        entryPoint: result.entryPoint,
        stopLoss: result.stopLoss,
        takeProfit1: result.takeProfit1,
        takeProfit2: result.takeProfit2,
        takeProfit3: result.takeProfit3,
        riskReward: result.riskReward,
        confidence: result.confidence,
        analysis: result.analysis,
      },
    })

    return NextResponse.json(result)
  } catch (error) {
    console.error('Analysis error:', error)
    return fail('Analysis failed. Please try again.', 500)
  }
}
