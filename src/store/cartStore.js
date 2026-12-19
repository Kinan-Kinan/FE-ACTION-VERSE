import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * Cart store simulasi (localStorage).
 * Menyimpan kombinasi productId + variant ('Standard' | 'Deluxe') dengan batas stok.
 */
export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      addItem: (product, variant = 'Standard', quantity = 1) => {
        if (!product || product.stock <= 0) return { ok: false, reason: 'out_of_stock' }
        const key = `${product.id}::${variant}`
        const current = get().items
        const existing = current.find((item) => item.key === key)
        const unitPrice =
          variant === 'Deluxe'
            ? product.price + (product.deluxePriceDelta || 0)
            : product.price

        if (existing) {
          const nextQty = Math.min(product.stock, existing.quantity + quantity)
          const hitMax = existing.quantity + quantity > product.stock
          set({
            items: current.map((item) =>
              item.key === key ? { ...item, quantity: nextQty, stock: product.stock } : item,
            ),
          })
          return { ok: true, hitMax, quantity: nextQty }
        }

        const clampedQty = Math.min(product.stock, Math.max(1, quantity))
        set({
          items: [
            ...current,
            {
              key,
              productId: product.id,
              name: product.fullName || product.name,
              category: product.category,
              variant,
              unitPrice,
              quantity: clampedQty,
              stock: product.stock,
            },
          ],
        })
        return { ok: true, hitMax: false, quantity: clampedQty }
      },
      updateQuantity: (key, quantity) =>
        set({
          items: get().items.map((item) =>
            item.key === key
              ? { ...item, quantity: Math.max(1, Math.min(item.stock, quantity)) }
              : item,
          ),
        }),
      removeItem: (key) =>
        set({ items: get().items.filter((item) => item.key !== key) }),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: 'actionverse-cart',
    },
  ),
)
