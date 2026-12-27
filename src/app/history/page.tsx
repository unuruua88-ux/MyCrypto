import Link from 'next/link'
import { getServerSession } from 'next-auth'
import AuthButton from '@/components/auth/AuthButton'
import LocalTime from '@/components/LocalTime'
import { authOptions } from '@/lib/auth'
import { formatPrice } from '@/lib/format'
import { prisma } from '@/lib/prisma'

const trendColor: Record<string, string> = {
  BULLISH: 'bg-accent-green/20 text-accent-green',
  BEARISH: 'bg-accent-red/20 text-accent-red',
}

export default async function HistoryPage() {
  const session = await getServerSession(authOptions)
  const email = session?.user?.email
  // Зөвхөн нэвтэрсэн хүний өөрийнх нь шинжилгээ
  const analyses = email
    ? await prisma.chartAnalysis.findMany({
        where: { user: { email } },
        orderBy: { createdAt: 'desc' },
        take: 50,
      })
    : []

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h1 className="text-3xl font-bold gradient-text">History</h1>
        <p className="text-dark-400 mt-1">Your latest AI chart analyses</p>
      </div>

      {!email && (
        <div className="card flex flex-col items-center gap-4 py-12">
          <p className="text-dark-400">Sign in to see your history</p>
          <AuthButton />
        </div>
      )}

      {email && !analyses.length && (
        <div className="card flex flex-col items-center gap-4 py-12">
          <p className="text-dark-400">No analyses yet</p>
          <Link href="/ai-analysis" className="btn-primary">Analyze a chart</Link>
        </div>
      )}

      {analyses.map((item) => (
        <div key={item.id} className="card space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-3">
              <span className="font-semibold">
                {[item.symbol, item.timeframe].filter(Boolean).join(' · ') || 'Unknown chart'}
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${trendColor[item.trend ?? ''] ?? 'bg-dark-600 text-dark-400'}`}>
                {item.trend}
              </span>
              <span className="text-dark-400 text-sm">{item.confidence}%</span>
            </div>
            <span className="text-dark-400 text-sm">
              <LocalTime iso={item.createdAt.toISOString()} />
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
            {([
              ['Entry', item.entryPoint, ''],
              ['Stop Loss', item.stopLoss, 'text-accent-red'],
              ['TP1', item.takeProfit1, 'text-accent-green'],
              ['TP2', item.takeProfit2, 'text-accent-green'],
              ['TP3', item.takeProfit3, 'text-accent-green'],
            ] as const).map(([label, value, color]) => (
              <div key={label} className="p-3 bg-dark-700 rounded-lg">
                <p className="text-dark-400 text-xs">{label}</p>
                <p className={`font-semibold ${color}`}>{formatPrice(value)}</p>
              </div>
            ))}
          </div>

          <p className="text-sm leading-relaxed whitespace-pre-line">{item.analysis}</p>
        </div>
      ))}
    </div>
  )
}
