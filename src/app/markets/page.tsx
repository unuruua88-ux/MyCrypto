import CryptoTable from '@/components/dashboard/CryptoTable'
import QuickStats from '@/components/dashboard/QuickStats'

export default function MarketsPage() {
  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h1 className="text-3xl font-bold gradient-text">Markets</h1>
        <p className="text-dark-400 mt-1">Top 20 cryptocurrencies by market cap</p>
      </div>
      <QuickStats />
      <CryptoTable />
    </div>
  )
}
