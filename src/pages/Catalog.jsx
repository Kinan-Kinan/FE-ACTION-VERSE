import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ChevronDown, ChevronLeft, ChevronRight, SlidersHorizontal, X } from 'lucide-react'
import {
  Button,
  EmptyState,
  ErrorState,
  Input,
  ProductCard,
  ProductGridSkeleton,
} from '../components/index.js'
import { CATEGORIES } from '../data/categories.js'
import { useProductStore } from '../store/productStore.js'
import { useAuthStore } from '../store/authStore.js'
import { formatRupiah } from '../lib/format.js'
import { useWishlistStore } from '../store/wishlistStore.js'
import { useToastStore } from '../store/toastStore.js'

const PAGE_SIZE = 6

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
]

/**
 * Halaman Katalog ActionVerse — mengikuti 05 Search result (114247.png, 114009.png, 114017.png, 114024.png)
 * Dapat diakses tanpa login. Mendukung pencarian, filter kategori, In Stock, harga, rating, sort, pagination.
 */
export default function Catalog() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const products = useProductStore((s) => s.products)
  const categories = useProductStore((s) => s.categories)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const { ids: wishlistIds, toggle: toggleWishlist } = useWishlistStore()
  const pushToast = useToastStore((s) => s.push)

  // State awal disinkronkan dari query URL
  const urlQuery = searchParams.get('q') || ''
  const urlCategory = searchParams.get('category') || ''
  const urlSort = searchParams.get('sort') || 'newest'
  const urlWishlistOnly = searchParams.get('wishlist') === '1'
  const urlError = searchParams.get('error') === '1'

  const [searchInput, setSearchInput] = useState(urlQuery)
  const [appliedQuery, setAppliedQuery] = useState(urlQuery)

  const [selectedCategories, setSelectedCategories] = useState(
    urlCategory ? urlCategory.split(',').filter(Boolean) : [],
  )
  const [inStockOnly, setInStockOnly] = useState(false)
  const [minRating, setMinRating] = useState(0)
  const [maxPrice, setMaxPrice] = useState(4000000)

  // Draft state untuk sidebar Filter (diterapkan saat klik "Apply Filters")
  const [draftCategories, setDraftCategories] = useState(selectedCategories)
  const [draftInStock, setDraftInStock] = useState(false)
  const [draftMinRating, setDraftMinRating] = useState(0)
  const [draftMaxPrice, setDraftMaxPrice] = useState(4000000)

  const [sortBy, setSortBy] = useState(urlSort)
  const [page, setPage] = useState(1)
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [hasError, setHasError] = useState(urlError)

  // Sinkronisasi ketika query URL berubah dari Navbar / kategori di Beranda
  useEffect(() => {
    const q = searchParams.get('q') || ''
    const cat = searchParams.get('category') || ''
    const sort = searchParams.get('sort') || 'newest'
    const cats = cat ? cat.split(',').filter(Boolean) : []

    setSearchInput(q)
    setAppliedQuery(q)
    setSelectedCategories(cats)
    setDraftCategories(cats)
    setSortBy(SORT_OPTIONS.some((o) => o.value === sort) ? sort : 'newest')
    setHasError(searchParams.get('error') === '1')
    setPage(1)

    setIsLoading(true)
    const timer = setTimeout(() => setIsLoading(false), 220)
    return () => clearTimeout(timer)
  }, [searchParams])

  const triggerLoading = () => {
    setIsLoading(true)
    setTimeout(() => setIsLoading(false), 180)
  }

  const toggleDraftCategory = (name) => {
    setDraftCategories((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name],
    )
  }

  const handleApplyFilters = () => {
    setSelectedCategories(draftCategories)
    setInStockOnly(draftInStock)
    setMinRating(draftMinRating)
    setMaxPrice(draftMaxPrice)
    setPage(1)
    setMobileFilterOpen(false)

    const next = new URLSearchParams(searchParams)
    if (draftCategories.length) next.set('category', draftCategories.join(','))
    else next.delete('category')
    if (appliedQuery.trim()) next.set('q', appliedQuery.trim())
    else next.delete('q')
    setSearchParams(next, { replace: true })
    triggerLoading()
  }

  const handleClearFilters = () => {
    setSearchInput('')
    setAppliedQuery('')
    setSelectedCategories([])
    setDraftCategories([])
    setInStockOnly(false)
    setDraftInStock(false)
    setMinRating(0)
    setDraftMinRating(0)
    setMaxPrice(4000000)
    setDraftMaxPrice(4000000)
    setSortBy('newest')
    setPage(1)
    setMobileFilterOpen(false)
    setSearchParams(urlWishlistOnly ? { wishlist: '1' } : {}, { replace: true })
    triggerLoading()
  }

  const handleSearchFormSubmit = (e) => {
    e.preventDefault()
    const trimmed = searchInput.trim()
    setAppliedQuery(trimmed)
    setPage(1)
    const next = new URLSearchParams(searchParams)
    if (trimmed) next.set('q', trimmed)
    else next.delete('q')
    setSearchParams(next, { replace: true })
    triggerLoading()
  }

  const handleSortChange = (e) => {
    const val = e.target.value
    setSortBy(val)
    setPage(1)
    const next = new URLSearchParams(searchParams)
    next.set('sort', val)
    setSearchParams(next, { replace: true })
  }

  const filteredProducts = useMemo(() => {
    let list = products.filter((p) => p.isActive !== false)

    if (urlWishlistOnly) {
      list = list.filter((p) => wishlistIds.includes(p.id))
    }

    if (appliedQuery.trim()) {
      const q = appliedQuery.toLowerCase()
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.fullName.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.series.toLowerCase().includes(q),
      )
    }

    if (selectedCategories.length > 0) {
      list = list.filter((p) => selectedCategories.includes(p.category))
    }

    if (inStockOnly) {
      list = list.filter((p) => p.stock > 0)
    }

    if (minRating > 0) {
      list = list.filter((p) => p.rating >= minRating)
    }

    list = list.filter((p) => p.price <= maxPrice)

    if (sortBy === 'price_asc') {
      list.sort((a, b) => a.price - b.price)
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => b.price - a.price)
    } else {
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    }

    return list
  }, [
    products,
    urlWishlistOnly,
    wishlistIds,
    appliedQuery,
    selectedCategories,
    inStockOnly,
    minRating,
    maxPrice,
    sortBy,
  ])

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )

  const handleToggleWishlist = async (product) => {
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
      const added = await toggleWishlist(product.id)
      pushToast({
        variant: added ? 'success' : 'info',
        title: added ? 'Ditambahkan ke Wishlist' : 'Dihapus dari Wishlist',
        message: product.name,
      })
    } catch {
      pushToast({ variant: 'error', title: 'Gagal memperbarui wishlist' })
    }
  }

  const pageTitle = urlWishlistOnly
    ? 'My Wishlist'
    : selectedCategories.length === 1
      ? selectedCategories[0]
      : appliedQuery.trim()
        ? 'Search Result'
        : 'All Figures'

  const filterPanelContent = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-h3 font-bold text-ink-base">Filter by</h2>
        <button
          type="button"
          onClick={() => setMobileFilterOpen(false)}
          aria-label="Tutup filter"
          className="rounded-av-xs p-1 text-ink-placeholder hover:bg-surface-soft hover:text-brand-rose lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Category */}
      <div>
        <p className="mb-2.5 text-caption font-semibold text-ink-base">Category</p>
        <div className="space-y-2">
          {(categories.length ? categories : CATEGORIES).map((cat) => (
            <label
              key={cat.id}
              className="flex cursor-pointer items-center gap-2.5 text-body-sm text-ink-muted hover:text-ink-base"
            >
              <input
                type="checkbox"
                checked={draftCategories.includes(cat.name)}
                onChange={() => toggleDraftCategory(cat.name)}
                className="h-4 w-4 rounded border-surface-border accent-brand-plum"
              />
              <span>{cat.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price */}
      <div>
        <p className="mb-1.5 text-caption font-semibold text-ink-base">Price</p>
        <p className="tabular-nums text-caption text-ink-muted">
          Rp 250.000 – {formatRupiah(draftMaxPrice)}
        </p>
        <input
          type="range"
          min={650000}
          max={4000000}
          step={50000}
          value={draftMaxPrice}
          onChange={(e) => setDraftMaxPrice(Number(e.target.value))}
          aria-label="Harga maksimum"
          className="mt-2 w-full cursor-pointer accent-brand-pink"
        />
      </div>

      {/* Rating */}
      <div>
        <p className="mb-2 text-caption font-semibold text-ink-base">Rating</p>
        <div className="space-y-2">
          {[4, 3].map((rate) => (
            <label
              key={rate}
              className="flex cursor-pointer items-center gap-2.5 text-caption text-ink-muted hover:text-ink-base"
            >
              <input
                type="checkbox"
                checked={draftMinRating === rate}
                onChange={() => setDraftMinRating((prev) => (prev === rate ? 0 : rate))}
                className="h-4 w-4 rounded border-surface-border accent-brand-plum"
              />
              <span>★ {rate} &amp; above</span>
            </label>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div>
        <p className="mb-2 text-caption font-semibold text-ink-base">Availability</p>
        <label className="flex cursor-pointer items-center gap-2.5 text-body-sm text-ink-muted hover:text-ink-base">
          <input
            type="checkbox"
            checked={draftInStock}
            onChange={(e) => setDraftInStock(e.target.checked)}
            className="h-4 w-4 rounded border-surface-border accent-brand-plum"
          />
          <span>In Stock</span>
        </label>
      </div>

      <div className="space-y-2 pt-1">
        <Button variant="primary" fullWidth onClick={handleApplyFilters}>
          Apply Filters
        </Button>
        <Button variant="ghost" fullWidth size="sm" onClick={handleClearFilters}>
          Reset Filters
        </Button>
      </div>
    </div>
  )

  return (
    <div className="mx-auto max-w-container-max px-4 py-6 sm:px-6 sm:py-section-y">
      <h1 className="text-h1 font-bold text-ink-base">{pageTitle}</h1>

      {/* Search + Filter + Sort bar */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <form onSubmit={handleSearchFormSubmit} className="flex-1">
          <Input
            variant="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Cari nama figur, kategori, atau seri..."
            aria-label="Cari di katalog"
          />
        </form>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={() => setMobileFilterOpen(true)}
            className="flex-1 sm:flex-none lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" /> Filter
          </Button>

          <div className="relative flex-1 sm:flex-none">
            <select
              value={sortBy}
              onChange={handleSortChange}
              aria-label="Urutkan produk"
              className="w-full appearance-none rounded-av-sm border border-surface-border bg-surface-white py-2.5 pl-4 pr-9 text-body-sm font-semibold text-brand-rose-outline transition hover:border-brand-pink focus:border-brand-focus-ring focus:outline-none focus:shadow-av-focus sm:w-48"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-rose-outline" />
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Desktop Filter Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-av-lg border border-surface-border-soft bg-surface-white p-5 shadow-av-card">
            {filterPanelContent}
          </div>
        </aside>

        {/* Results Column */}
        <div className="lg:col-span-9">
          {!isLoading && !hasError && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <p className="text-caption font-medium text-ink-muted">
                <span className="tabular-nums font-semibold text-ink-base">
                  {filteredProducts.length}
                </span>{' '}
                {filteredProducts.length === 1 ? 'result' : 'results'}
                {selectedCategories.length === 1 && ` in ${selectedCategories[0]}`}
                {appliedQuery.trim() && ` for "${appliedQuery.trim()}"`}
              </p>
              {(selectedCategories.length > 0 || inStockOnly || minRating > 0 || appliedQuery.trim()) && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="text-caption font-semibold text-brand-rose hover:underline"
                >
                  Clear all
                </button>
              )}
            </div>
          )}

          {hasError ? (
            <ErrorState
              onRetry={() => {
                setHasError(false)
                const next = new URLSearchParams(searchParams)
                next.delete('error')
                setSearchParams(next, { replace: true })
                triggerLoading()
              }}
            />
          ) : isLoading ? (
            <ProductGridSkeleton count={6} label="Loading search..." />
          ) : filteredProducts.length === 0 ? (
            <EmptyState
              title={urlWishlistOnly ? 'Wishlist kamu masih kosong' : 'No figures found'}
              description={
                urlWishlistOnly
                  ? 'Klik ikon hati pada figur favoritmu untuk menyimpannya di sini.'
                  : 'Try another search or clear your filters.'
              }
              actionLabel={urlWishlistOnly ? 'Explore Catalog' : 'Clear search'}
              onAction={urlWishlistOnly ? () => navigate('/catalog') : handleClearFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
                {paginatedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    wishlisted={wishlistIds.includes(product.id)}
                    onToggleWishlist={handleToggleWishlist}
                    onClick={() => navigate(`/products/${product.id}`)}
                  />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="mt-8 flex items-center justify-center gap-2"
                >
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage === 1}
                    onClick={() => {
                      setPage((p) => Math.max(1, p - 1))
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                  >
                    <ChevronLeft className="h-4 w-4" /> Prev
                  </Button>

                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const num = idx + 1
                    const isActive = num === currentPage
                    return (
                      <button
                        key={num}
                        type="button"
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => {
                          setPage(num)
                          window.scrollTo({ top: 0, behavior: 'smooth' })
                        }}
                        className={[
                          'h-9 min-w-[2.25rem] rounded-av-sm px-3 tabular-nums text-caption font-semibold transition',
                          'focus-visible:outline-none focus-visible:shadow-av-focus',
                          isActive
                            ? 'bg-brand-gradient text-white shadow-av-button'
                            : 'border border-surface-border bg-surface-white text-brand-rose-outline hover:bg-surface-soft',
                        ].join(' ')}
                      >
                        {num}
                      </button>
                    )
                  })}

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage === totalPages}
                    onClick={() => {
                      setPage((p) => Math.min(totalPages, p + 1))
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                  >
                    Next <ChevronRight className="h-4 w-4" />
                  </Button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/35 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter produk"
          onClick={() => setMobileFilterOpen(false)}
        >
          <div
            className="h-full w-full max-w-xs overflow-y-auto bg-surface-white p-5 shadow-av-card-hover"
            onClick={(e) => e.stopPropagation()}
          >
            {filterPanelContent}
          </div>
        </div>
      )}
    </div>
  )
}
