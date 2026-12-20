import { create } from 'zustand'
import { api, getApiErrorMessage } from '../lib/api.js'

function mapCartItem(raw) {
  return {
    id: raw.id,
    key: String(raw.id),
    productId: raw.product_id,
    variantId: raw.variant_id,
    name: raw.product?.name || '',
    category: raw.product?.category?.name || '',
    variant: raw.variant?.name || 'Standard',
    unitPrice: Number(raw.unit_price ?? raw.variant?.price ?? 0),
    quantity: Number(raw.quantity ?? 1),
    stock: Number(raw.available_stock ?? raw.variant?.stock ?? 0),
    isOutOfStock: Boolean(raw.is_out_of_stock),
    image: raw.image_url || raw.primary_image || raw.product?.primary_image || '',
  }
}

/**
 * Cart store terintegrasi penuh ke ActionVerse RESTful API (`/api/v1/cart`).
 */
export const useCartStore = create((set) => ({
  items: [],
  subtotal: 0,
  shippingCost: 0,
  totalAmount: 0,
  hasOutOfStockItem: false,
  isLoading: false,

  _applyCartPayload: (cartData = {}) => {
    const items = Array.isArray(cartData.items) ? cartData.items.map(mapCartItem) : []
    set({
      items,
      subtotal: Number(cartData.subtotal ?? 0),
      shippingCost: Number(cartData.shippingCost ?? (items.length > 0 ? 25000 : 0)),
      totalAmount: Number(cartData.totalAmount ?? 0),
      hasOutOfStockItem: Boolean(cartData.hasOutOfStockItem),
      isLoading: false,
    })
  },

  fetchCart: async () => {
    set({ isLoading: true })
    try {
      const { data } = await api.get('/cart')
      useCartStore.getState()._applyCartPayload(data?.data)
    } catch {
      set({ isLoading: false })
    }
  },

  addItem: async (product, variantNameOrObj = 'Standard', quantity = 1) => {
    if (!product) return { ok: false, reason: 'invalid_product', error: 'Produk tidak valid.' }

    let variant = null
    if (typeof variantNameOrObj === 'object' && variantNameOrObj?.id) {
      variant = variantNameOrObj
    } else if (Array.isArray(product.variants) && product.variants.length > 0) {
      variant =
        product.variants.find(
          (v) => v.name?.toLowerCase() === String(variantNameOrObj).toLowerCase(),
        ) || product.variants[0]
    }

    if (!variant || !variant.id) {
      return { ok: false, reason: 'no_variant', error: 'Varian produk tidak ditemukan.' }
    }
    if (variant.stock <= 0) {
      return { ok: false, reason: 'out_of_stock', error: 'Stok varian ini sedang habis.' }
    }

    try {
      const { data } = await api.post('/cart', {
        productId: product.id,
        variantId: variant.id,
        quantity,
      })
      useCartStore.getState()._applyCartPayload(data?.data)
      return { ok: true, quantity }
    } catch (err) {
      return { ok: false, error: getApiErrorMessage(err, 'Gagal menambahkan ke keranjang.') }
    }
  },

  updateQuantity: async (itemId, quantity) => {
    try {
      const { data } = await api.patch(`/cart/${itemId}`, { quantity })
      useCartStore.getState()._applyCartPayload(data?.data)
      return { ok: true }
    } catch (err) {
      return { ok: false, error: getApiErrorMessage(err, 'Gagal mengubah kuantitas.') }
    }
  },

  removeItem: async (itemId) => {
    try {
      const { data } = await api.delete(`/cart/${itemId}`)
      useCartStore.getState()._applyCartPayload(data?.data)
      return { ok: true }
    } catch (err) {
      return { ok: false, error: getApiErrorMessage(err, 'Gagal menghapus item.') }
    }
  },

  clearCart: () =>
    set({
      items: [],
      subtotal: 0,
      shippingCost: 0,
      totalAmount: 0,
      hasOutOfStockItem: false,
    }),
}))
