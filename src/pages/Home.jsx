import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Button, CategoryChip, EmptyState, ProductCard } from '../components/index.js'
import { CATEGORIES } from '../data/categories.js'
import { useProductStore } from '../store/productStore.js'
import { useAuthStore } from '../store/authStore.js'
import { useWishlistStore } from '../store/wishlistStore.js'
import { useToastStore } from '../store/toastStore.js'

/**
 * Halaman Beranda ActionVerse — mengikuti 04 Home (112715.png)
 * Urutan section: Hero Banner -> Explore your universe (4 kategori) -> Featured Products.
 */
export default function Home() {
  const navigate = useNavigate()
  const products = useProductStore((s) => s.products)
  const categories = useProductStore((s) => s.categories)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const { ids: wishlistIds, toggle: toggleWishlist } = useWishlistStore()
  const pushToast = useToastStore((s) => s.push)

  const featuredProducts = products
    .filter((p) => p.isActive !== false && p.featured)
    .slice(0, 8)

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

  return (
    <div className="mx-auto max-w-container-max space-y-10 px-4 py-6 sm:px-6 sm:py-section-y">
      {/* 1. Hero Banner */}
      <section className="overflow-hidden rounded-av-xl bg-hero-banner-bg p-6 sm:p-10 lg:p-12 shadow-av-card">
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="text-micro font-bold uppercase tracking-widest text-brand-rose">
              The next chapter of your collection
            </p>
            <h1 className="mt-3 text-h1 font-bold leading-tight text-ink-plum sm:text-hero lg:text-display">
              New Arrivals!
              <br />
              Up to 50% Off
            </h1>
            <p className="mt-3 max-w-md text-body-sm text-ink-muted sm:text-body">
              Big characters. Even bigger deals.
              <br />
              Temukan collectible favoritmu hari ini.
            </p>
            <div className="mt-6">
              <Button
                variant="primary"
                size="md"
                onClick={() => navigate('/catalog?sort=newest')}
              >
                Shop New Arrivals
              </Button>
            </div>
          </div>

          <div className="md:col-span-5">
            <div className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-av-lg border border-white/70 bg-product-placeholder-bg p-6 text-center shadow-av-card">
              <span className="text-body-sm font-bold tracking-widest text-ink-plum/85">
                ACTIONVERSE
              </span>
              <span className="mt-2 text-micro font-normal tracking-wider text-ink-muted">
                FIGURE / STATUE
              </span>
              <span className="mt-3 rounded-av-pill bg-white/55 px-3 py-1 text-micro font-semibold tracking-wider text-brand-plum">
                NEW SEASON / 2026
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Explore your universe (4 Kategori) */}
      <section aria-labelledby="categories-heading">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 id="categories-heading" className="text-h2 font-bold text-ink-base">
            Explore your universe
          </h2>
          <Link
            to="/catalog"
            className="inline-flex items-center gap-1 text-caption font-semibold text-brand-rose transition hover:text-brand-plum"
          >
            All Categories <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 justify-items-center gap-4 sm:grid-cols-4 sm:gap-6">
          {(categories.length ? categories : CATEGORIES).map((cat) => (
            <CategoryChip
              key={cat.id}
              code={cat.code}
              label={cat.name}
              onClick={() => navigate(`/catalog?category=${encodeURIComponent(cat.name)}`)}
            />
          ))}
        </div>
      </section>

      {/* 3. Featured Products */}
      <section aria-labelledby="featured-heading">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 id="featured-heading" className="text-h2 font-bold text-ink-base">
            Featured
          </h2>
          <Link
            to="/catalog"
            className="inline-flex items-center gap-1 text-caption font-semibold text-brand-rose transition hover:text-brand-plum"
          >
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {featuredProducts.length === 0 ? (
          <EmptyState
            title="Belum ada produk unggulan"
            description="Tambahkan atau aktifkan produk featured melalui panel Admin."
            actionLabel="Lihat Katalog"
            onAction={() => navigate('/catalog')}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                wishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={handleToggleWishlist}
                onClick={() => navigate(`/products/${product.id}`)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
