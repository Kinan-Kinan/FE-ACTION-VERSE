import { useMemo, useState } from 'react'
import { MoreHorizontal, Search, X } from 'lucide-react'
import { Badge, Button, EmptyState, Input } from '../../components/index.js'
import { formatRupiah } from '../../lib/format.js'
import { useAuthStore } from '../../store/authStore.js'
import { useOrderStore } from '../../store/orderStore.js'

/**
 * Halaman Admin Customers — mengikuti 111805.png
 */
export default function AdminCustomers() {
  const users = useAuthStore((s) => s.users)
  const orders = useOrderStore((s) => s.orders)
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return users
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q),
    )
  }, [users, search])

  const selectedCustomer = users.find((u) => u.id === selectedId) || null
  const customerOrders = selectedCustomer
    ? orders.filter((o) => o.userId === selectedCustomer.id)
    : []

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-h1 font-bold text-ink-pure sm:text-display">Customer</h1>
        <div className="w-full sm:w-72">
          <Input
            variant="search"
            placeholder="Search customer..."
            leftIcon={Search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-av-md border-2 border-admin-card-border bg-surface-white shadow-av-admin-card">
        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="Pelanggan tidak ditemukan"
              description="Coba kata kunci pencarian lain."
              actionLabel="Reset"
              onAction={() => setSearch('')}
              className="border-none shadow-none"
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-body-sm">
              <thead>
                <tr className="border-b border-ink-pure/20 bg-surface-white text-ink-pure">
                  <th className="px-5 py-3.5 font-bold">ID</th>
                  <th className="px-5 py-3.5 font-bold">Customer</th>
                  <th className="px-5 py-3.5 font-bold">Email</th>
                  <th className="px-5 py-3.5 font-bold">Orders</th>
                  <th className="px-5 py-3.5 text-center font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((customer, idx) => {
                  const count = orders.filter((o) => o.userId === customer.id).length
                  return (
                    <tr
                      key={customer.id}
                      className={`border-b border-ink-pure/15 last:border-b-0 ${
                        idx % 2 === 1 ? 'bg-admin-stripe' : 'bg-surface-white'
                      }`}
                    >
                      <td className="px-5 py-3.5 font-mono text-caption font-semibold uppercase text-ink-pure">
                        {customer.id}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-ink-pure">
                        {customer.name}
                      </td>
                      <td className="px-5 py-3.5 text-ink-muted">{customer.email}</td>
                      <td className="px-5 py-3.5 tabular-nums font-semibold text-ink-pure">
                        {count}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => setSelectedId(customer.id)}
                          aria-label={`Detail ${customer.name}`}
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

      {/* Customer Detail Modal */}
      {selectedCustomer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedId(null)}
        >
          <div
            className="relative w-full max-w-md rounded-av-lg border-2 border-admin-card-border bg-surface-white p-6 shadow-av-card-hover"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Tutup detail pelanggan"
              onClick={() => setSelectedId(null)}
              className="absolute right-4 top-4 rounded-av-xs p-1 text-ink-placeholder hover:bg-surface-soft hover:text-admin-active-prd"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="text-h2 font-bold text-ink-pure">{selectedCustomer.name}</h2>
            <p className="text-caption text-ink-muted">{selectedCustomer.email}</p>
            <p className="mt-0.5 text-caption text-ink-muted">
              Phone: {selectedCustomer.phone || '-'}
            </p>
            <div className="mt-2">
              <Badge variant="inStock">{selectedCustomer.role || 'CUSTOMER'}</Badge>
            </div>

            <div className="mt-5 border-t border-surface-border-soft pt-4">
              <h3 className="text-body-sm font-bold text-ink-pure">
                Riwayat Pesanan ({customerOrders.length})
              </h3>
              {customerOrders.length === 0 ? (
                <p className="mt-2 text-caption text-ink-muted">Belum ada pesanan.</p>
              ) : (
                <div className="mt-2 space-y-2">
                  {customerOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="flex items-center justify-between rounded-av-sm bg-surface-soft px-3 py-2 text-caption"
                    >
                      <span className="font-mono font-semibold text-ink-pure">
                        {ord.orderNumber}
                      </span>
                      <span className="tabular-nums font-bold text-brand-rose">
                        {formatRupiah(ord.total)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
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
