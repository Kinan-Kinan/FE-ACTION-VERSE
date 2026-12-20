import axios from 'axios'

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1'

export const CUSTOMER_TOKEN_KEY = 'actionverse_customer_token'
export const ADMIN_TOKEN_KEY = 'actionverse_admin_token'

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const url = config.url || ''
  const useAdminToken =
    config.useAdminToken === true || url.startsWith('/admin') || url.includes('/admin/')

  const token = useAdminToken
    ? localStorage.getItem(ADMIN_TOKEN_KEY) || localStorage.getItem(CUSTOMER_TOKEN_KEY)
    : localStorage.getItem(CUSTOMER_TOKEN_KEY)

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Auto-clear sesi lokal jika JWT 7 hari telah kedaluwarsa (401 Unauthorized)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status
    const url = error?.config?.url || ''
    const isAuthAttempt = url.includes('/auth/login') || url.includes('/auth/register')
    if (status === 401 && !isAuthAttempt) {
      const isAdminReq =
        error?.config?.useAdminToken === true ||
        url.startsWith('/admin') ||
        url.includes('/admin/')
      if (isAdminReq) {
        localStorage.removeItem(ADMIN_TOKEN_KEY)
      } else {
        localStorage.removeItem(CUSTOMER_TOKEN_KEY)
      }
    }
    return Promise.reject(error)
  },
)

export function getApiErrorMessage(err, fallback = 'Terjadi kesalahan saat menghubungi server.') {
  return (
    err?.response?.data?.message ||
    err?.response?.data?.errors?.[0]?.message ||
    err?.message ||
    fallback
  )
}

/**
 * Adapter: mengubah respons produk BE (MySQL/Prisma) menjadi struktur seragam
 * yang tetap 100% kompatibel dengan seluruh komponen UI Web FE (`ProductCard`, `ProductDetail`, `AdminStocks`).
 */
export function normalizeProduct(raw) {
  if (!raw) return null
  const variants = Array.isArray(raw.variants) ? raw.variants : []
  const images = Array.isArray(raw.images) ? raw.images : []

  const standardVariant =
    variants.find((v) => v.name?.toLowerCase() === 'standard') || variants[0] || null
  const deluxeVariant =
    variants.find((v) => v.name?.toLowerCase() === 'deluxe') ||
    (variants.length > 1 ? variants[1] : null)

  const basePrice = Number(raw.base_price ?? standardVariant?.price ?? 0)
  const deluxePrice = deluxeVariant ? Number(deluxeVariant.price) : basePrice
  const deluxePriceDelta = Math.max(0, deluxePrice - basePrice)

  const totalStock =
    typeof raw.total_stock === 'number'
      ? raw.total_stock
      : variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0)

  const primaryImage =
    raw.primary_image ||
    images.find((i) => i.is_primary)?.image_url ||
    images[0]?.image_url ||
    null

  return {
    id: raw.id,
    sku: raw.sku || `AV-${raw.id}`,
    slug: raw.slug || String(raw.id),
    name: raw.name || '',
    fullName: raw.name || '',
    categoryId: raw.category_id ?? raw.category?.id ?? 1,
    category: raw.category?.name || raw.categoryName || 'Uncategorized',
    categorySlug: raw.category?.slug || '',
    series: (raw.category?.name || 'ACTIONVERSE 3D').toUpperCase(),
    price: basePrice,
    basePrice,
    deluxePriceDelta,
    rating: Number(raw.rating ?? 4.9),
    reviewCount: Number(raw.review_count ?? 128),
    stock: totalStock,
    totalStock,
    stockStatus: raw.stock_status || (totalStock <= 0 ? 'OUT_OF_STOCK' : 'IN_STOCK'),
    featured: Boolean(raw.is_featured),
    isFeatured: Boolean(raw.is_featured),
    isActive: raw.is_active !== false,
    createdAt: raw.created_at ? String(raw.created_at).slice(0, 10) : '',
    headline: `${raw.category?.name || 'ActionVerse'} 3D Printed Collector Figure`,
    description: raw.description || '',
    longDescription: raw.description || '',
    image: primaryImage || '',
    primaryImage,
    images: images.map((img) => ({
      id: img.id,
      imageUrl: img.image_url,
      isPrimary: Boolean(img.is_primary),
      sortOrder: img.sort_order ?? 0,
    })),
    variants: variants.map((v) => ({
      id: v.id,
      name: v.name,
      price: Number(v.price),
      stock: Number(v.stock),
    })),
    specs: {
      scale: '1/7 Scale',
      height: '25 cm',
      material: '8K Photopolymer Resin',
      finish: 'Hand-painted Matte/Metallic',
    },
    galleryLabels: images.length > 0 ? images.map((_, idx) => `Photo ${idx + 1}`) : ['Front View'],
    reviews: [],
  }
}

