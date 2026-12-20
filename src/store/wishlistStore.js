import { create } from 'zustand'
import { api, normalizeProduct } from '../lib/api.js'

/**
 * Wishlist store terintegrasi penuh ke ActionVerse RESTful API (`/api/v1/wishlists`).
 */
export const useWishlistStore = create((set, get) => ({
  ids: [],
  items: [],
  isLoading: false,

  fetchWishlists: async () => {
    set({ isLoading: true })
    try {
      const { data } = await api.get('/wishlists')
      const rows = Array.isArray(data?.data) ? data.data : []
      const products = rows
        .map((row) => normalizeProduct(row.product))
        .filter(Boolean)
      set({
        items: products,
        ids: products.map((p) => p.id),
        isLoading: false,
      })
    } catch {
      set({ isLoading: false })
    }
  },

  toggle: async (productId) => {
    const { data } = await api.post('/wishlists', { productId })
    const isWishlisted = Boolean(data?.data?.isWishlisted)
    await get().fetchWishlists()
    return isWishlisted
  },

  remove: async (productId) => {
    await api.delete(`/wishlists/${productId}`)
    set((state) => ({
      ids: state.ids.filter((id) => id !== productId),
      items: state.items.filter((p) => p.id !== productId),
    }))
  },

  has: (productId) => get().ids.includes(productId),

  clear: async () => {
    const currentIds = [...get().ids]
    await Promise.allSettled(currentIds.map((id) => api.delete(`/wishlists/${id}`)))
    set({ ids: [], items: [] })
  },

  resetLocal: () => set({ ids: [], items: [] }),
}))
