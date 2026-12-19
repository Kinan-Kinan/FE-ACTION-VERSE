import { Link } from 'react-router-dom'
import { formatRupiah } from '../../lib/format.js'
import { useAuthStore } from '../../store/authStore.js'
import { useOrderStore } from '../../store/orderStore.js'
import { useProductStore } from '../../store/productStore.js'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul']
const THIS_YEAR = [12, 14, 7, 13, 25, 29, 24]
const LAST_YEAR = [6, 13, 20, 7, 15, 25, 30]

/**
 * Halaman Admin Dashboard — mengikuti 111746.png
 * Kartu ringkasan: Orders Completed, Total Revenue (Rp), Total Customers & Products + Top Products.
 */
export default function AdminDashboard() {
  const orders = useOrderStore((s) => s.orders)
  const products = useProductStore((s) => s.products)
  const users = useAuthStore((s) => s.users)

  const completedOrders = orders.filter((o) => o.status === 'DELIVERED')
  const nonCancelledOrders = orders.filter((o) => o.status !== 'CANCELLED')
  const totalRevenue = nonCancelledOrders.reduce((sum, o) => sum + (o.total || 0), 0)
  const activeProducts = products.filter((p) => p.isActive !== false)
  const topProducts = [...activeProducts]
    .sort((a, b) => b.reviewCount - a.reviewCount)
    .slice(0, 3)

  const customerOrdersRatio = Math.min(
    90,
    Math.max(25, Math.round((users.length / Math.max(1, users.length + 2)) * 100)),
  )

  const buildPolyline = (data, h = 150, w = 600) =>
    data
      .map((v, i) => {
        const x = Math.round((i / (data.length - 1)) * w)
        const y = Math.round(h - (v / 34) * (h - 20) - 10)
        return `${x},${y}`
      })
      .join(' ')

  const circumference = 2 * Math.PI * 28
  const customersDash = (customerOrdersRatio / 100) * circumference

  return (
    <div className="space-y-6">
      <h1 className="text-h1 font-bold text-ink-pure sm:text-display">Dashboard</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="rounded-av-md border-2 border-admin-card-border bg-surface-white p-5 shadow-av-admin-card">
          <p className="text-body-sm font-bold text-ink-pure">Orders Completed</p>
          <p className="mt-2 tabular-nums text-h2 font-bold text-ink-muted">
            {completedOrders.length}
            <span className="text-body-sm font-normal text-ink-placeholder">
              {' '}
              / {orders.length} orders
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
            {users.length}
            <span className="mx-1.5 text-body-sm font-normal text-ink-placeholder">/</span>
            {activeProducts.length}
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
                  <line x1="36" y1={y} x2="636" y2={y} stroke="#F1EFF0" strokeWidth="1" />
                  <text x="0" y={y + 4} fill="#ADADAD" fontSize="10">
                    {idx === 0 ? '30M' : idx === 1 ? '20M' : '10M'}
                  </text>
                </g>
              ))}
              <g transform="translate(36, 0)">
                <polyline
                  fill="none"
                  stroke="#D1D5DB"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                  points={buildPolyline(LAST_YEAR)}
                />
                <polyline
                  fill="none"
                  stroke="#1A1A1A"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  points={buildPolyline(THIS_YEAR)}
                />
                {MONTHS.map((m, i) => (
                  <text
                    key={m}
                    x={(i / (MONTHS.length - 1)) * 600}
                    y="174"
                    textAnchor="middle"
                    fill="#9CA3AF"
                    fontSize="10"
                  >
                    {m}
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
          <div className="divide-y divide-surface-border-soft">
            {topProducts.map((product) => (
              <div key={product.id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-av-sm bg-product-placeholder-bg text-[8px] font-bold text-ink-plum">
                  AV
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-body-sm font-bold text-ink-pure">
                    {product.fullName || product.name}
                  </p>
                  <p className="text-caption text-ink-muted">
                    {product.category} · Stock {product.stock}
                  </p>
                </div>
                <p className="shrink-0 tabular-nums text-body-sm font-bold text-brand-rose">
                  {formatRupiah(product.price)}
                </p>
              </div>
            ))}
          </div>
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
              <circle
                cx="56"
                cy="56"
                r="28"
                fill="none"
                stroke="#6ED6EB"
                strokeWidth="56"
              />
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
                  Customers (<strong className="text-ink-pure">{users.length}</strong>)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-av-pill bg-admin-chart-cyan" />
                <span className="text-ink-muted">
                  Orders (<strong className="text-ink-pure">{orders.length}</strong>)
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
