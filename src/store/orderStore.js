import { create } from 'zustand'
import { api, getApiErrorMessage, normalizeOrder } from '../lib/api.js'

export const SHIPPING_FEE = 25000

/**
 * Selaras dengan Mobile App: Bayar di Tempat (COD) aktif, metode lain sementara nonaktif.
 */
export const PAYMENT_METHODS = [
  { id: 'COD', code: 'COD', label: 'Bayar di Tempat (COD)', group: 'COD', enabled: true },
  { id: 'QRIS', code: 'QRIS', label: 'QRIS', group: 'QRIS', enabled: false },
  {
    id: 'BANK_TRANSFER',
    code: 'Transfer Bank BCA',
    label: 'Transfer Bank (BCA / Mandiri / BNI)',
    group: 'Transfer Bank',
    enabled: false,
  },
  {
    id: 'E_WALLET',
    code: 'GoPay',
    label: 'E-Wallet (GoPay / DANA)',
    group: 'E-Wallet',
    enabled: false,
  },
]

/**
 * Order store terintegrasi penuh ke ActionVerse RESTful API (`/api/v1/orders` & `/api/v1/admin/orders`).
 */
export const useOrderStore = create((set, get) => ({
  orders: [],
  adminOrders: [],
  isLoading: false,
  error: null,

  fetchOrders: async (status = null) => {
    set({ isLoading: true, error: null })
    try {
      const params = { limit: 50 }
      if (status && status !== 'ALL') params.status = status
      const { data } = await api.get('/orders', { params })
      const list = Array.isArray(data?.data) ? data.data.map(normalizeOrder) : []
      set({ orders: list, isLoading: false })
      return list
    } catch (err) {
      set({ error: getApiErrorMessage(err), isLoading: false })
      return []
    }
  },

  fetchOrderById: async (orderId) => {
    try {
      const { data } = await api.get(`/orders/${orderId}`)
      const order = normalizeOrder(data?.data)
      if (order) {
        set((state) => {
          const exists = state.orders.some((o) => String(o.id) === String(order.id))
          return {
            orders: exists
              ? state.orders.map((o) => (String(o.id) === String(order.id) ? order : o))
              : [order, ...state.orders],
          }
        })
      }
      return order
    } catch {
      return null
    }
  },

  fetchAdminOrders: async (params = {}) => {
    set({ isLoading: true, error: null })
    try {
      const { data } = await api.get('/admin/orders', {
        params: { limit: 100, ...params },
        useAdminToken: true,
      })
      const list = Array.isArray(data?.data) ? data.data.map(normalizeOrder) : []
      set({ adminOrders: list, isLoading: false })
      return list
    } catch (err) {
      set({ error: getApiErrorMessage(err), isLoading: false })
      return []
    }
  },

  createOrder: async ({ addressId, paymentMethod }) => {
    const pmCode =
      typeof paymentMethod === 'string'
        ? paymentMethod
        : paymentMethod?.code || paymentMethod?.id || 'COD'

    const { data } = await api.post('/orders/checkout', {
      addressId,
      paymentMethod: pmCode,
    })
    const created = normalizeOrder(data?.data)
    set((state) => ({ orders: [created, ...state.orders] }))
    return created
  },

  cancelOrder: async (id) => {
    try {
      const { data } = await api.patch(`/orders/${id}/cancel`)
      const updated = normalizeOrder(data?.data)
      set((state) => ({
        orders: state.orders.map((o) => (String(o.id) === String(id) ? updated : o)),
      }))
      return { ok: true, order: updated }
    } catch (err) {
      return { ok: false, error: getApiErrorMessage(err, 'Gagal membatalkan pesanan.') }
    }
  },

  updateOrderStatus: async (id, nextStatus) => {
    try {
      const { data } = await api.patch(
        `/admin/orders/${id}/status`,
        { status: nextStatus },
        { useAdminToken: true },
      )
      const updated = normalizeOrder(data?.data)
      set((state) => ({
        adminOrders: state.adminOrders.map((o) =>
          String(o.id) === String(id) ? updated : o,
        ),
        orders: state.orders.map((o) =>
          String(o.id) === String(id) ? updated : o,
        ),
      }))
      return { ok: true, order: updated }
    } catch (err) {
      return { ok: false, error: getApiErrorMessage(err, 'Gagal memperbarui status pesanan.') }
    }
  },

  getById: (id) =>
    get().orders.find((o) => String(o.id) === String(id) || o.orderNumber === String(id)) ||
    null,

  clear: () => set({ orders: [] }),
}))
