import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * Wishlist store simulasi (localStorage).
 */
export const useWishlistStore = create(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (productId) => {
        const exists = get().ids.includes(productId)
        set({
          ids: exists
            ? get().ids.filter((id) => id !== productId)
            : [...get().ids, productId],
        })
        return !exists
      },
      has: (productId) => get().ids.includes(productId),
      clear: () => set({ ids: [] }),
    }),
    {
      name: 'actionverse-wishlist',
    },
  ),
)
