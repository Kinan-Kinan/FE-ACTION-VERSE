import { useNavigate } from 'react-router-dom'
import { Heart, Trash2 } from 'lucide-react'
import { Button, EmptyState, ProductCard } from '../components/index.js'
import { useProductStore } from '../store/productStore.js'
import { useWishlistStore } from '../store/wishlistStore.js'
import { useToastStore } from '../store/toastStore.js'

/**
 * Halaman Daftar Wishlist ActionVerse
 * Menampilkan semua figur yang disimpan ke wishlist dengan stok live.
 */
export default function Wishlist() {
  const navigate = useNavigate()
  const products = useProductStore((s) => s.products)
  const { ids, toggle, clear } = useWishlistStore()
  const pushToast = useToastStore((s) => s.push)

  const savedProducts = products.filter((p) => ids.includes(p.id))

  const handleToggle = (product) => {
    const added = toggle(product.id)
    pushToast({
      variant: added ? 'success' : 'info',
      title: added ? 'Ditambahkan ke Wishlist' : 'Dihapus dari Wishlist',
      message: product.name,
    })
  }

  return (
    <div className="mx-auto max-w-container-max px-4 py-6 sm:px-6 sm:py-section-y">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-h1 font-bold text-ink-base">My Wishlist</h1>
          <p className="mt-1 text-body-sm text-ink-muted">
            <span className="tabular-nums font-semibold text-ink-base">{savedProducts.length}</span>{' '}
            {savedProducts.length === 1 ? 'item' : 'items'} saved for your collection.
          </p>
        </div>
        {savedProducts.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              clear()
              pushToast({ variant: 'info', title: 'Wishlist dikosongkan' })
            }}
          >
            <Trash2 className="h-4 w-4" /> Clear Wishlist
          </Button>
        )}
      </div>

      {savedProducts.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Wishlist kamu masih kosong"
          description="Klik ikon hati pada action figure favoritmu di Beranda atau Katalog untuk menyimpannya di sini."
          actionLabel="Explore Catalog"
          onAction={() => navigate('/catalog')}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {savedProducts.map((product) => (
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
