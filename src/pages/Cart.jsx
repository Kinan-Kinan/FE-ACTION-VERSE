import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ShoppingBag, X } from 'lucide-react'
import { Button, EmptyState, QuantityStepper } from '../components/index.js'
import { formatRupiah } from '../lib/format.js'
import { useCartStore } from '../store/cartStore.js'
import { useProductStore } from '../store/productStore.js'
import { SHIPPING_FEE } from '../store/orderStore.js'
import { useToastStore } from '../store/toastStore.js'

/**
 * Halaman Shopping Cart — mengikuti 08 Shopping cart (112756.png & 114310.png)
 * Rute dilindungi login. Validasi batas stok live dari productStore.
 */
export default function Cart() {
  const navigate = useNavigate()
  const { items, updateQuantity, removeItem } = useCartStore()
  const products = useProductStore((s) => s.products)
  const pushToast = useToastStore((s) => s.push)

  const hydratedItems = items.map((item) => {
    const liveProduct = products.find((p) => p.id === item.productId)
    const liveStock = liveProduct ? liveProduct.stock : item.stock
    return {
      ...item,
      stock: liveStock,
      quantity: liveStock > 0 ? Math.min(item.quantity, liveStock) : item.quantity,
    }
  })

  const totalCount = hydratedItems.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = hydratedItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  const shipping = hydratedItems.length > 0 ? SHIPPING_FEE : 0
  const total = subtotal + shipping
  const hasOutOfStock = hydratedItems.some((item) => item.stock <= 0)

  const handleRemove = (item) => {
    removeItem(item.key)
    pushToast({
      variant: 'info',
      title: 'Item dihapus',
      message: `${item.name} (${item.variant})`,
    })
  }

  return (
    <div className="mx-auto max-w-container-max px-4 py-6 sm:px-6 sm:py-section-y">
      <h1 className="text-h1 font-bold text-ink-base">Shopping Cart</h1>
      <p className="mt-1 text-body-sm text-ink-muted">
        <span className="tabular-nums font-semibold text-ink-base">{totalCount}</span>{' '}
        {totalCount === 1 ? 'item' : 'items'} in your collection-to-be.
      </p>

      {hydratedItems.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            description="Tambahkan action figure favoritmu dari katalog sebelum melanjutkan checkout."
            actionLabel="Continue Shopping"
            onAction={() => navigate('/catalog')}
          />
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Cart Items */}
          <div className="space-y-4 lg:col-span-8">
            {hydratedItems.map((item) => {
              const outOfStock = item.stock <= 0
              return (
                <div
                  key={item.key}
                  className="flex flex-col gap-4 rounded-av-lg border border-surface-border-soft bg-surface-white p-4 shadow-av-card sm:flex-row sm:items-center sm:p-5"
                >
                  <Link
                    to={`/products/${item.productId}`}
                    className="flex h-24 w-24 shrink-0 items-center justify-center rounded-av-md bg-product-placeholder-bg text-center"
                  >
                    <span className="text-[10px] font-bold tracking-wider text-ink-plum/80">
                      ACTIONVERSE
                    </span>
                  </Link>

                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/products/${item.productId}`}
                      className="text-body font-semibold text-ink-base hover:text-brand-plum"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-caption text-ink-muted">
                      {item.variant} Edition
                    </p>
                    <p className="mt-1.5 tabular-nums text-body-sm font-bold text-brand-rose">
                      {formatRupiah(item.unitPrice)}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-4">
                      {outOfStock ? (
                        <span className="text-caption font-semibold text-status-cancelled-text">
                          Stok habis — hapus item untuk melanjutkan checkout
                        </span>
                      ) : (
                        <QuantityStepper
                          value={item.quantity}
                          min={1}
                          max={item.stock}
                          onChange={(nextQty) => updateQuantity(item.key, nextQty)}
                        />
                      )}

                      <button
                        type="button"
                        onClick={() => handleRemove(item)}
                        aria-label={`Hapus ${item.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-av-xs text-brand-rose transition hover:bg-surface-soft hover:text-brand-plum focus-visible:outline-none focus-visible:shadow-av-focus"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}

            <div className="pt-1">
              <Button variant="outline" onClick={() => navigate('/catalog')}>
                <ArrowLeft className="h-4 w-4" /> Continue Shopping
              </Button>
            </div>
          </div>

          {/* Order Summary */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card">
              <h2 className="text-h3 font-bold text-ink-base">Order Summary</h2>

              <div className="mt-4 space-y-3 text-body-sm">
                <div className="flex items-center justify-between">
                  <span className="text-ink-muted">Subtotal</span>
                  <span className="tabular-nums font-semibold text-ink-base">
                    {formatRupiah(subtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-ink-muted">Shipping</span>
                  <span className="tabular-nums font-semibold text-ink-base">
                    {formatRupiah(shipping)}
                  </span>
                </div>
              </div>

              <div className="my-4 border-t border-surface-border-soft" />

              <div className="flex items-center justify-between">
                <span className="text-body-sm font-medium text-ink-muted">Total</span>
                <span className="tabular-nums text-h2 font-bold text-brand-rose">
                  {formatRupiah(total)}
                </span>
              </div>

              <p className="mt-2 text-micro font-normal text-ink-muted">
                Includes all applicable taxes.
              </p>

              <Button
                variant="primary"
                size="lg"
                fullWidth
                disabled={hasOutOfStock}
                onClick={() => navigate('/checkout')}
                className="mt-5"
              >
                Checkout
              </Button>

              <p className="mt-3 text-center text-micro font-normal text-ink-muted">
                Secure payment · Encrypted checkout
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
