import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { PRODUCTS } from '../data/products.js'

const INITIAL_PRODUCTS = PRODUCTS.map((p) => ({
  ...p,
  isActive: true,
}))

/**
 * Product store (persisted ke localStorage) — sinkron antara Storefront & Web Admin Stocks CRUD.
 */
export const useProductStore = create(
  persist(
    (set, get) => ({
      products: INITIAL_PRODUCTS,
      getById: (id) => get().products.find((p) => p.id === id) || null,

      decrementStock: (orderItems = []) =>
        set((state) => ({
          products: state.products.map((product) => {
            const totalOrdered = orderItems
              .filter((item) => item.productId === product.id)
              .reduce((sum, item) => sum + item.quantity, 0)
            if (totalOrdered <= 0) return product
            return {
              ...product,
              stock: Math.max(0, product.stock - totalOrdered),
            }
          }),
        })),

      restoreStock: (orderItems = []) =>
        set((state) => ({
          products: state.products.map((product) => {
            const totalRestored = orderItems
              .filter((item) => item.productId === product.id)
              .reduce((sum, item) => sum + item.quantity, 0)
            if (totalRestored <= 0) return product
            return {
              ...product,
              stock: product.stock + totalRestored,
            }
          }),
        })),

      addProduct: (payload) => {
        const nextNum = String(get().products.length + 1).padStart(3, '0')
        const id = `av-${nextNum}-${Date.now().toString(36).slice(-3)}`
        const newProduct = {
          id,
          name: payload.name.trim(),
          fullName: payload.fullName?.trim() || payload.name.trim(),
          category: payload.category,
          series: (payload.series || 'ACTIONVERSE ORIGINAL').trim().toUpperCase(),
          price: Math.max(0, Number(payload.price) || 0),
          deluxePriceDelta: Math.max(0, Number(payload.deluxePriceDelta) || 0),
          rating: Number(payload.rating) || 4.8,
          reviewCount: Number(payload.reviewCount) || 120,
          stock: Math.max(0, Number(payload.stock) || 0),
          featured: Boolean(payload.featured),
          isActive: payload.isActive !== false,
          createdAt: new Date().toISOString().slice(0, 10),
          headline: payload.headline || 'Collector edition figure',
          description:
            payload.description?.trim() ||
            'High-detail 3D printed resin figure crafted for ActionVerse collectors.',
          longDescription:
            payload.longDescription?.trim() ||
            'Printed with precision photopolymer resin and hand-finished. Keep away from direct sunlight.',
          specs: {
            scale: payload.scale || '1/7 Scale',
            height: payload.height || '25 cm',
            material: payload.material || 'Photopolymer Resin',
            finish: payload.finish || 'Hand-painted Matte',
          },
          galleryLabels: ['Front View', 'Detail Sculpt', 'Side Angle', 'Display Base'],
          reviews: [],
        }
        set((state) => ({ products: [newProduct, ...state.products] }))
        return newProduct
      },

      updateProduct: (id, payload) =>
        set((state) => ({
          products: state.products.map((p) =>
            p.id === id
              ? {
                  ...p,
                  name: payload.name.trim(),
                  fullName: payload.fullName?.trim() || payload.name.trim(),
                  category: payload.category,
                  series: (payload.series || p.series).trim().toUpperCase(),
                  price: Math.max(0, Number(payload.price) || 0),
                  deluxePriceDelta: Math.max(0, Number(payload.deluxePriceDelta) || 0),
                  stock: Math.max(0, Number(payload.stock) || 0),
                  featured: Boolean(payload.featured),
                  isActive: payload.isActive !== false,
                  description: payload.description?.trim() ?? p.description,
                }
              : p,
          ),
        })),

      toggleProductActive: (id) =>
        set((state) => ({
          products: state.products.map((p) =>
            p.id === id ? { ...p, isActive: p.isActive === false } : p,
          ),
        })),

      deleteProduct: (id) =>
        set((state) => ({
          products: state.products.filter((p) => p.id !== id),
        })),

      resetProducts: () => set({ products: INITIAL_PRODUCTS }),
    }),
    {
      name: 'actionverse-products',
    },
  ),
)
