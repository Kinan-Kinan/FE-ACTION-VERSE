import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const SHIPPING_FEE = 25000

export const PAYMENT_METHODS = [
  { id: 'qris', label: 'QRIS', group: 'QRIS' },
  { id: 'va-bca', label: 'Bank Transfer · BCA', group: 'Transfer Bank' },
  { id: 'va-mandiri', label: 'Bank Transfer · Mandiri', group: 'Transfer Bank' },
  { id: 'va-bni', label: 'Bank Transfer · BNI', group: 'Transfer Bank' },
  { id: 'gopay', label: 'GoPay', group: 'E-Wallet' },
  { id: 'dana', label: 'DANA', group: 'E-Wallet' },
]

/**
 * Riwayat pesanan awal simulasi (mengikuti 112951.png, 113854.png, 113901.png, 113909.png)
 */
const INITIAL_ORDERS = [
  {
    id: 'AV-20261205-001',
    orderNumber: 'AV-20261205-001',
    userId: 'cust-001',
    customerName: 'Sigma User',
    status: 'DELIVERED',
    createdAt: '2026-12-05T10:00:00.000Z',
    items: [
      {
        key: 'av-001::Standard',
        productId: 'av-001',
        name: 'Phainon Honkai Star Rail Eternal Edition Statue',
        category: 'Anime',
        variant: 'Standard',
        unitPrice: 1250000,
        quantity: 1,
        stock: 12,
      },
    ],
    address: {
      label: 'Home',
      recipientName: 'Sigma User',
      phone: '+62 812 3456 7890',
      fullAddress: 'Jl. Melati No. 12, Jakarta Selatan',
      city: 'DKI Jakarta',
      postalCode: '12140',
    },
    paymentMethod: { id: 'qris', label: 'QRIS', group: 'QRIS' },
    subtotal: 1250000,
    shipping: 25000,
    total: 1275000,
  },
  {
    id: 'AV-20251019-001',
    orderNumber: 'AV-20251019-001',
    userId: 'cust-001',
    customerName: 'Sigma User',
    status: 'PENDING',
    createdAt: '2025-10-19T08:30:00.000Z',
    items: [
      {
        key: 'av-004::Standard',
        productId: 'av-004',
        name: 'Jin Kazama · Tekken Figurine',
        category: 'Heroes',
        variant: 'Standard',
        unitPrice: 1250000,
        quantity: 1,
        stock: 9,
      },
    ],
    address: {
      label: 'Home',
      recipientName: 'Sigma User',
      phone: '+62 812 3456 7890',
      fullAddress: 'Jl. Melati No. 12, Jakarta Selatan',
      city: 'DKI Jakarta',
      postalCode: '12140',
    },
    paymentMethod: { id: 'va-bca', label: 'Bank Transfer · BCA', group: 'Transfer Bank' },
    subtotal: 1250000,
    shipping: 25000,
    total: 1275000,
  },
  {
    id: 'AV-20251018-001',
    orderNumber: 'AV-20251018-001',
    userId: 'cust-001',
    customerName: 'Sigma User',
    status: 'SHIPPED',
    createdAt: '2025-10-18T14:15:00.000Z',
    items: [
      {
        key: 'av-003::Standard',
        productId: 'av-003',
        name: 'Godzilla · King of the Monsters',
        category: 'Kaiju',
        variant: 'Standard',
        unitPrice: 2150000,
        quantity: 1,
        stock: 4,
      },
    ],
    address: {
      label: 'Home',
      recipientName: 'Sigma User',
      phone: '+62 812 3456 7890',
      fullAddress: 'Jl. Melati No. 12, Jakarta Selatan',
      city: 'DKI Jakarta',
      postalCode: '12140',
    },
    paymentMethod: { id: 'qris', label: 'QRIS', group: 'QRIS' },
    subtotal: 2150000,
    shipping: 25000,
    total: 2175000,
  },
]

function generateOrderNumber(existingCount) {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const seq = String(existingCount + 1).padStart(3, '0')
  return `AV-${y}${m}${d}-${seq}`
}

export const useOrderStore = create(
  persist(
    (set, get) => ({
      orders: INITIAL_ORDERS,
      createOrder: ({ user, items, address, paymentMethod, subtotal, shipping = SHIPPING_FEE }) => {
        const orderNumber = generateOrderNumber(get().orders.length)
        const total = subtotal + shipping
        const newOrder = {
          id: orderNumber,
          orderNumber,
          userId: user?.id || 'guest',
          customerName: user?.name || 'Customer',
          status: 'PENDING',
          createdAt: new Date().toISOString(),
          items: items.map((item) => ({ ...item })),
          address: { ...address },
          paymentMethod: { ...paymentMethod },
          subtotal,
          shipping,
          total,
        }
        set((state) => ({ orders: [newOrder, ...state.orders] }))
        return newOrder
      },
      cancelOrder: (id) =>
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === id && o.status === 'PENDING'
              ? { ...o, status: 'CANCELLED' }
              : o,
          ),
        })),
      updateOrderStatus: (id, nextStatus) =>
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === id ? { ...o, status: nextStatus } : o,
          ),
        })),
      getById: (id) => get().orders.find((o) => o.id === id) || null,
    }),
    {
      name: 'actionverse-orders',
    },
  ),
)
