'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Nav from '@/components/Nav'
import toast from 'react-hot-toast'

interface Stats {
  totalRevenue: number
  totalOrders: number
  totalViews: number
  totalAbandoned: number
  orders: Array<{ id: string; customer_name: string; customer_email: string; product_name: string; amount_cents: number; created_at: string }>
  viewsByProduct: Record<string, number>
  abandonedGroups: Array<{ product: string; step: string; count: number }>
  reviews: Array<{ customer_name: string; rating: number; body: string; created_at: string; products: { name: string } | null }>
  revenueByProduct: Record<string, number>
}

function fmt(cents: number) {
  return `$${(cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export default function Dashboard() {
  const router = useRouter()
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'overview' | 'orders' | 'reviews' | 'abandoned'>('overview')

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) { router.push('/login'); return }
      fetchStats()
    })
  }, [])

  async function fetchStats() {
    try {
      const res = await fetch('/api/dashboard')
      if (res.status === 401) { router.push('/login'); return }
      const data = await res.json()
      setStats(data)
    } catch {
      toast.error('Failed to load dashboard data.')
    } finally {
      setLoading(false)
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-nyx-bg flex items-center justify-center">
        <Nav />
        <div className="text-nyx-muted text-sm">Loading dashboard…</div>
      </div>
    )
  }

  if (!stats) return null

  const maxViews = Math.max(...Object.values(stats.viewsByProduct), 1)

  return (
    <div className="min-h-screen bg-nyx-bg">
      <Nav />
      <div className="max-w-6xl mx-auto px-6 pt-24 pb-16">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-white">Dashboard</h1>
            <p className="text-sm text-nyx-muted mt-0.5">Real-time store analytics</p>
          </div>
          <div className="flex gap-3">
            <button onClick={fetchStats} className="text-sm text-nyx-muted hover:text-white border border-nyx-border rounded-lg px-4 py-2 hover:border-nyx-subtle transition">
              ↻ Refresh
            </button>
            <button onClick={handleLogout} className="text-sm text-nyx-muted hover:text-white border border-nyx-border rounded-lg px-4 py-2 hover:border-nyx-subtle transition">
              Sign out
            </button>
          </div>
        </div>

        {/* Metric cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total revenue', value: fmt(stats.totalRevenue), sub: 'all time' },
            { label: 'Orders', value: stats.totalOrders.toString(), sub: 'completed' },
            { label: 'Page views', value: stats.totalViews.toLocaleString(), sub: 'product pages' },
            { label: 'Abandoned', value: stats.totalAbandoned.toString(), sub: 'dropped off' },
          ].map(m => (
            <div key={m.label} className="bg-nyx-surface border border-nyx-border rounded-xl p-5">
              <p className="text-xs text-nyx-muted mb-2">{m.label}</p>
              <p className="text-2xl font-semibold text-white">{m.value}</p>
              <p className="text-xs text-nyx-muted mt-1">{m.sub}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-nyx-border mb-8">
          {(['overview', 'orders', 'reviews', 'abandoned'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 text-sm capitalize transition-colors -mb-px border-b-2 ${
                tab === t
                  ? 'text-nyx-purple border-nyx-purple'
                  : 'text-nyx-muted border-transparent hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Overview tab */}
        {tab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Views by product */}
            <div className="bg-nyx-surface border border-nyx-border rounded-xl p-6">
              <h3 className="text-sm font-medium text-white mb-5">Views by product</h3>
              <div className="space-y-4">
                {Object.entries(stats.viewsByProduct).map(([slug, count]) => (
                  <div key={slug}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-gray-300">{slug}</span>
                      <span className="text-nyx-muted">{count}</span>
                    </div>
                    <div className="h-1.5 bg-nyx-border rounded-full overflow-hidden">
                      <div
                        className="h-full bg-nyx-purple rounded-full"
                        style={{ width: `${Math.round((count / maxViews) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Revenue by product */}
            <div className="bg-nyx-surface border border-nyx-border rounded-xl p-6">
              <h3 className="text-sm font-medium text-white mb-5">Revenue by product</h3>
              <div className="space-y-3">
                {Object.entries(stats.revenueByProduct)
                  .sort((a, b) => b[1] - a[1])
                  .map(([name, cents]) => (
                    <div key={name} className="flex items-center justify-between py-2 border-b border-nyx-border last:border-0">
                      <span className="text-sm text-gray-300">{name}</span>
                      <span className="text-sm font-medium text-nyx-purple">{fmt(cents)}</span>
                    </div>
                  ))}
                {Object.keys(stats.revenueByProduct).length === 0 && (
                  <p className="text-sm text-nyx-muted text-center py-4">No sales yet</p>
                )}
              </div>
            </div>

            {/* Recent orders preview */}
            <div className="md:col-span-2 bg-nyx-surface border border-nyx-border rounded-xl p-6">
              <h3 className="text-sm font-medium text-white mb-5">Recent purchases</h3>
              {stats.orders.slice(0, 5).map(o => (
                <div key={o.id} className="flex items-center justify-between py-3 border-b border-nyx-border last:border-0">
                  <div>
                    <p className="text-sm text-white font-medium">{o.customer_name}</p>
                    <p className="text-xs text-nyx-muted">{o.customer_email}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-white">{o.product_name}</p>
                    <p className="text-xs text-nyx-muted">{timeAgo(o.created_at)}</p>
                  </div>
                  <span className="text-sm font-semibold text-nyx-purple ml-6">{fmt(o.amount_cents)}</span>
                </div>
              ))}
              {stats.orders.length === 0 && (
                <p className="text-sm text-nyx-muted text-center py-4">No orders yet</p>
              )}
            </div>
          </div>
        )}

        {/* Orders tab */}
        {tab === 'orders' && (
          <div className="bg-nyx-surface border border-nyx-border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-nyx-border">
                  <th className="text-left px-5 py-3 text-xs text-nyx-muted font-medium">Customer</th>
                  <th className="text-left px-5 py-3 text-xs text-nyx-muted font-medium">Product</th>
                  <th className="text-left px-5 py-3 text-xs text-nyx-muted font-medium">Amount</th>
                  <th className="text-left px-5 py-3 text-xs text-nyx-muted font-medium">When</th>
                </tr>
              </thead>
              <tbody>
                {stats.orders.map(o => (
                  <tr key={o.id} className="border-b border-nyx-border last:border-0 hover:bg-white/[0.02] transition-colors">
                    <td className="px-5 py-4">
                      <p className="text-white font-medium">{o.customer_name}</p>
                      <p className="text-xs text-nyx-muted">{o.customer_email}</p>
                    </td>
                    <td className="px-5 py-4 text-gray-300">{o.product_name}</td>
                    <td className="px-5 py-4 text-nyx-purple font-semibold">{fmt(o.amount_cents)}</td>
                    <td className="px-5 py-4 text-nyx-muted">{timeAgo(o.created_at)}</td>
                  </tr>
                ))}
                {stats.orders.length === 0 && (
                  <tr><td colSpan={4} className="px-5 py-10 text-center text-nyx-muted">No orders yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Reviews tab */}
        {tab === 'reviews' && (
          <div className="space-y-4">
            {stats.reviews.map((r, i) => (
              <div key={i} className="bg-nyx-surface border border-nyx-border rounded-xl p-5">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-white text-sm">{r.customer_name}</span>
                    {r.products && (
                      <span className="text-xs text-nyx-muted bg-white/5 px-2 py-0.5 rounded-full">{r.products.name}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-yellow-400 text-sm">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                    <span className="text-xs text-nyx-muted">{timeAgo(r.created_at)}</span>
                  </div>
                </div>
                {r.body && <p className="text-sm text-gray-300 leading-relaxed">{r.body}</p>}
              </div>
            ))}
            {stats.reviews.length === 0 && (
              <div className="text-center py-12 text-nyx-muted text-sm">No reviews yet</div>
            )}
          </div>
        )}

        {/* Abandoned tab */}
        {tab === 'abandoned' && (
          <div className="bg-nyx-surface border border-nyx-border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-nyx-border">
                  <th className="text-left px-5 py-3 text-xs text-nyx-muted font-medium">Product</th>
                  <th className="text-left px-5 py-3 text-xs text-nyx-muted font-medium">Dropped off at</th>
                  <th className="text-left px-5 py-3 text-xs text-nyx-muted font-medium">Count</th>
                </tr>
              </thead>
              <tbody>
                {stats.abandonedGroups.map((a, i) => (
                  <tr key={i} className="border-b border-nyx-border last:border-0 hover:bg-white/[0.02]">
                    <td className="px-5 py-4 text-white">{a.product}</td>
                    <td className="px-5 py-4">
                      <span className="bg-yellow-500/10 text-yellow-400 text-xs px-2.5 py-1 rounded-full border border-yellow-500/20">
                        {a.step}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-semibold text-white">{a.count}</td>
                  </tr>
                ))}
                {stats.abandonedGroups.length === 0 && (
                  <tr><td colSpan={3} className="px-5 py-10 text-center text-nyx-muted">No abandoned checkouts</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
