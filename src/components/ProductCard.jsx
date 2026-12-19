import { Heart } from 'lucide-react'
import { formatRupiah } from '../lib/format.js'

/**
 * Komponen ProductCard ActionVerse — mengikuti 113842.png & 112715.png
 * Menampilkan gambar/placeholder gradasi pink, ikon hati wishlist, nama, rating & ulasan, harga Rp.
 * Prop forceState ('default'|'hover'|'focus'|'active') hanya untuk preview /styleguide.
 */
const FORCED_CARD_STATES = {
  hover: 'border-surface-border shadow-av-card-hover',
  focus: 'border-2 border-brand-focus-ring shadow-av-focus',
  active: 'border-brand-rose shadow-av-card',
}

export default function ProductCard({
  product = {},
  wishlisted = false,
  disabled = false,
  forceState = null,
  onToggleWishlist,
  onClick,
  className = '',
}) {
  const {
    name = 'Phainon - Eternal Edition Statue',
    image = '',
    rating = 4.9,
    reviewCount = 9999,
    price = 1250000,
    stock,
  } = product

  const outOfStock = stock === 0
  const formattedReviews = Number(reviewCount).toLocaleString('en-US')

  const stateClasses = forceState
    ? FORCED_CARD_STATES[forceState] || 'border-surface-border-soft shadow-av-card'
    : 'border-surface-border-soft shadow-av-card hover:border-surface-border hover:shadow-av-card-hover focus-within:border-brand-focus-ring focus-within:shadow-av-focus active:border-brand-rose'

  return (
    <article
      className={[
        'group relative flex flex-col rounded-av-lg border bg-surface-white p-3 transition duration-150',
        stateClasses,
        disabled ? 'pointer-events-none opacity-55' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Thumbnail / Placeholder */}
      <div
        role={onClick ? 'button' : undefined}
        tabIndex={onClick && !disabled ? 0 : undefined}
        onClick={onClick}
        onKeyDown={(e) => {
          if (onClick && !disabled && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault()
            onClick()
          }
        }}
        className={`relative aspect-[4/3] w-full overflow-hidden rounded-av-md bg-product-placeholder-bg ${
          onClick ? 'cursor-pointer focus-visible:outline-none focus-visible:shadow-av-focus' : ''
        }`}
      >
        {image ? (
          <img
            src={image}
            alt={name}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center px-3 text-center">
            <span className="text-caption font-bold tracking-wider text-brand-plum/75">
              ACTIONVERSE
            </span>
            <span className="mt-1 text-micro font-normal tracking-wide text-brand-muted/80">
              COLLECTIBLE / FIGURE
            </span>
          </div>
        )}

        {outOfStock && (
          <span className="absolute left-2.5 top-2.5 rounded-av-pill bg-admin-pill-dark px-2.5 py-1 text-micro font-semibold text-white">
            Out of Stock
          </span>
        )}

        {/* Wishlist Heart Button */}
        <button
          type="button"
          disabled={disabled}
          aria-pressed={wishlisted}
          aria-label={wishlisted ? 'Hapus dari wishlist' : 'Tambah ke wishlist'}
          onClick={(e) => {
            e.stopPropagation()
            if (onToggleWishlist) onToggleWishlist(product)
          }}
          className={[
            'absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-av-pill transition duration-150',
            'focus-visible:outline-none focus-visible:shadow-av-focus',
            wishlisted
              ? 'bg-surface-white text-brand-pink shadow-av-card'
              : 'bg-surface-white/60 text-brand-plum/80 hover:bg-surface-white hover:text-brand-pink',
          ].join(' ')}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-brand-pink text-brand-pink' : ''}`} />
        </button>
      </div>

      {/* Product Info */}
      <div
        onClick={onClick}
        className={`mt-3 flex flex-1 flex-col ${onClick ? 'cursor-pointer' : ''}`}
      >
        <h3 className="line-clamp-1 text-body-sm font-semibold text-ink-base transition-colors group-hover:text-brand-plum">
          {name}
        </h3>
        <p className="mt-1 flex items-center gap-1 text-caption text-ink-muted">
          <span className="text-ink-muted" aria-hidden="true">★</span>
          <span className="tabular-nums font-medium">{Number(rating).toFixed(1)}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{formattedReviews} reviews</span>
        </p>
        <p className="mt-2 tabular-nums text-body-sm font-bold text-brand-rose">
          {formatRupiah(price)}
        </p>
      </div>
    </article>
  )
}
