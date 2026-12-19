import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Package } from 'lucide-react'
import { Badge, Button, EmptyState, ErrorState, Skeleton } from '../components/index.js'
import { formatRupiah } from '../lib/format.js'
import { useAuthStore } from '../store/authStore.js'
import { useOrderStore } from '../store/orderStore.js'

const STATUS_TABS = [
  { key: 'ALL', label: 'All Orders' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'PROCESSING', label: 'Processing' },
  { key: 'SHIPPED', label: 'Shipped' },
  { key: 'DELIVERED', label: 'Delivered' },
  { key: 'CANCELLED', label: 'Cancelled' },
]

const STATUS_BADGE = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
}

/**
 * Halaman Order History — mengikuti 17 Order history (112951.png, 114146.png, 114203.png, 114501.png)
 */
export default function OrderHistory() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const user = useAuthStore((s) => s.user)
  const orders = useOrderStore((s) => s.orders)

  const initialTab = searchParams.get('status')?.toUpperCase() || 'ALL'
  const [activeTab, setActiveTab] = useState(
    STATUS_TABS.some((t) => t.key === initialTab) ? initialTab : 'ALL',
  )
  const [isLoading, setIsLoading] = useState(false)
  const [hasError, setHasError] = useState(searchParams.get('error') === '1')

  useEffect(() => {
    setHasError(searchParams.get('error') === '1')
    setIsLoading(true)
    const timer = setTimeout(() => setIsLoading(false), 180)
    return () => clearTimeout(timer)
  }, [activeTab, searchParams])

  const filteredOrders = useMemo(() => {
    const mine = orders.filter(
      (o) => !user || o.userId === user.id || o.userId === 'cust-001' || o.userId === 'guest',
    )
    if (activeTab === 'ALL') return mine
    return mine.filter((o) => o.status === activeTab)
  }, [orders, user, activeTab])

  const handleTabChange = (key) => {
    setActiveTab(key)
    const next = new URLSearchParams()
    if (key !== 'ALL') next.set('status', key.toLowerCase())
    setSearchParams(next, { replace: true })
  }

  return (
    <div className="space-y-5">
      <h1 className="text-h1 font-bold text-ink-base">Order History</h1>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => {
          const active = activeTab === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => handleTabChange(tab.key)}
              aria-pressed={active}
              className={[
                'rounded-av-sm px-4 py-2 text-caption font-semibold transition',
                'focus-visible:outline-none focus-visible:shadow-av-focus',
                active
                  ? 'bg-brand-gradient text-white shadow-av-button'
                  : 'bg-surface-pill text-brand-rose hover:bg-surface-blush',
              ].join(' ')}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Content */}
      {hasError ? (
        <ErrorState
          onRetry={() => {
            setHasError(false)
            setSearchParams({}, { replace: true })
          }}
        />
      ) : isLoading ? (
        <div role="status" className="space-y-3">
          <p className="text-caption font-medium text-ink-muted">Loading order history...</p>
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="flex items-center gap-4 rounded-av-lg border border-surface-border-soft bg-surface-white p-5 shadow-av-card"
            >
              <Skeleton rounded="rounded-av-md" className="h-20 w-20 shrink-0" />
              <div className="flex-1 space-y-2.5">
                <Skeleton rounded="rounded-av-pill" className="h-4 w-2/5" />
                <Skeleton rounded="rounded-av-pill" className="h-3 w-1/4" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <EmptyState
          icon={Package}
          title={
            activeTab === 'ALL'
              ? 'No orders yet'
              : `No ${activeTab.toLowerCase()} orders`
          }
          description="Orders with this status will appear here."
          actionLabel={activeTab === 'ALL' ? 'Explore Catalog' : 'All Orders'}
          onAction={() =>
            activeTab === 'ALL' ? navigate('/catalog') : handleTabChange('ALL')
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0)
            const dateStr = new Date(order.createdAt).toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })
            return (
              <article
                key={order.id}
                className="flex flex-col gap-4 rounded-av-lg border border-surface-border-soft bg-surface-white p-5 shadow-av-card sm:flex-row sm:items-center"
              >
                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-av-md bg-product-placeholder-bg text-center">
                  <span className="text-[9px] font-bold tracking-wider text-ink-plum/80">
                    ACTIONVERSE
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-body font-bold text-ink-base">
                    {order.items[0]?.name}
                    {order.items.length > 1 && ` + ${order.items.length - 1} lainnya`}
                  </h2>
                  <p className="mt-1 tabular-nums text-caption text-ink-muted">
                    {order.orderNumber} · {dateStr} · {itemCount} {itemCount === 1 ? 'item' : 'items'}
                  </p>
                  <p className="mt-1.5 tabular-nums text-body-sm font-bold text-brand-rose">
                    Total: {formatRupiah(order.total)}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <Badge variant={STATUS_BADGE[order.status] || 'pending'} uppercase>
                      {order.status}
                    </Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/profile/orders/${order.id}`)}
                    >
                      View Details
                    </Button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
