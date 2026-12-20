import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Badge, Button, ErrorState } from '../components/index.js'
import { formatRupiah } from '../lib/format.js'
import { useOrderStore } from '../store/orderStore.js'
import { useProductStore } from '../store/productStore.js'
import { useNotificationStore } from '../store/notificationStore.js'
import { useToastStore } from '../store/toastStore.js'

const STATUS_BADGE = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
}

/**
 * Halaman Detail Pesanan — mengikuti Order detail (113854.png, 113901.png, 113909.png)
 * Pesanan berstatus PENDING dapat dibatalkan (status -> CANCELLED & stok dikembalikan).
 */
export default function OrderDetail() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const { orders, fetchOrderById, cancelOrder } = useOrderStore()
  const fetchProducts = useProductStore((s) => s.fetchProducts)
  const addNotification = useNotificationStore((s) => s.addNotification)
  const pushToast = useToastStore((s) => s.push)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [isCancelling, setIsCancelling] = useState(false)

  useEffect(() => {
    fetchOrderById(orderId)
  }, [orderId, fetchOrderById])

  const order = orders.find(
    (o) => String(o.id) === String(orderId) || o.orderNumber === String(orderId),
  )

  if (!order) {
    return (
      <ErrorState
        title="Pesanan tidak ditemukan"
        description="Nomor pesanan yang kamu cari tidak tersedia."
        actionLabel="Order History"
        onRetry={() => navigate('/profile/orders')}
      />
    )
  }

  const dateStr = new Date(order.createdAt).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const handleCancelOrder = async () => {
    setIsCancelling(true)
    const res = await cancelOrder(order.id)
    setIsCancelling(false)
    if (!res.ok) {
      pushToast({ variant: 'error', title: 'Gagal membatalkan', message: res.error })
      setConfirmCancel(false)
      return
    }
    fetchProducts()
    addNotification({
      orderId: order.id,
      title: `Your order #${order.orderNumber} was cancelled.`,
      message: 'Stock has been restored to the catalog.',
    })
    setConfirmCancel(false)
    pushToast({
      variant: 'info',
      title: 'Pesanan dibatalkan',
      message: `Order ${order.orderNumber} dibatalkan dan stok dikembalikan.`,
    })
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-h1 font-bold text-ink-base">Order Detail</h1>
        <p className="mt-1 tabular-nums text-body-sm text-ink-muted">
          {order.orderNumber} · {dateStr}
        </p>
      </div>

      {/* Items */}
      <section className="rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card">
        <h2 className="text-h3 font-bold text-ink-base">Items</h2>
        <div className="mt-4 divide-y divide-surface-border-soft">
          {order.items.map((item) => (
            <div key={item.key} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-av-md bg-product-placeholder-bg text-center">
                <span className="text-[9px] font-bold tracking-wider text-ink-plum/80">
                  ACTIONVERSE
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-body-sm font-bold text-ink-base">{item.name}</p>
                <p className="mt-0.5 tabular-nums text-caption text-ink-muted">
                  {item.variant} Edition × {item.quantity} · {formatRupiah(item.unitPrice)}
                </p>
                <div className="mt-2">
                  <Badge variant={STATUS_BADGE[order.status] || 'pending'} uppercase>
                    {order.status}
                  </Badge>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Address & Payment */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card">
          <h2 className="text-h3 font-bold text-ink-base">Shipping Address</h2>
          <div className="mt-3 space-y-0.5 text-body-sm text-ink-muted">
            <p className="font-semibold text-ink-base">
              {order.address?.recipientName} · {order.address?.label}
            </p>
            <p>{order.address?.fullAddress}</p>
            <p>
              {order.address?.city} {order.address?.postalCode}, Indonesia
            </p>
            <p>{order.address?.phone}</p>
          </div>
        </section>

        <section className="rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card">
          <h2 className="text-h3 font-bold text-ink-base">Payment Method</h2>
          <p className="mt-3 flex items-center gap-2 text-body-sm text-ink-muted">
            <span className="inline-block h-2.5 w-2.5 rounded-av-pill bg-brand-plum ring-2 ring-surface-pill" />
            <span className="font-semibold text-ink-base">{order.paymentMethod?.label}</span>
          </p>
        </section>
      </div>

      {/* Price Summary */}
      <section className="rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card">
        <h2 className="text-h3 font-bold text-ink-base">Price Summary</h2>
        <div className="mt-4 space-y-2.5 text-body-sm">
          <div className="flex justify-between">
            <span className="text-ink-muted">Subtotal</span>
            <span className="tabular-nums text-ink-base">{formatRupiah(order.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-muted">Shipping</span>
            <span className="tabular-nums text-ink-base">{formatRupiah(order.shipping)}</span>
          </div>
          <div className="flex justify-between border-t border-surface-border-soft pt-3 font-bold">
            <span className="text-ink-base">Total</span>
            <span className="tabular-nums text-brand-plum">{formatRupiah(order.total)}</span>
          </div>
        </div>
      </section>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" onClick={() => navigate('/profile/orders')}>
          <ArrowLeft className="h-4 w-4" /> Order History
        </Button>
        {order.status === 'PENDING' && (
          <Button variant="primary" onClick={() => setConfirmCancel(true)}>
            Cancel Order
          </Button>
        )}
      </div>

      {/* Confirm Cancel Dialog */}
      {confirmCancel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmCancel(false)}
        >
          <div
            className="w-full max-w-sm rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card-hover"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-h3 font-bold text-ink-plum">Batalkan pesanan ini?</h2>
            <p className="mt-1.5 text-body-sm text-ink-muted">
              Pesanan {order.orderNumber} akan diubah ke status CANCELLED dan stok figur dikembalikan.
            </p>
            <div className="mt-5 flex gap-3">
              <Button variant="primary" disabled={isCancelling} onClick={handleCancelOrder}>
                {isCancelling ? 'Membatalkan...' : 'Ya, Batalkan'}
              </Button>
              <Button variant="outline" onClick={() => setConfirmCancel(false)}>
                Kembali
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
