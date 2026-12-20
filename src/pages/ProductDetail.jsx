import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Heart, MessageSquare, ShoppingBag } from 'lucide-react'
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  ProductCard,
  QuantityStepper,
  Skeleton,
} from '../components/index.js'
import { getVariantPrice } from '../data/products.js'
import { useProductStore } from '../store/productStore.js'
import { useAuthStore } from '../store/authStore.js'
import { formatRupiah } from '../lib/format.js'
import { useCartStore } from '../store/cartStore.js'
import { useWishlistStore } from '../store/wishlistStore.js'
import { useToastStore } from '../store/toastStore.js'

const EDITIONS = ['Standard', 'Deluxe']

/**
 * Halaman Detail Produk ActionVerse — mengikuti 07 Product detail (112748.png)
 * Dapat diakses tanpa login. Mendukung galeri thumbnail, pilihan varian Standard/Deluxe,
 * wishlist heart, quantity stepper, Add to Cart, tab Description/Reviews, dan produk terkait.
 */
export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const products = useProductStore((s) => s.products)
  const fetchProductById = useProductStore((s) => s.fetchProductById)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const addItem = useCartStore((s) => s.addItem)
  const { ids: wishlistIds, toggle: toggleWishlist } = useWishlistStore()
  const pushToast = useToastStore((s) => s.push)

  const [isLoading, setIsLoading] = useState(true)
  const [activeImageIdx, setActiveImageIdx] = useState(0)
  const [edition, setEdition] = useState('Standard')
  const [quantity, setQuantity] = useState(1)
  const [activeTab, setActiveTab] = useState('description')

  const product = useMemo(
    () =>
      products.find((p) => String(p.id) === String(id) || p.slug === String(id)) || null,
    [products, id],
  )

  useEffect(() => {
    let active = true
    setIsLoading(true)
    setActiveImageIdx(0)
    setEdition('Standard')
    setQuantity(1)
    setActiveTab('description')
    window.scrollTo({ top: 0, behavior: 'smooth' })
    fetchProductById(id).finally(() => {
      if (active) setIsLoading(false)
    })
    return () => {
      active = false
    }
  }, [id, fetchProductById])

  const relatedProducts = useMemo(() => {
    if (!product) return []
    const sameCategory = products.filter(
      (p) => p.category === product.category && p.id !== product.id,
    )
    const others = products.filter(
      (p) => p.category !== product.category && p.id !== product.id,
    )
    return [...sameCategory, ...others].slice(0, 4)
  }, [products, product])

  if (isLoading) {
    return (
      <div className="mx-auto max-w-container-max px-4 py-6 sm:px-6 sm:py-section-y">
        <Skeleton rounded="rounded-av-pill" className="mb-6 h-4 w-64" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <Skeleton rounded="rounded-av-lg" className="aspect-square w-full sm:aspect-[4/3]" />
            <div className="grid grid-cols-4 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} rounded="rounded-av-md" className="aspect-square w-full" />
              ))}
            </div>
          </div>
          <div className="space-y-4 lg:col-span-6">
            <Skeleton rounded="rounded-av-pill" className="h-3 w-36" />
            <Skeleton rounded="rounded-av-pill" className="h-9 w-4/5" />
            <Skeleton rounded="rounded-av-pill" className="h-4 w-48" />
            <Skeleton rounded="rounded-av-pill" className="h-8 w-40" />
            <Skeleton rounded="rounded-av-md" className="h-20 w-full" />
            <Skeleton rounded="rounded-av-sm" className="h-12 w-full" />
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-container-max px-4 py-12 sm:px-6">
        <ErrorState
          title="Product not found"
          description="Figur yang kamu cari tidak ditemukan atau sudah tidak tersedia."
          actionLabel="Back to Catalog"
          onRetry={() => navigate('/catalog')}
        />
      </div>
    )
  }

  const productImages = product.images?.length ? product.images : []
  const gallery = productImages.length
    ? productImages.map((img, i) => img.imageUrl || `Photo ${i + 1}`)
    : product.galleryLabels?.length
      ? product.galleryLabels
      : ['Front View', 'Detail View', 'Side View', 'Base View']

  const variants = product.variants?.length
    ? product.variants
    : EDITIONS.map((ed) => ({
        name: ed,
        price: getVariantPrice(product, ed),
        stock: product.stock,
      }))
  const activeVariant =
    variants.find((v) => v.name.toLowerCase() === edition.toLowerCase()) || variants[0]
  const displayPrice = activeVariant ? activeVariant.price : getVariantPrice(product, edition)
  const variantStock = activeVariant ? activeVariant.stock : product.stock
  const isWishlisted = wishlistIds.includes(product.id)
  const outOfStock = variantStock <= 0

  const handleToggleWishlist = async (target = product) => {
    if (!isAuthenticated) {
      pushToast({
        variant: 'info',
        title: 'Login diperlukan',
        message: 'Silakan login untuk menyimpan produk ke Wishlist.',
      })
      navigate('/login')
      return
    }
    try {
      const added = await toggleWishlist(target.id)
      pushToast({
        variant: added ? 'success' : 'info',
        title: added ? 'Ditambahkan ke Wishlist' : 'Dihapus dari Wishlist',
        message: target.name,
      })
    } catch {
      pushToast({ variant: 'error', title: 'Gagal memperbarui wishlist' })
    }
  }

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      pushToast({
        variant: 'info',
        title: 'Login diperlukan',
        message: 'Silakan login untuk menambahkan produk ke keranjang.',
      })
      navigate('/login', { state: { from: { pathname: `/products/${product.id}` } } })
      return
    }
    const res = await addItem(product, activeVariant || edition, quantity)
    if (!res.ok) {
      pushToast({
        variant: 'error',
        title: 'Gagal menambahkan ke keranjang',
        message: res.error || product.name,
      })
      return
    }
    pushToast({
      variant: 'success',
      title: 'Ditambahkan ke Keranjang',
      message: `${product.name} (${activeVariant?.name || edition}) × ${res.quantity}`,
    })
  }

  return (
    <div className="mx-auto max-w-container-max px-4 py-6 sm:px-6 sm:py-section-y">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 text-caption text-ink-muted">
        <Link to="/" className="hover:text-brand-rose">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link
          to={`/catalog?category=${encodeURIComponent(product.category)}`}
          className="hover:text-brand-rose"
        >
          {product.category}
        </Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-ink-base">{product.name}</span>
      </nav>

      {/* Main Detail Section */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Gallery */}
        <div className="lg:col-span-6">
          <div className="flex aspect-square w-full flex-col items-center justify-center overflow-hidden rounded-av-lg border border-surface-border-soft bg-product-placeholder-bg text-center shadow-av-card sm:aspect-[4/3]">
            {productImages[activeImageIdx]?.imageUrl ? (
              <img
                src={productImages[activeImageIdx].imageUrl}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="p-6">
                <span className="block text-body font-bold tracking-widest text-ink-plum/85">
                  ACTIONVERSE
                </span>
                <span className="mt-1.5 block text-caption tracking-wider text-ink-muted">
                  FIGURE / STATUE
                </span>
              </div>
            )}
          </div>

          <div className="mt-3 grid grid-cols-4 gap-3">
            {gallery.map((label, idx) => {
              const active = idx === activeImageIdx
              const thumbUrl = productImages[idx]?.imageUrl
              return (
                <button
                  key={`${label}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  aria-label={`Lihat gambar ${idx + 1}`}
                  aria-pressed={active}
                  className={[
                    'flex aspect-square flex-col items-center justify-center overflow-hidden rounded-av-md bg-product-placeholder-bg text-center transition',
                    'focus-visible:outline-none focus-visible:shadow-av-focus',
                    active
                      ? 'border-2 border-brand-focus-ring shadow-av-card'
                      : 'border border-surface-border-soft opacity-80 hover:opacity-100',
                  ].join(' ')}
                >
                  {thumbUrl ? (
                    <img src={thumbUrl} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className="p-2 text-[9px] font-bold tracking-wider text-ink-plum/80">
                      ACTIONVERSE
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Product Info */}
        <div className="flex flex-col lg:col-span-6">
          <p className="text-micro font-bold uppercase tracking-widest text-brand-rose">
            {product.category} / {product.series}
          </p>
          <h1 className="mt-2 text-h1 font-bold text-ink-base sm:text-[2.15rem] sm:leading-tight">
            {product.fullName || product.name}
          </h1>

          {/* Rating */}
          <p className="mt-3 flex items-center gap-2 text-caption text-ink-muted">
            <span className="tracking-tight text-brand-rose" aria-hidden="true">
              {'★'.repeat(Math.round(product.rating))}
            </span>
            <span className="tabular-nums font-semibold text-ink-base">
              {Number(product.rating).toFixed(1)}
            </span>
            <span className="tabular-nums">
              ({Number(product.reviewCount).toLocaleString('en-US')} Review)
            </span>
          </p>

          {/* Price + Wishlist */}
          <div className="mt-4 flex items-center justify-between gap-4">
            <p className="tabular-nums text-h1 font-bold text-brand-rose">
              {formatRupiah(displayPrice)}
            </p>
            <button
              type="button"
              onClick={() => handleToggleWishlist(product)}
              aria-pressed={isWishlisted}
              aria-label={isWishlisted ? 'Hapus dari wishlist' : 'Simpan ke wishlist'}
              className={[
                'flex h-10 w-10 items-center justify-center rounded-av-sm border transition',
                'focus-visible:outline-none focus-visible:shadow-av-focus',
                isWishlisted
                  ? 'border-brand-pink bg-surface-pill text-brand-pink'
                  : 'border-surface-border bg-surface-white text-brand-rose-outline hover:border-brand-pink hover:bg-surface-soft',
              ].join(' ')}
            >
              <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-brand-pink' : ''}`} />
            </button>
          </div>

          {/* Stock */}
          <div className="mt-3">
            {outOfStock ? (
              <Badge variant="outOfStock">Out of Stock</Badge>
            ) : (
              <p className="text-caption font-medium text-ink-muted">
                Stock: <span className="tabular-nums font-semibold text-ink-base">{variantStock}</span> left
              </p>
            )}
          </div>

          <p className="mt-3 text-body-sm text-ink-muted">{product.description}</p>

          {/* Choose edition */}
          <div className="mt-6">
            <p className="mb-2.5 text-body-sm font-semibold text-ink-base">Choose edition</p>
            <div className="flex flex-wrap gap-3">
              {variants.map((v) => {
                const active = (activeVariant?.name || edition) === v.name
                return (
                  <button
                    key={v.id || v.name}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setEdition(v.name)
                      setQuantity(1)
                    }}
                    className={[
                      'min-w-[128px] rounded-av-sm border px-5 py-2.5 text-left transition',
                      'focus-visible:outline-none focus-visible:shadow-av-focus',
                      active
                        ? 'border-brand-focus-ring bg-surface-pill text-brand-plum shadow-av-card'
                        : 'border-surface-border-soft bg-surface-white text-ink-base hover:border-surface-border hover:bg-surface-soft',
                    ].join(' ')}
                  >
                    <span className="block text-body-sm font-semibold">{v.name}</span>
                    <span className="block tabular-nums text-micro font-normal text-ink-muted">
                      {formatRupiah(v.price)} · Stok {v.stock}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Quantity & Add to Cart */}
          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-start">
            {!outOfStock && (
              <QuantityStepper
                value={quantity}
                min={1}
                max={variantStock}
                onChange={setQuantity}
              />
            )}
            <Button
              variant="primary"
              size="lg"
              disabled={outOfStock}
              onClick={handleAddToCart}
              className="flex-1 sm:max-w-xs"
            >
              <ShoppingBag className="h-4 w-4" />
              {outOfStock ? 'Out of Stock' : 'Add to Cart'}
            </Button>
          </div>

          <p className="mt-4 text-caption text-ink-muted">
            Secure checkout · Authentic collectibles · Safe packaging
          </p>
        </div>
      </section>

      {/* Tabs: Description / Reviews */}
      <section className="mt-10">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveTab('description')}
            className={[
              'rounded-av-sm px-5 py-2 text-body-sm font-semibold transition',
              'focus-visible:outline-none focus-visible:shadow-av-focus',
              activeTab === 'description'
                ? 'bg-surface-pill text-brand-plum'
                : 'border border-surface-border-soft bg-surface-white text-ink-muted hover:text-ink-base',
            ].join(' ')}
          >
            Description
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={[
              'rounded-av-sm px-5 py-2 text-body-sm font-semibold transition',
              'focus-visible:outline-none focus-visible:shadow-av-focus',
              activeTab === 'reviews'
                ? 'bg-surface-pill text-brand-plum'
                : 'border border-surface-border-soft bg-surface-white text-ink-muted hover:text-ink-base',
            ].join(' ')}
          >
            Reviews ({product.reviews?.length || 0})
          </button>
        </div>

        <div className="mt-4 rounded-av-lg border border-surface-border-soft bg-surface-white p-6 shadow-av-card">
          {activeTab === 'description' ? (
            <div>
              <h2 className="text-h3 font-bold text-ink-base">{product.headline}</h2>
              <p className="mt-2 text-body-sm text-ink-muted">
                {product.fullName} · {edition} edition
              </p>
              <p className="mt-2 text-body-sm text-ink-muted">{product.longDescription}</p>

              {product.specs && (
                <dl className="mt-5 grid grid-cols-1 gap-3 border-t border-surface-border-soft pt-5 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <dt className="text-micro uppercase tracking-wider text-ink-placeholder">Scale</dt>
                    <dd className="mt-0.5 text-body-sm font-semibold text-ink-base">{product.specs.scale}</dd>
                  </div>
                  <div>
                    <dt className="text-micro uppercase tracking-wider text-ink-placeholder">Height</dt>
                    <dd className="mt-0.5 text-body-sm font-semibold text-ink-base">{product.specs.height}</dd>
                  </div>
                  <div>
                    <dt className="text-micro uppercase tracking-wider text-ink-placeholder">Material</dt>
                    <dd className="mt-0.5 text-body-sm font-semibold text-ink-base">{product.specs.material}</dd>
                  </div>
                  <div>
                    <dt className="text-micro uppercase tracking-wider text-ink-placeholder">Finish</dt>
                    <dd className="mt-0.5 text-body-sm font-semibold text-ink-base">{product.specs.finish}</dd>
                  </div>
                </dl>
              )}
            </div>
          ) : product.reviews?.length ? (
            <div className="divide-y divide-surface-border-soft">
              {product.reviews.map((rev) => (
                <div key={rev.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-body-sm font-semibold text-ink-base">{rev.author}</p>
                    <span className="text-caption text-ink-placeholder">{rev.date}</span>
                  </div>
                  <p className="mt-0.5 text-caption text-brand-rose">{'★'.repeat(rev.rating)}</p>
                  <p className="mt-1.5 text-body-sm text-ink-muted">{rev.comment}</p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={MessageSquare}
              title="Belum ada ulasan"
              description="Jadilah kolektor pertama yang membagikan pengalaman untuk figur ini."
              className="border-none shadow-none py-6"
            />
          )}
        </div>
      </section>

      {/* Related Products */}
      <section className="mt-10" aria-labelledby="related-heading">
        <h2 id="related-heading" className="mb-5 text-h2 font-bold text-ink-base">
          You May Also Like
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {relatedProducts.map((rel) => (
            <ProductCard
              key={rel.id}
              product={rel}
              wishlisted={wishlistIds.includes(rel.id)}
              onToggleWishlist={handleToggleWishlist}
              onClick={() => navigate(`/products/${rel.id}`)}
            />
          ))}
        </div>
      </section>
    </div>
  )
}