export function normalizeOrder(raw) {
  if (!raw) return null

  let addressObj = raw.shipping_address || null
  if (!addressObj && raw.shipping_address_snapshot) {
    try {
      addressObj = JSON.parse(raw.shipping_address_snapshot)
    } catch {
      addressObj = {
        label: 'Alamat',
        recipient_name: raw.user?.name || 'Pelanggan',
        phone: raw.user?.phone || '',
        full_address: raw.shipping_address_snapshot,
        city: '',
        postal_code: '',
      }
    }
  }

  const normalizedAddress = addressObj
    ? {
        label: addressObj.label || 'Alamat',
        recipientName: addressObj.recipient_name || addressObj.recipientName || '',
        phone: addressObj.phone || '',
        fullAddress: addressObj.full_address || addressObj.fullAddress || '',
        city: addressObj.city || '',
        postalCode: addressObj.postal_code || addressObj.postalCode || '',
      }
    : {
        label: 'Alamat',
        recipientName: '',
        phone: '',
        fullAddress: '',
        city: '',
        postalCode: '',
      }

  const items = Array.isArray(raw.items)
    ? raw.items.map((item) => ({
        id: item.id,
        key: `${item.product_id}::${item.variant_name_snapshot}`,
        productId: item.product_id,
        variantId: item.variant_id,
        name: item.product_name_snapshot || item.productName || '',
        variant: item.variant_name_snapshot || item.variantName || 'Standard',
        unitPrice: Number(item.unit_price ?? 0),
        quantity: Number(item.quantity ?? 1),
        subtotal: Number(item.subtotal ?? 0),
        primaryImage: item.image_url || item.primary_image || null,
      }))
    : []

  const pmLabel = raw.payment_method || 'COD'

  return {
    id: raw.id,
    orderNumber: raw.order_number || String(raw.id),
    userId: raw.user_id,
    customerName: raw.user?.name || normalizedAddress.recipientName || 'Customer',
    customerEmail: raw.user?.email || '',
    status: raw.status || 'PENDING',
    createdAt: raw.created_at || new Date().toISOString(),
    items,
    address: normalizedAddress,
    paymentMethod: {
      id: pmLabel.toLowerCase(),
      label: pmLabel === 'COD' ? 'Bayar di Tempat (COD)' : pmLabel,
      group: pmLabel,
    },
    subtotal: Number(raw.subtotal ?? 0),
    shipping: Number(raw.shipping_cost ?? 25000),
    total: Number(raw.total_amount ?? 0),
  }
}

export function normalizeAddress(raw) {
  if (!raw) return null
  return {
    id: raw.id,
    label: raw.label || 'Home',
    recipientName: raw.recipient_name ?? raw.recipientName ?? '',
    phone: raw.phone || '',
    fullAddress: raw.full_address ?? raw.fullAddress ?? '',
    city: raw.city || '',
    postalCode: raw.postal_code ?? raw.postalCode ?? '',
    isDefault: Boolean(raw.is_default ?? raw.isDefault),
  }
}
