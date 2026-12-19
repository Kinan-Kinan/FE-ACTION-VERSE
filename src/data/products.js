/**
 * Mock data 14 produk ActionVerse (dikosongkan untuk integrasi backend).
 */
export const PRODUCTS = []

export function getProductById(id) {
  return PRODUCTS.find((p) => p.id === id) || null
}

export function getVariantPrice(product, variant = 'Standard') {
  if (!product) return 0
  return variant === 'Deluxe'
    ? product.price + (product.deluxePriceDelta || 0)
    : product.price
}