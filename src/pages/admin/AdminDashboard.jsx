import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../lib/api.js'
import { formatRupiah } from '../../lib/format.js'

const DEFAULT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/**
 * Halaman Admin Dashboard — terhubung penuh ke `GET /api/v1/admin/dashboard`.
 */
export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true
    api
      .get('/admin/dashboard', { useAdminToken: true })
      .then(({ data }) => {
        if (active) setStats(data?.data || null)
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const ordersCompleted = stats?.ordersCompleted ?? 0
  const totalOrders = stats?.totalOrders ?? 0
  const totalRevenue = stats?.totalRevenue ?? 0
  const totalCustomers = stats?.totalCustomers ?? 0
  const activeProducts = stats?.activeProducts ?? stats?.totalProducts ?? 0
  const topProducts = Array.isArray(stats?.topProducts) ? stats.topProducts : []
  const trend = Array.isArray(stats?.revenueTrend) && stats.revenueTrend.length > 0
    ? stats.revenueTrend
    : DEFAULT_MONTHS.map((m) => ({ month: m, thisYear: 0, lastYear: 0 }))

  const maxVal = Math.max(
    1000000,
    ...trend.map((t) => Math.max(Number(t.thisYear || 0), Number(t.lastYear || 0))),
  )

  const buildPolyline = (values, h = 150, w = 600) =>
    values
      .map((v, i) => {
        const x = values.length > 1 ? Math.round((i / (values.length - 1)) * w) : 0
        const y = Math.round(h - (v / maxVal) * (h - 24) - 12)
        return `${x},${y}`
      })
      .join(' ')

  const customerOrdersRatio = Math.min(
    90,
    Math.max(15, Math.round((totalCustomers / Math.max(1, totalCustomers + totalOrders)) * 100)),
  )
  const circumference = 2 * Math.PI * 28
  const customersDash = (customerOrdersRatio / 100) * circumference

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-h1 font-bold text-ink-pure sm:text-display">Dashboard</h1>
        {isLoading && <span className="text-caption text-ink-muted">Memuat data live...</span>}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="rounded-av-md border-2 border-admin-card-border bg-surface-white p-5 shadow-av-admin-card">
          <p className="text-body-sm font-bold text-ink-pure">Orders Completed</p>
          <p className="mt-2 tabular-nums text-h2 font-bold text-ink-muted">
            {ordersCompleted}
            <span className="text-body-sm font-normal text-ink-placeholder">
              {' '}
              / {totalOrders} orders
            </span>
          </p>
        </div>

        <div className="rounded-av-md border-2 border-admin-card-border bg-surface-white p-5 shadow-av-admin-card">
          <p className="text-body-sm font-bold text-ink-pure">Total Revenue</p>
          <p className="mt-2 tabular-nums text-h2 font-bold text-admin-active-prd">
            {formatRupiah(totalRevenue)}
          </p>
        </div>

        <div className="rounded-av-md border-2 border-admin-card-border bg-surface-white p-5 shadow-av-admin-card">
          <p className="text-body-sm font-bold text-ink-pure">Customers / Products</p>
          <p className="mt-2 tabular-nums text-h2 font-bold text-ink-muted">
            {totalCustomers}
            <span className="mx-1.5 text-body-sm font-normal text-ink-placeholder">/</span>
            {activeProducts}
          </p>
        </div>
      </div>

      {/* Revenue Chart */}
      <section className="rounded-av-lg border border-admin-card-border/60 bg-surface-white p-5 shadow-av-admin-card sm:p-6">
        <div className="mb-4 flex flex-wrap items-center gap-6">
          <h2 className="text-body-sm font-bold text-ink-pure">Revenue</h2>
          <div className="flex items-center gap-4 text-caption text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-av-pill bg-ink-pure" /> This year
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-av-pill bg-ink-placeholder" /> Last year
            </span>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <div className="min-w-[460px]">
            <svg viewBox="0 0 640 180" className="h-44 w-full" aria-label="Revenue trend chart">
              {[30, 80, 130].map((y, idx) => (
                <g key={y}>
                  <line x1="48" y1={y} x2="636" y2={y} stroke="#F1EFF0" strokeWidth="1" />
                  <text x="0" y={y + 4} fill="#ADADAD" fontSize="10">
                    {idx === 0
                      ? `${Math.round(maxVal / 1000000)}M`
                      : idx === 1
                        ? `${Math.round((maxVal * 0.66) / 1000000)}M`
                        : `${Math.round((maxVal * 0.33) / 1000000)}M`}
                  </text>
                </g>
              ))}
              <g transform="translate(48, 0)">
                <polyline
                  fill="none"
                  stroke="#D1D5DB"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                  points={buildPolyline(trend.map((t) => Number(t.lastYear || 0)), 150, 580)}
                />
                <polyline
                  fill="none"
                  stroke="#1A1A1A"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  points={buildPolyline(trend.map((t) => Number(t.thisYear || 0)), 150, 580)}
                />
                {trend.map((t, i) => (
                  <text
                    key={t.month}
                    x={trend.length > 1 ? (i / (trend.length - 1)) * 580 : 0}
                    y="174"
                    textAnchor="middle"
                    fill="#9CA3AF"
                    fontSize="10"
                  >
                    {t.month}
                  </text>
                ))}
              </g>
            </svg>
          </div>
        </div>
      </section>

      {/* Bottom Row: Top Products & Customer Overview */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Top Products */}
        <section className="rounded-av-md border-2 border-admin-card-border bg-surface-white p-5 shadow-av-admin-card lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-body-sm font-bold text-ink-pure">Top Products</h2>
            <Link
              to="/admin/stocks"
              className="text-caption font-semibold text-admin-active-prd hover:underline"
            >
              Manage Stocks →
            </Link>
          </div>
          {topProducts.length === 0 ? (
            <p className="text-caption text-ink-muted">Belum ada data penjualan produk.</p>
          ) : (
            <div className="divide-y divide-surface-border-soft">
              {topProducts.map((product) => (
                <div
                  key={product.id || product.product_id}
                  className="flex items-center gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-av-sm bg-product-placeholder-bg text-[8px] font-bold text-ink-plum">
                    {product.primary_image ? (
                      <img
                        src={product.primary_image}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      'AV'
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-body-sm font-bold text-ink-pure">
                      {product.name}
                    </p>
                    <p className="text-caption text-ink-muted">
                      {product.category || 'Figure'} · Terjual {product.total_sold ?? product.totalSold ?? 0} unit
                    </p>
                  </div>
                  <p className="shrink-0 tabular-nums text-body-sm font-bold text-brand-rose">
                    {formatRupiah(product.total_revenue ?? product.revenue ?? 0)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Customer Overview */}
        <section className="rounded-av-md border-2 border-admin-card-border bg-surface-white p-5 shadow-av-admin-card lg:col-span-5">
          <h2 className="text-body-sm font-bold text-ink-pure">Customer Overview</h2>
          <div className="mt-5 flex items-center justify-center gap-8">
            <svg
              viewBox="0 0 112 112"
              className="h-28 w-28 shrink-0 -rotate-90"
              role="img"
              aria-label="Customer distribution pie chart"
            >
              <circle cx="56" cy="56" r="28" fill="none" stroke="#6ED6EB" strokeWidth="56" />
              <circle
                cx="56"
                cy="56"
                r="28"
                fill="none"
                stroke="#F42073"
                strokeWidth="56"
                strokeDasharray={`${customersDash} ${circumference}`}
              />
            </svg>
            <div className="space-y-3 text-caption">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-av-pill bg-admin-chart-pink" />
                <span className="text-ink-muted">
                  Customers (<strong className="text-ink-pure">{totalCustomers}</strong>)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-av-pill bg-admin-chart-cyan" />
                <span className="text-ink-muted">
                  Orders (<strong className="text-ink-pure">{totalOrders}</strong>)
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
