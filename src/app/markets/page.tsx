'use client'

import { Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import CryptoTable from '@/components/dashboard/CryptoTable'
import QuickStats from '@/components/dashboard/QuickStats'

function Markets() {
  // Хаягаас шууд уншина: серверээс авбал refresh хийсний дараа "Show all" хуучин үр дүнгээ үзүүлсээр байдаг
  const query = (useSearchParams().get('q') ?? '').trim()

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h1 className="text-3xl font-bold gradient-text">Markets</h1>
        {query ? (
          <p className="text-dark-400 mt-1">
            Results for “{query}” ·{' '}
            <Link href="/markets" className="text-accent-blue hover:underline">Show all</Link>
          </p>
        ) : (
          <p className="text-dark-400 mt-1">Top 20 cryptocurrencies by market cap</p>
        )}
      </div>
      <QuickStats />
      <CryptoTable key={query} query={query} />
    </div>
  )
}

export default function MarketsPage() {
  return (
    <Suspense>
      <Markets />
    </Suspense>
  )
}
