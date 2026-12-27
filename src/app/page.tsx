import CryptoTable from '@/components/dashboard/CryptoTable'
import MarketOverview from '@/components/dashboard/MarketOverview'
import PriceChart from '@/components/dashboard/PriceChart'
import QuickStats from '@/components/dashboard/QuickStats'

export default function Home() {
  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Dashboard</h1>
          <p className="text-dark-400 mt-1">Real-time cryptocurrency market overview</p>
        </div>
      </div>

      {/* Quick Stats */}
      <QuickStats />

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Price Chart - Takes 2 columns */}
        <div className="lg:col-span-2">
          <PriceChart />
        </div>

        {/* Market Overview */}
        <div>
          <MarketOverview />
        </div>
      </div>

      {/* Crypto Table */}
      <CryptoTable />
    </div>
  )
}
