import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CheckCircle2, CreditCard } from 'lucide-react'
import { Button, ErrorState } from '../components/index.js'
import { formatRupiah } from '../lib/format.js'
import { useOrderStore } from '../store/orderStore.js'

/**
 * Halaman Payment Successful — mengikuti 10 Payment success (112808.png)
 */
export default function PaymentSuccess() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const fetchOrderById = useOrderStore((s) => s.fetchOrderById)
  const order = useOrderStore(
    (s) =>
      s.orders.find((o) => String(o.id) === String(orderId) || o.orderNumber === String(orderId)) ||
      s.orders[0] ||
      null,
  )

  useEffect(() => {
    if (orderId) fetchOrderById(orderId)
  }, [orderId, fetchOrderById])

  if (!order) {
    return (
      <div className="mx-auto max-w-container-max px-4 py-12 sm:px-6">
        <ErrorState
          title="Pesanan tidak ditemukan"
          description="Nomor pesanan yang kamu cari tidak tersedia."
          actionLabel="Continue Shopping"
          onRetry={() => navigate('/catalog')}
        />
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-container-max justify-center px-4 py-10 sm:px-6 sm:py-14">
      <div className="w-full max-w-xl rounded-av-lg border border-surface-border-soft bg-surface-white p-6 text-center shadow-av-card sm:p-10">
        {/* Card Success Graphic */}
        <div className="mx-auto flex h-24 w-32 flex-col items-center justify-center rounded-av-md border border-surface-border-soft bg-surface-soft">
          <div className="relative flex items-center justify-center">
            <CreditCard className="h-12 w-12 text-brand-rose" />
            <CheckCircle2 className="absolute -bottom-1 -right-2 h-6 w-6 rounded-av-pill bg-surface-white text-status-delivered-text" />
          </div>
        </div>

        <h1 className="mt-5 text-h1 font-bold text-ink-plum">Payment Successful!</h1>
        <p className="mt-1.5 text-body-sm text-ink-muted">
          Thank you, {order.customerName}! Your collection is on its way.
        </p>
        <p className="mt-3 tabular-nums text-caption font-bold text-brand-rose">
          Order {order.orderNumber}
        </p>

        {/* Order Summary */}
        <div className="mt-6 border-t border-surface-border-soft pt-5 text-left">
          <h2 className="text-body font-bold text-ink-base">Order Summary</h2>
          <div className="mt-3 space-y-2.5 text-body-sm">
            {order.items.map((item) => (
              <div key={item.key} className="flex items-center justify-between gap-4">
                <span className="truncate text-ink-muted">
                  {item.name} · {item.variant} Edition × {item.quantity}
                </span>
                <span className="shrink-0 tabular-nums font-semibold text-ink-base">
                  {formatRupiah(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
            <div className="flex items-center justify-between">
              <span className="text-ink-muted">Shipping</span>
              <span className="tabular-nums font-semibold text-ink-base">
                {formatRupiah(order.shipping)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-surface-border-soft pt-3">
              <span className="text-ink-muted">Total Paid</span>
              <span className="tabular-nums text-h2 font-bold text-brand-rose">
                {formatRupiah(order.total)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Button variant="primary" size="lg" onClick={() => navigate(`/profile/orders/${order.id}`)}>
            View Order Detail
          </Button>
          <Button variant="outline" size="lg" onClick={() => navigate('/catalog')}>
            Continue Shopping
          </Button>
        </div>

        <Link
          to="/profile/orders"
          className="mt-4 inline-block text-caption font-semibold text-ink-muted hover:text-brand-rose hover:underline"
        >
          Order History
        </Link>
      </div>
    </div>
  )
}
