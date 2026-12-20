import { useEffect, useState } from 'react'
import { MoreHorizontal, X } from 'lucide-react'
import { Badge, Button, EmptyState } from '../../components/index.js'
import { formatRupiah } from '../../lib/format.js'
import { useOrderStore } from '../../store/orderStore.js'
import { useProductStore } from '../../store/productStore.js'
import { useNotificationStore } from '../../store/notificationStore.js'
import { useToastStore } from '../../store/toastStore.js'

const STATUS_OPTIONS = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']

const STATUS_BADGE = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
}

/**
 * Halaman Admin Orders — mengikuti 111753.png
 * Menampilkan tabel pesanan, modal detail pesanan + alamat pembeli, dan ubah status.
 */
export default function AdminOrders() {
  const { adminOrders, fetchAdminOrders, updateOrderStatus } = useOrderStore()
  const fetchAdminProducts = useProductStore((s) => s.fetchAdminProducts)
  const addNotification = useNotificationStore((s) => s.addNotification)
  const pushToast = useToastStore((s) => s.push)
  const [selectedId, setSelectedId] = useState(null)

  useEffect(() => {
    fetchAdminOrders()
  }, [fetchAdminOrders])

  const orders = adminOrders
  const selectedOrder = orders.find((o) => String(o.id) === String(selectedId)) || null

  const handleStatusChange = async (order, nextStatus) => {
    if (order.status === nextStatus) return
    const res = await updateOrderStatus(order.id, nextStatus)
    if (!res.ok) {
      pushToast({
        variant: 'error',
        title: 'Gagal mengubah status',
        message: res.error,
      })
      return
    }
    if (nextStatus === 'CANCELLED') {
      fetchAdminProducts()
    }
    addNotification({
      orderId: order.id,
      title: `Your order #${order.orderNumber} is now ${nextStatus.toLowerCase()}.`,
      message: `Status updated by ActionVerse Admin.`,
    })
    pushToast({
      variant: 'success',
      title: 'Status diperbarui',
      message: `${order.orderNumber} → ${nextStatus}`,
    })
  }

  return (
    <div className="space-y-6">
      <h1 className="text-h1 font-bold text-ink-pure sm:text-display">Orders</h1>

      <div className="overflow-hidden rounded-av-md border-2 border-admin-card-border bg-surface-white shadow-av-admin-card">
        {orders.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="Belum ada pesanan"
              description="Pesanan pelanggan akan tampil di tabel ini."
              className="border-none shadow-none"
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] border-collapse text-left text-body-sm">
              <thead>
                <tr className="border-b border-ink-pure/20 bg-surface-white text-ink-pure">
                  <th className="px-5 py-3.5 font-bold">Orders ID</th>
                  <th className="px-5 py-3.5 font-bold">Customer</th>
                  <th className="px-5 py-3.5 font-bold">Date</th>
                  <th className="px-5 py-3.5 font-bold">Items</th>
                  <th className="px-5 py-3.5 font-bold">Total</th>
                  <th className="px-5 py-3.5 font-bold">Status</th>
                  <th className="px-5 py-3.5 text-center font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order, idx) => {
                  const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0)
                  return (
                    <tr
                      key={order.id}
                      className={`border-b border-ink-pure/15 last:border-b-0 ${
                        idx % 2 === 1 ? 'bg-admin-stripe' : 'bg-surface-white'
                      }`}
                    >
                      <td className="px-5 py-3.5 font-mono text-caption font-semibold text-ink-pure">
                        {order.orderNumber}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-ink-pure">
                        {order.customerName}
                      </td>
                      <td className="px-5 py-3.5 tabular-nums text-ink-muted">
                        {new Date(order.createdAt).toISOString().slice(0, 10)}
                      </td>
                      <td className="px-5 py-3.5 tabular-nums font-semibold text-ink-pure">
                        {itemCount}
                      </td>
                      <td className="px-5 py-3.5 tabular-nums font-semibold text-brand-rose">
                        {formatRupiah(order.total)}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant={STATUS_BADGE[order.status] || 'pending'} uppercase>
                          {order.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => setSelectedId(order.id)}
                          aria-label={`Detail ${order.orderNumber}`}
                          className="inline-flex items-center justify-center rounded-av-xs p-2 text-ink-pure transition hover:bg-admin-pill hover:text-admin-active-prd"
                        >
                          <MoreHorizontal className="h-5 w-5" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedId(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-av-lg border-2 border-admin-card-border bg-surface-white p-6 shadow-av-card-hover"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Tutup detail pesanan"
              onClick={() => setSelectedId(null)}
              className="absolute right-4 top-4 rounded-av-xs p-1 text-ink-placeholder hover:bg-surface-soft hover:text-admin-active-prd"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="text-h2 font-bold text-ink-pure">Order Detail</h2>
            <p className="mt-0.5 font-mono text-caption text-ink-muted">
              {selectedOrder.orderNumber} · {selectedOrder.customerName}
            </p>

            {/* Change Status */}
            <div className="mt-4 rounded-av-md bg-surface-soft p-4">
              <label className="mb-1.5 block text-caption font-bold text-ink-plum">
                Ubah Status Pesanan
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={selectedOrder.status}
                  onChange={(e) => handleStatusChange(selectedOrder, e.target.value)}
                  className="flex-1 rounded-av-sm border border-admin-card-border bg-surface-white px-3.5 py-2 text-body-sm font-semibold text-ink-pure focus:border-admin-active-prd focus:outline-none"
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <Badge variant={STATUS_BADGE[selectedOrder.status] || 'pending'} uppercase>
                  {selectedOrder.status}
                </Badge>
              </div>
            </div>

            {/* Items */}
            <div className="mt-4">
              <h3 className="text-body-sm font-bold text-ink-pure">Items</h3>
              <div className="mt-2 divide-y divide-surface-border-soft rounded-av-md border border-surface-border-soft p-3">
                {selectedOrder.items.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0 text-caption"
                  >
                    <div>
                      <p className="font-semibold text-ink-pure">{item.name}</p>
                      <p className="text-ink-muted">
                        {item.variant} Edition × {item.quantity}
                      </p>
                    </div>
                    <p className="shrink-0 tabular-nums font-bold text-brand-rose">
                      {formatRupiah(item.unitPrice * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping Address */}
            <div className="mt-4">
              <h3 className="text-body-sm font-bold text-ink-pure">Alamat Pembeli</h3>
              <div className="mt-1.5 rounded-av-md border border-surface-border-soft p-3 text-caption text-ink-muted">
                <p className="font-semibold text-ink-pure">
                  {selectedOrder.address?.recipientName} · {selectedOrder.address?.label}
                </p>
                <p>{selectedOrder.address?.fullAddress}</p>
                <p>
                  {selectedOrder.address?.city} {selectedOrder.address?.postalCode}
                </p>
                <p>{selectedOrder.address?.phone}</p>
              </div>
            </div>

            {/* Total */}
            <div className="mt-4 flex items-center justify-between border-t border-surface-border-soft pt-3 text-body-sm font-bold">
              <span>Total ({selectedOrder.paymentMethod?.label})</span>
              <span className="tabular-nums text-admin-active-prd">
                {formatRupiah(selectedOrder.total)}
              </span>
            </div>

            <div className="mt-5 flex justify-end">
              <Button variant="outline" size="sm" onClick={() => setSelectedId(null)}>
                Tutup
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
