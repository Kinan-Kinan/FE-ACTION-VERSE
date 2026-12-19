import { useNavigate } from 'react-router-dom'
import { ShoppingBag, Trash2 } from 'lucide-react'
import { Button, EmptyState } from '../components/index.js'
import { formatRupiah } from '../lib/format.js'
import { useCartStore } from '../store/cartStore.js'
import { useToastStore } from '../store/toastStore.js'

/**
 * Preview sementara untuk route yang belum dibangun penuh (mis. /cart, /privacy, /terms, /profile/support)
 * agar tidak ada dead link / 404 saat menguji alur Home -> Catalog -> Detail -> Add to Cart.
 */
export function CartQuickView() {
  const navigate = useNavigate()
  const { items, removeItem, clearCart } = useCartStore()
  const pushToast = useToastStore((s) => s.push)
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)

  return (
    <div className="mx-auto max-w-container-max px-4 py-8 sm:px-6 sm:py-section-y">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-h1 text-ink-base">Shopping Cart</h1>
          <p className="mt-1 text-body-sm text-ink-muted">
            Ringkasan sementara untuk menguji aksi Add to Cart (halaman Cart penuh &amp; Checkout akan dibuat pada tahap berikutnya).
          </p>
        </div>
        {items.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              clearCart()
              pushToast({ variant: 'info', title: 'Keranjang dikosongkan' })
            }}
          >
            Kosongkan
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Keranjang masih kosong"
          description="Pilih action figure favoritmu dari katalog untuk menambahkannya ke keranjang."
          actionLabel="Jelajahi Katalog"
          onAction={() => navigate('/catalog')}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            {items.map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between gap-4 rounded-av-lg border border-surface-border-soft bg-surface-white p-4 shadow-av-card"
              >
                <div className="min-w-0">
                  <p className="truncate text-body-sm font-semibold text-ink-base">{item.name}</p>
                  <p className="mt-0.5 text-caption text-ink-muted">
                    {item.variant} Edition · Qty {item.quantity}
                  </p>
                  <p className="mt-1 tabular-nums text-body-sm font-bold text-brand-rose">
                    {formatRupiah(item.unitPrice * item.quantity)}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Hapus item"
                  onClick={() => removeItem(item.key)}
                  className="rounded-av-xs p-2 text-ink-placeholder transition hover:bg-surface-soft hover:text-brand-rose"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          <div className="h-fit rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card">
            <h2 className="text-h3 text-ink-base">Order Summary</h2>
            <div className="mt-4 flex justify-between text-body-sm">
              <span className="text-ink-muted">Subtotal</span>
              <span className="tabular-nums font-bold text-brand-rose">{formatRupiah(subtotal)}</span>
            </div>
            <Button variant="primary" fullWidth className="mt-5" onClick={() => navigate('/catalog')}>
              Lanjut Belanja
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

export function InfoStubPage({ title, description }) {
  const navigate = useNavigate()
  return (
    <div className="mx-auto max-w-container-max px-4 py-12 sm:px-6">
      <EmptyState
        title={title}
        description={description}
        actionLabel="Kembali ke Beranda"
        onAction={() => navigate('/')}
      />
    </div>
  )
}
