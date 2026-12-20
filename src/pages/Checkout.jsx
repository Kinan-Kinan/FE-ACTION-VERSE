import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, ShoppingBag, X } from 'lucide-react'
import { Button, EmptyState, Input } from '../components/index.js'
import { formatRupiah } from '../lib/format.js'
import { getApiErrorMessage } from '../lib/api.js'
import { useAuthStore } from '../store/authStore.js'
import { useAddressStore } from '../store/addressStore.js'
import { useCartStore } from '../store/cartStore.js'
import { useProductStore } from '../store/productStore.js'
import { PAYMENT_METHODS, SHIPPING_FEE, useOrderStore } from '../store/orderStore.js'
import { useNotificationStore } from '../store/notificationStore.js'
import { useToastStore } from '../store/toastStore.js'

/**
 * Halaman Checkout — terhubung penuh ke `/api/v1/orders/checkout`.
 * Metode aktif: Bayar di Tempat (COD); QRIS, Transfer Bank, & E-Wallet nonaktif (selaras dengan Mobile).
 */
export default function Checkout() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const { addresses, fetchAddresses, addAddress, getDefault } = useAddressStore()
  const { items, fetchCart, clearCart } = useCartStore()
  const fetchProducts = useProductStore((s) => s.fetchProducts)
  const createOrder = useOrderStore((s) => s.createOrder)
  const addNotification = useNotificationStore((s) => s.addNotification)
  const pushToast = useToastStore((s) => s.push)

  const [selectedAddressId, setSelectedAddressId] = useState(getDefault()?.id || addresses[0]?.id)
  const [selectedPaymentId, setSelectedPaymentId] = useState('COD')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    fetchCart()
    fetchAddresses().then((list) => {
      if (list.length > 0) {
        const def = list.find((a) => a.isDefault) || list[0]
        setSelectedAddressId((prev) => prev || def.id)
      }
    })
  }, [fetchCart, fetchAddresses])

  const [addrModalOpen, setAddrModalOpen] = useState(false)
  const [addAddrFormOpen, setAddAddrFormOpen] = useState(false)
  const [payModalOpen, setPayModalOpen] = useState(false)

  const [newAddr, setNewAddr] = useState({
    label: '',
    recipientName: user?.name || '',
    phone: '+62 ',
    fullAddress: '',
    city: '',
    postalCode: '',
    isDefault: false,
  })
  const [addrError, setAddrError] = useState('')

  const hydratedItems = items

  if (hydratedItems.length === 0) {
    return (
      <div className="mx-auto max-w-container-max px-4 py-10 sm:px-6">
        <EmptyState
          icon={ShoppingBag}
          title="Keranjang kosong"
          description="Tambahkan produk ke keranjang terlebih dahulu sebelum melakukan checkout."
          actionLabel="Explore Catalog"
          onAction={() => navigate('/catalog')}
        />
      </div>
    )
  }

  const selectedAddress =
    addresses.find((a) => a.id === selectedAddressId) || addresses[0]
  const selectedPayment =
    PAYMENT_METHODS.find((m) => m.id === selectedPaymentId) || PAYMENT_METHODS[0]

  const subtotal = hydratedItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  const shipping = SHIPPING_FEE
  const total = subtotal + shipping

  const handleSaveNewAddress = async (e) => {
    e.preventDefault()
    if (
      !newAddr.label.trim() ||
      !newAddr.recipientName.trim() ||
      !newAddr.phone.trim() ||
      !newAddr.fullAddress.trim() ||
      !newAddr.city.trim() ||
      !newAddr.postalCode.trim()
    ) {
      setAddrError('Semua kolom alamat wajib diisi.')
      return
    }
    try {
      const created = await addAddress(newAddr)
      setSelectedAddressId(created.id)
      setAddrError('')
      setAddAddrFormOpen(false)
      setAddrModalOpen(false)
      setNewAddr({
        label: '',
        recipientName: user?.name || '',
        phone: '+62 ',
        fullAddress: '',
        city: '',
        postalCode: '',
        isDefault: false,
      })
      pushToast({ variant: 'success', title: 'Alamat disimpan', message: created.label })
    } catch (err) {
      setAddrError(getApiErrorMessage(err, 'Gagal menyimpan alamat.'))
    }
  }

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      pushToast({ variant: 'warning', title: 'Pilih alamat pengiriman terlebih dahulu.' })
      return
    }
    const insufficient = hydratedItems.find((item) => item.quantity > item.stock || item.stock <= 0)
    if (insufficient) {
      pushToast({
        variant: 'error',
        title: 'Stok tidak mencukupi',
        message: `${insufficient.name} hanya tersisa ${insufficient.stock}.`,
      })
      return
    }

    setIsSubmitting(true)
    try {
      const order = await createOrder({
        addressId: selectedAddress.id,
        paymentMethod: selectedPayment,
      })

      clearCart()
      fetchProducts()

      addNotification({
        orderId: order.id,
        title: `Your order #${order.orderNumber} is pending confirmation.`,
        message: `${hydratedItems[0]?.name} · ${selectedPayment.label}.`,
      })

      pushToast({
        variant: 'success',
        title: 'Pesanan berhasil dibuat!',
        message: `Order ${order.orderNumber}`,
      })
      navigate(`/payment-success/${order.id}`, { replace: true })
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Checkout gagal',
        message: getApiErrorMessage(err, 'Gagal membuat pesanan.'),
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-container-max px-4 py-6 sm:px-6 sm:py-section-y">
      <h1 className="text-h1 font-bold text-ink-base">Checkout</h1>
      <p className="mt-1 text-caption font-semibold text-brand-rose">
        Shipping <span className="mx-1">→</span> Payment <span className="mx-1">→</span> Confirm
      </p>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left column */}
        <div className="space-y-4 lg:col-span-8">
          {/* Shipping Address */}
          <section className="rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-h3 font-bold text-ink-base">Shipping Address</h2>
                {selectedAddress ? (
                  <div className="mt-3 space-y-0.5 text-body-sm text-ink-muted">
                    <p className="font-semibold text-ink-base">
                      {selectedAddress.recipientName} · {selectedAddress.label}
                    </p>
                    <p>{selectedAddress.fullAddress}</p>
                    <p>
                      {selectedAddress.city} {selectedAddress.postalCode}, Indonesia
                    </p>
                    <p>{selectedAddress.phone}</p>
                  </div>
                ) : (
                  <p className="mt-2 text-body-sm text-ink-muted">Belum ada alamat dipilih.</p>
                )}
              </div>
              <Button variant="outline" size="sm" onClick={() => setAddrModalOpen(true)}>
                Change
              </Button>
            </div>
          </section>

          {/* Payment Method */}
          <section className="rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-h3 font-bold text-ink-base">Payment Method</h2>
                <p className="mt-3 flex items-center gap-2 text-body-sm text-ink-muted">
                  <span className="inline-block h-2.5 w-2.5 rounded-av-pill bg-brand-plum ring-2 ring-surface-pill" />
                  <span className="font-semibold text-ink-base">{selectedPayment.label}</span>
                  <span>· Bayar saat pesanan diterima</span>
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={() => setPayModalOpen(true)}>
                Change
              </Button>
            </div>
          </section>

          {/* Items Preview */}
          <section className="space-y-3 rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card">
            <h2 className="text-h3 font-bold text-ink-base">Order Items</h2>
            <div className="divide-y divide-surface-border-soft">
              {hydratedItems.map((item) => (
                <div key={item.key} className="flex items-center gap-4 py-3 first:pt-1 last:pb-0">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-av-md bg-product-placeholder-bg text-center">
                    <span className="text-[8px] font-bold tracking-wider text-ink-plum/80">
                      ACTIONVERSE
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-body-sm font-semibold text-ink-base">{item.name}</p>
                    <p className="text-caption text-ink-muted">
                      {item.variant} Edition · × {item.quantity}
                    </p>
                    <p className="mt-0.5 tabular-nums text-body-sm font-bold text-brand-rose">
                      {formatRupiah(item.unitPrice * item.quantity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right column: Order Summary */}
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
              disabled={isSubmitting}
              onClick={handlePlaceOrder}
              className="mt-5 tabular-nums"
            >
              {isSubmitting ? 'Memproses pesanan...' : `Place Order · ${formatRupiah(total)}`}
            </Button>

            <p className="mt-3 text-center text-micro font-normal text-ink-muted">
              Secure payment · Encrypted checkout
            </p>
          </div>
        </aside>
      </div>

      {/* Modal: Choose Shipping Address (113810.png) */}
      {addrModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="choose-addr-title"
          onClick={() => {
            setAddrModalOpen(false)
            setAddAddrFormOpen(false)
          }}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card-hover"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Tutup modal"
              onClick={() => {
                setAddrModalOpen(false)
                setAddAddrFormOpen(false)
              }}
              className="absolute right-4 top-4 rounded-av-xs p-1 text-ink-placeholder hover:bg-surface-soft hover:text-brand-rose"
            >
              <X className="h-4 w-4" />
            </button>

            {!addAddrFormOpen ? (
              <>
                <h2 id="choose-addr-title" className="text-h2 font-bold text-ink-plum">
                  Shipping Address
                </h2>
                <p className="mt-1 text-body-sm text-ink-muted">
                  Choose an address for this order.
                </p>

                <div className="mt-4 space-y-3">
                  {addresses.map((addr) => {
                    const active = addr.id === selectedAddress?.id
                    return (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => {
                          setSelectedAddressId(addr.id)
                          setAddrModalOpen(false)
                        }}
                        className={[
                          'w-full rounded-av-md border p-4 text-left transition',
                          active
                            ? 'border-brand-focus-ring bg-surface-soft shadow-av-card'
                            : 'border-surface-border-soft bg-surface-white hover:border-surface-border',
                        ].join(' ')}
                      >
                        <p className="text-body-sm font-bold text-ink-plum">
                          {addr.label} {addr.isDefault && '· Default'}
                        </p>
                        <p className="mt-1 text-caption text-ink-muted">
                          {addr.recipientName} · {addr.phone}
                        </p>
                        <p className="mt-0.5 text-caption text-ink-muted">
                          {addr.fullAddress}, {addr.city} {addr.postalCode}
                        </p>
                      </button>
                    )
                  })}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <Button variant="outline" size="sm" onClick={() => setAddAddrFormOpen(true)}>
                    <Plus className="h-4 w-4" /> Tambahkan Alamat
                  </Button>
                  <button
                    type="button"
                    onClick={() => setAddrModalOpen(false)}
                    className="text-body-sm font-semibold text-brand-rose hover:underline"
                  >
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <form onSubmit={handleSaveNewAddress} className="space-y-3.5">
                <h2 className="text-h2 font-bold text-ink-plum">Tambahkan Alamat</h2>
                <p className="text-body-sm text-ink-muted">
                  Save a shipping address for your next order.
                </p>
                <Input
                  label="Label"
                  placeholder="e.g. Home"
                  value={newAddr.label}
                  onChange={(e) => setNewAddr((s) => ({ ...s, label: e.target.value }))}
                />
                <Input
                  label="Recipient Name"
                  placeholder="Full name"
                  value={newAddr.recipientName}
                  onChange={(e) => setNewAddr((s) => ({ ...s, recipientName: e.target.value }))}
                />
                <Input
                  label="Phone"
                  placeholder="+62"
                  value={newAddr.phone}
                  onChange={(e) => setNewAddr((s) => ({ ...s, phone: e.target.value }))}
                />
                <Input
                  label="Full Address"
                  placeholder="Street, house number, district"
                  value={newAddr.fullAddress}
                  onChange={(e) => setNewAddr((s) => ({ ...s, fullAddress: e.target.value }))}
                />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Input
                    label="City"
                    placeholder="City"
                    value={newAddr.city}
                    onChange={(e) => setNewAddr((s) => ({ ...s, city: e.target.value }))}
                  />
                  <Input
                    label="Postal Code"
                    placeholder="Postal code"
                    value={newAddr.postalCode}
                    onChange={(e) => setNewAddr((s) => ({ ...s, postalCode: e.target.value }))}
                  />
                </div>
                <label className="flex cursor-pointer items-center gap-2 text-body-sm text-ink-plum">
                  <input
                    type="checkbox"
                    checked={newAddr.isDefault}
                    onChange={(e) => setNewAddr((s) => ({ ...s, isDefault: e.target.checked }))}
                    className="h-4 w-4 accent-brand-toggle-on"
                  />
                  Set as default
                </label>
                {addrError && (
                  <p className="text-caption font-medium text-status-cancelled-text">{addrError}</p>
                )}
                <div className="flex flex-wrap gap-3 pt-1">
                  <Button type="submit" variant="primary">
                    Save Address
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setAddrError('')
                      setAddAddrFormOpen(false)
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Modal: Payment Method Options (113817.png) */}
      {payModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pay-modal-title"
          onClick={() => setPayModalOpen(false)}
        >
          <div
            className="relative w-full max-w-md rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card-hover"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Tutup modal"
              onClick={() => setPayModalOpen(false)}
              className="absolute right-4 top-4 rounded-av-xs p-1 text-ink-placeholder hover:bg-surface-soft hover:text-brand-rose"
            >
              <X className="h-4 w-4" />
            </button>
            <h2 id="pay-modal-title" className="text-h2 font-bold text-ink-plum">
              Pilih Metode Pembayaran
            </h2>
            <p className="mt-1 text-body-sm text-ink-muted">
              Saat ini tersedia Bayar di Tempat (COD). Metode pembayaran digital lainnya segera hadir.
            </p>
            <div className="mt-4 flex flex-col items-start gap-2.5">
              {PAYMENT_METHODS.map((method) => {
                const isEnabled = method.enabled !== false
                const active = method.id === selectedPaymentId
                return (
                  <button
                    key={method.id}
                    type="button"
                    disabled={!isEnabled}
                    onClick={() => {
                      if (!isEnabled) return
                      setSelectedPaymentId(method.id)
                      setPayModalOpen(false)
                    }}
                    className={[
                      'flex w-full items-center justify-between rounded-av-sm px-3 py-2.5 text-left text-body-sm font-semibold transition',
                      !isEnabled
                        ? 'cursor-not-allowed bg-surface-soft/50 text-ink-placeholder opacity-70'
                        : active
                          ? 'bg-surface-pill text-brand-plum'
                          : 'text-brand-rose hover:bg-surface-soft',
                    ].join(' ')}
                  >
                    <span>
                      {method.label}
                      {!isEnabled && (
                        <span className="block text-micro font-normal text-ink-placeholder">
                          Tidak tersedia saat ini
                        </span>
                      )}
                    </span>
                    {!isEnabled && (
                      <span className="rounded-av-pill bg-surface-border-soft px-2 py-0.5 text-micro font-medium text-ink-muted">
                        Nonaktif
                      </span>
                    )}
                  </button>
                )
              })}
              <button
                type="button"
                onClick={() => setPayModalOpen(false)}
                className="mt-1 px-3 text-body-sm font-semibold text-ink-muted hover:text-brand-rose"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
