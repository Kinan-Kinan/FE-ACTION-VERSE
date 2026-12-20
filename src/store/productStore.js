import { create } from 'zustand'
import { api, getApiErrorMessage, normalizeProduct } from '../lib/api.js'

const DEFAULT_CATEGORIES = [
  { id: 1, code: 'ME', name: 'Mecha', slug: 'mecha' },
  { id: 2, code: 'AN', name: 'Anime', slug: 'anime' },
  { id: 3, code: 'HE', name: 'Heroes', slug: 'heroes' },
  { id: 4, code: 'KA', name: 'Kaiju', slug: 'kaiju' },
]

/**
 * Product & Category store terintegrasi langsung ke ActionVerse RESTful API (`/api/v1/products`, `/api/v1/categories`, `/api/v1/admin/products`).
 */
export const useProductStore = create((set, get) => ({
  products: [],
  adminProducts: [],
  categories: DEFAULT_CATEGORIES,
  isLoading: false,
  error: null,

  getById: (id) => {
    const strId = String(id)
    return (
      get().products.find((p) => String(p.id) === strId || p.slug === strId) ||
      get().adminProducts.find((p) => String(p.id) === strId || p.slug === strId) ||
      null
    )
  },

  fetchCategories: async () => {
    try {
      const { data } = await api.get('/categories')
      const list = Array.isArray(data?.data) ? data.data : []
      if (list.length > 0) {
        set({
          categories: list.map((c) => ({
            id: c.id,
            code: String(c.name || 'AV').slice(0, 2).toUpperCase(),
            name: c.name,
            slug: c.slug,
            imageUrl: c.image_url || null,
            productCount: c.active_products_count ?? c.productCount ?? 0,
          })),
        })
      }
    } catch {
      // Tetap gunakan fallback kategori utama jika gagal sementara
    }
  },

  fetchProducts: async (params = {}) => {
    set({ isLoading: true, error: null })
    try {
      const { data } = await api.get('/products', {
        params: { limit: 100, ...params },
      })
      const items = Array.isArray(data?.data) ? data.data.map(normalizeProduct) : []
      set({ products: items, isLoading: false })
      return items
    } catch (err) {
      set({ error: getApiErrorMessage(err), isLoading: false })
      return []
    }
  },

  fetchProductById: async (idOrSlug) => {
    try {
      const { data } = await api.get(`/products/${idOrSlug}`)
      const product = normalizeProduct(data?.data)
      if (product) {
        set((state) => {
          const exists = state.products.some((p) => p.id === product.id)
          return {
            products: exists
              ? state.products.map((p) => (p.id === product.id ? product : p))
              : [product, ...state.products],
          }
        })
      }
      return product
    } catch {
      return null
    }
  },

  fetchAdminProducts: async (params = {}) => {
    set({ isLoading: true, error: null })
    try {
      const { data } = await api.get('/admin/products', {
        params: { limit: 100, ...params },
        useAdminToken: true,
      })
      const items = Array.isArray(data?.data) ? data.data.map(normalizeProduct) : []
      set({ adminProducts: items, isLoading: false })
      return items
    } catch (err) {
      set({ error: getApiErrorMessage(err), isLoading: false })
      return []
    }
  },

  addProduct: async (payload) => {
    const categories = get().categories
    const matchedCat =
      categories.find(
        (c) =>
          c.id === Number(payload.categoryId) ||
          c.name.toLowerCase() === String(payload.category || '').toLowerCase() ||
          c.slug.toLowerCase() === String(payload.category || '').toLowerCase(),
      ) || categories[0]

    const basePrice = Math.max(0, Number(payload.price ?? payload.basePrice) || 0)
    const deluxeDelta = Math.max(0, Number(payload.deluxePriceDelta) || 0)
    const stock = Math.max(0, Number(payload.stock) || 0)

    const variants =
      Array.isArray(payload.variants) && payload.variants.length > 0
        ? payload.variants
        : [
            { name: 'Standard', price: basePrice, stock },
            ...(deluxeDelta > 0
              ? [{ name: 'Deluxe', price: basePrice + deluxeDelta, stock: Math.max(0, Math.floor(stock / 2)) }]
              : []),
          ]

    const body = {
      categoryId: matchedCat?.id || 1,
      ...(payload.sku?.trim() ? { sku: payload.sku.trim() } : {}),
      name: payload.name.trim(),
      description:
        payload.description?.trim() && payload.description.trim().length >= 5
          ? payload.description.trim()
          : 'High-detail 3D printed resin action figure crafted for ActionVerse collectors.',
      basePrice,
      rating: Number(payload.rating) || 4.9,
      isFeatured: Boolean(payload.featured ?? payload.isFeatured),
      isActive: payload.isActive !== false,
      ...(payload.imageUrl?.trim() ? { imageUrls: [payload.imageUrl.trim()] } : {}),
      variants,
    }

    const { data } = await api.post('/admin/products', body, { useAdminToken: true })
    const created = normalizeProduct(data?.data)
    await Promise.all([get().fetchAdminProducts(), get().fetchProducts()])
    return created
  },

  updateProduct: async (id, payload) => {
    const categories = get().categories
    const matchedCat = categories.find(
      (c) =>
        c.id === Number(payload.categoryId) ||
        c.name.toLowerCase() === String(payload.category || '').toLowerCase(),
    )

    const existing = get().getById(id)
    const basePrice = Math.max(0, Number(payload.price ?? payload.basePrice ?? existing?.price) || 0)
    const deluxeDelta = Math.max(0, Number(payload.deluxePriceDelta ?? existing?.deluxePriceDelta) || 0)
    const stock = Math.max(0, Number(payload.stock ?? existing?.stock) || 0)

    const variants =
      Array.isArray(payload.variants) && payload.variants.length > 0
        ? payload.variants
        : [
            { name: 'Standard', price: basePrice, stock },
            ...(deluxeDelta > 0
              ? [{ name: 'Deluxe', price: basePrice + deluxeDelta, stock: Math.max(0, Math.floor(stock / 2)) }]
              : []),
          ]

    const body = {
      ...(matchedCat ? { categoryId: matchedCat.id } : {}),
      ...(payload.name ? { name: payload.name.trim() } : {}),
      ...(payload.description !== undefined && payload.description.trim().length >= 5
        ? { description: payload.description.trim() }
        : {}),
      basePrice,
      isFeatured: Boolean(payload.featured ?? payload.isFeatured),
      isActive: payload.isActive !== false,
      ...(payload.imageUrl?.trim() ? { imageUrls: [payload.imageUrl.trim()] } : {}),
      variants,
    }

    const { data } = await api.put(`/admin/products/${id}`, body, { useAdminToken: true })
    const updated = normalizeProduct(data?.data)
    await Promise.all([get().fetchAdminProducts(), get().fetchProducts()])
    return updated
  },

  toggleProductActive: async (id) => {
    const target = get().getById(id)
    if (!target) return
    await api.put(
      `/admin/products/${id}`,
      { isActive: !target.isActive },
      { useAdminToken: true },
    )
    await Promise.all([get().fetchAdminProducts(), get().fetchProducts()])
  },

  deleteProduct: async (id) => {
    await api.delete(`/admin/products/${id}`, { useAdminToken: true })
    await Promise.all([get().fetchAdminProducts(), get().fetchProducts()])
  },
}))
