/**
 * Komponen Skeleton ActionVerse — mengikuti 05 Search result · Loading (114009.png)
 * Menggunakan keyframes shimmer .av-skeleton di src/index.css.
 */
export function Skeleton({ className = '', rounded = 'rounded-av-sm' }) {
  return <div aria-hidden="true" className={`av-skeleton ${rounded} ${className}`} />
}

export function ProductCardSkeleton({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-av-lg border border-surface-border-soft bg-surface-white p-3 shadow-av-card ${className}`}
    >
      <Skeleton rounded="rounded-av-md" className="aspect-[4/3] w-full" />
      <Skeleton rounded="rounded-av-pill" className="mt-3 h-3.5 w-3/4" />
      <Skeleton rounded="rounded-av-pill" className="mt-2 h-3 w-1/2" />
      <Skeleton rounded="rounded-av-pill" className="mt-2.5 h-3.5 w-1/3" />
    </div>
  )
}

export function ProductGridSkeleton({ count = 4, label = 'Loading search...', className = '' }) {
  return (
    <div role="status" aria-live="polite" className={className}>
      {label && <p className="mb-3 text-caption font-medium text-ink-muted">{label}</p>}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: count }).map((_, idx) => (
          <ProductCardSkeleton key={idx} />
        ))}
      </div>
      <span className="sr-only">Memuat data produk...</span>
    </div>
  )
}

export default Skeleton
