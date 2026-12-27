'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useQuery } from '@tanstack/react-query'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { Plus, TrendingUp, TrendingDown, DollarSign, Percent, Pencil, Trash2 } from 'lucide-react'
import AuthButton from '@/components/auth/AuthButton'
import AssetModal, { type Holding } from '@/components/portfolio/AssetModal'
import { fetchCoins, type Coin } from '@/lib/coins'
import { formatPrice } from '@/lib/format'

const COLORS = ['#F7931A', '#627EEA', '#00FFA3', '#E84142', '#A855F7', '#22D3EE', '#FACC15', '#EC4899', '#84CC16', '#94A3B8']

const money = (value: number, sign = false) =>
  `${value < 0 ? '-' : sign ? '+' : ''}$${Math.abs(value).toLocaleString('en-US', { maximumFractionDigits: 2 })}`
const percent = (value: number | null) =>
  value == null ? '—' : `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`
const color = (value: number) => (value >= 0 ? 'text-accent-green' : 'text-accent-red')

export default function PortfolioPage() {
  const { data: session, status } = useSession()
  const email = session?.user?.email
  // undefined: хаалттай, null: шинээр нэмэх, Holding: засах
  const [editing, setEditing] = useState<Holding | null | undefined>(undefined)
  const [deleteError, setDeleteError] = useState('')

  const { data, isError, refetch } = useQuery<{ pro: boolean; holdings: Holding[] }>({
    queryKey: ['portfolio', email],
    queryFn: async () => {
      const response = await fetch('/api/portfolio')
      if (!response.ok) throw new Error('Failed to load portfolio')
      return response.json()
    },
    enabled: !!email,
    refetchInterval: false, // Зөвхөн үнэ 30 секунд тутам шинэчлэгдэнэ
  })
  const { data: coins, isError: pricesFailed } = useQuery<Coin[]>({
    queryKey: ['crypto', 250],
    queryFn: () => fetchCoins(250),
    enabled: !!data?.pro,
  })

  const rows = (data?.holdings ?? [])
    .map((holding) => {
      const coin = coins?.find((c) => c.symbol.toUpperCase() === holding.symbol && c.name === holding.name)
      const price = coin?.current_price ?? null
      const value = price == null ? null : holding.amount * price
      const cost = holding.amount * holding.avgPrice
      const pnl = value == null ? null : value - cost
      return { ...holding, image: coin?.image, price, value, cost, pnl }
    })
    .sort((a, b) => (b.value ?? 0) - (a.value ?? 0))

  // Үнэ нь мэдэгдэхгүй криптог нийлбэрт оруулбал ашиг буруу гарна
  const priced = rows.filter((row) => row.value != null)
  const totalValue = priced.reduce((sum, row) => sum + row.value!, 0)
  const totalCost = priced.reduce((sum, row) => sum + row.cost, 0)
  const totalPnL = totalValue - totalCost
  const totalReturn = totalCost > 0 ? (totalPnL / totalCost) * 100 : null
  const waiting = rows.length > 0 && !priced.length
  const pieData = priced.map((row, i) => ({ name: row.symbol, value: row.value!, color: COLORS[i % COLORS.length] }))

  const remove = async (holding: Holding) => {
    if (!window.confirm(`Remove ${holding.name} from your portfolio?`)) return
    setDeleteError('')
    const response = await fetch(`/api/portfolio?id=${holding.id}`, { method: 'DELETE' }).catch(() => null)
    if (!response?.ok) setDeleteError(`Could not remove ${holding.name}. Please try again`)
    await refetch()
  }

  const message = (text: string, action?: React.ReactNode) => (
    <div className="card flex flex-col items-center gap-4 py-12">
      <p className="text-dark-400">{text}</p>
      {action}
    </div>
  )

  return (
    <>
      <div className="space-y-6 animate-slide-up">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold gradient-text">Portfolio</h1>
            <p className="text-dark-400 mt-1">Track your cryptocurrency holdings</p>
          </div>
          {data?.pro && (
            <button onClick={() => setEditing(null)} className="btn-primary flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Add Asset
            </button>
          )}
        </div>

        {status === 'unauthenticated' && message('Sign in to track your portfolio', <AuthButton />)}
        {status !== 'unauthenticated' && !data && !isError && message('Loading your portfolio...')}
        {isError && !data &&
          message('Could not load your portfolio', <button onClick={() => refetch()} className="btn-primary">Retry</button>)}
        {data && !data.pro &&
          message('Portfolio tracking is a Pro feature', <Link href="/pricing" className="btn-primary">Upgrade to Pro</Link>)}
        {data?.pro && !rows.length && message('No assets yet. Press Add Asset to add your first coin')}
        {deleteError && <p role="alert" className="text-accent-red">{deleteError}</p>}

        {rows.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="card flex items-center gap-3">
                <div className="p-3 bg-accent-blue/10 rounded-xl">
                  <DollarSign className="w-6 h-6 text-accent-blue" />
                </div>
                <div>
                  <p className="text-dark-400 text-sm">Total Value</p>
                  <p className="text-2xl font-bold">{waiting ? '—' : money(totalValue)}</p>
                </div>
              </div>
              <div className="card flex items-center gap-3">
                <div className={`p-3 rounded-xl ${totalPnL >= 0 ? 'bg-accent-green/10' : 'bg-accent-red/10'}`}>
                  {totalPnL >= 0 ? (
                    <TrendingUp className="w-6 h-6 text-accent-green" />
                  ) : (
                    <TrendingDown className="w-6 h-6 text-accent-red" />
                  )}
                </div>
                <div>
                  <p className="text-dark-400 text-sm">Total P&L</p>
                  <p className={`text-2xl font-bold ${waiting ? '' : color(totalPnL)}`}>
                    {waiting ? '—' : money(totalPnL, true)}
                  </p>
                </div>
              </div>
              <div className="card flex items-center gap-3">
                <div className="p-3 rounded-xl bg-accent-purple/10">
                  <Percent className="w-6 h-6 text-accent-purple" />
                </div>
                <div>
                  <p className="text-dark-400 text-sm">Return</p>
                  <p className={`text-2xl font-bold ${totalReturn == null ? '' : color(totalReturn)}`}>
                    {percent(totalReturn)}
                  </p>
                </div>
              </div>
            </div>

            {pricesFailed && !coins && <p className="text-accent-red">Live prices are unavailable right now</p>}
            {coins && priced.length < rows.length && (
              <p className="text-dark-400 text-sm">Coins without a live price are not included in the totals</p>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="card">
                <h2 className="text-lg font-semibold mb-4">Allocation</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={pieData.length > 1 ? 3 : 0}
                        dataKey="value"
                        stroke="none"
                      >
                        {pieData.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ backgroundColor: '#21262d', border: '1px solid #30363d', borderRadius: '8px' }}
                        itemStyle={{ color: '#fff' }}
                        formatter={(value: number, name: string) => [money(value), name]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {pieData.map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-dark-400">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      {item.name} {totalValue > 0 && `${((item.value / totalValue) * 100).toFixed(1)}%`}
                    </div>
                  ))}
                </div>
              </div>

              <div className="card lg:col-span-2">
                <h2 className="text-lg font-semibold mb-4">Holdings</h2>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-dark-600 text-dark-400 text-sm text-right">
                        <th className="text-left py-3 px-3 font-medium">Asset</th>
                        <th className="py-3 px-3 font-medium">Holdings</th>
                        <th className="py-3 px-3 font-medium">Avg Price</th>
                        <th className="py-3 px-3 font-medium">Current Price</th>
                        <th className="py-3 px-3 font-medium">Value</th>
                        <th className="py-3 px-3 font-medium">P&L</th>
                        <th className="py-3 px-3"><span className="sr-only">Actions</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row) => (
                        <tr key={row.id} className="border-b border-dark-600/50 hover:bg-dark-700/50 text-right">
                          <td className="py-4 px-3 text-left">
                            <div className="flex items-center gap-3">
                              {row.image && <img src={row.image} alt="" className="w-8 h-8 rounded-full" />}
                              <div>
                                <p className="font-medium">{row.symbol}</p>
                                <p className="text-dark-400 text-sm">{row.name}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-3 font-medium">{formatPrice(row.amount)}</td>
                          <td className="py-4 px-3 text-dark-400">${formatPrice(row.avgPrice)}</td>
                          <td className="py-4 px-3 font-medium">{row.price == null ? '—' : `$${formatPrice(row.price)}`}</td>
                          <td className="py-4 px-3 font-medium">{row.value == null ? '—' : money(row.value)}</td>
                          <td className={`py-4 px-3 ${row.pnl == null ? '' : color(row.pnl)}`}>
                            {row.pnl == null ? '—' : (
                              <>
                                <p className="font-medium">{money(row.pnl, true)}</p>
                                <p className="text-sm">{percent(row.cost > 0 ? (row.pnl / row.cost) * 100 : null)}</p>
                              </>
                            )}
                          </td>
                          <td className="py-4 px-3 whitespace-nowrap">
                            <button
                              onClick={() => setEditing(row)}
                              aria-label={`Edit ${row.name}`}
                              className="p-2 text-dark-400 hover:text-white"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => remove(row)}
                              aria-label={`Remove ${row.name}`}
                              className="p-2 text-dark-400 hover:text-accent-red"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* animate-slide-up дотор fixed цонх буруу байрладаг тул гадна нь */}
      {editing !== undefined && (
        <AssetModal
          holding={editing}
          holdings={data?.holdings ?? []}
          coins={coins ?? []}
          onClose={() => setEditing(undefined)}
          onSaved={() => refetch()}
        />
      )}
    </>
  )
}
