import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Heart, Trash2 } from 'lucide-react'
import { Button, EmptyState, ProductCard } from '../components/index.js'
import { useAuthStore } from '../store/authStore.js'
import { useProductStore } from '../store/productStore.js'
import { useWishlistStore } from '../store/wishlistStore.js'
import { useToastStore } from '../store/toastStore.js'

/**
 * Halaman Daftar Wishlist ActionVerse — selaras dengan Mobile App:
 * Dilindungi login (`ProtectedRoute`) dan menyediakan filter tab `All Items` & `In Stock`.
 */
export default function Wishlist() {
  const navigate = useNavigate()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const products = useProductStore((s) => s.products)
  const { ids, items, fetchWishlists, toggle, clear } = useWishlistStore()
  const pushToast = useToastStore((s) => s.push)
  const [tab, setTab] = useState('all') // 'all' | 'in_stock'

  useEffect(() => {
    if (isAuthenticated) {
      fetchWishlists()
    }
  }, [isAuthenticated, fetchWishlists])

  const allSaved = items.length > 0 ? items : products.filter((p) => ids.includes(p.id))
  const visibleProducts =
    tab === 'in_stock' ? allSaved.filter((p) => (p.stock ?? 0) > 0) : allSaved

  const handleToggle = async (product) => {
    try {
      const added = await toggle(product.id)
      pushToast({
        variant: added ? 'success' : 'info',
        title: added ? 'Ditambahkan ke Wishlist' : 'Dihapus dari Wishlist',
        message: product.name,
      })
    } catch {
      pushToast({ variant: 'error', title: 'Gagal memperbarui wishlist' })
    }
  }

  return (
    <div className="mx-auto max-w-container-max px-4 py-6 sm:px-6 sm:py-section-y">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-h1 font-bold text-ink-base">My Wishlist</h1>
          <p className="mt-1 text-body-sm text-ink-muted">
            <span className="tabular-nums font-semibold text-ink-base">{visibleProducts.length}</span>{' '}
            {visibleProducts.length === 1 ? 'item' : 'items'} saved for your collection.
          </p>
        </div>
        {allSaved.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              await clear()
              pushToast({ variant: 'info', title: 'Wishlist dikosongkan' })
            }}
          >
            <Trash2 className="h-4 w-4" /> Clear Wishlist
          </Button>
        )}
      </div>

      {/* Filter Tabs: All Items | In Stock (selaras dengan Mobile) */}
      <div className="mb-6 flex items-center gap-2.5">
        <button
          type="button"
          aria-pressed={tab === 'all'}
          onClick={() => setTab('all')}
          className={[
            'rounded-av-sm px-4 py-2 text-caption font-semibold transition',
            'focus-visible:outline-none focus-visible:shadow-av-focus',
            tab === 'all'
              ? 'bg-brand-gradient text-white shadow-av-button'
              : 'bg-surface-pill text-brand-rose hover:bg-surface-blush',
          ].join(' ')}
        >
          All Items ({allSaved.length})
        </button>
        <button
          type="button"
          aria-pressed={tab === 'in_stock'}
          onClick={() => setTab('in_stock')}
          className={[
            'rounded-av-sm px-4 py-2 text-caption font-semibold transition',
            'focus-visible:outline-none focus-visible:shadow-av-focus',
            tab === 'in_stock'
              ? 'bg-brand-gradient text-white shadow-av-button'
              : 'bg-surface-pill text-brand-rose hover:bg-surface-blush',
          ].join(' ')}
        >
          In Stock ({allSaved.filter((p) => (p.stock ?? 0) > 0).length})
        </button>
      </div>

      {visibleProducts.length === 0 ? (
        <EmptyState
          icon={Heart}
          title={
            tab === 'in_stock' && allSaved.length > 0
              ? 'Belum ada item wishlist yang tersedia stoknya'
              : 'Wishlist kamu masih kosong'
          }
          description={
            tab === 'in_stock' && allSaved.length > 0
              ? 'Item yang kamu simpan sedang habis stok. Lihat semua item atau jelajahi katalog.'
              : 'Klik ikon hati pada action figure favoritmu di Beranda atau Katalog untuk menyimpannya di sini.'
          }
          actionLabel={tab === 'in_stock' && allSaved.length > 0 ? 'All Items' : 'Explore Catalog'}
          onAction={() =>
            tab === 'in_stock' && allSaved.length > 0 ? setTab('all') : navigate('/catalog')
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {visibleProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              wishlisted
              onToggleWishlist={handleToggle}
              onClick={() => navigate(`/products/${product.id}`)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
