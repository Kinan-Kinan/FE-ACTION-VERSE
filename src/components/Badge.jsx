/**
 * Komponen Badge / Status Pill ActionVerse
 * Mengikuti warna status terukur dari 113842.png, 114449.png, 114455.png, 114319.png, 111800.png.
 */
const BADGE_VARIANTS = {
  delivered: 'bg-status-delivered-bg text-status-delivered-text',
  deliveredSoft: 'bg-status-delivered-soft-bg text-status-delivered-soft-text',
  shipped: 'bg-status-shipped-bg text-status-shipped-text',
  pending: 'bg-status-pending-bg text-status-pending-text',
  processing: 'bg-status-processing-bg text-status-processing-text',
  cancelled: 'bg-status-cancelled-bg text-status-cancelled-text',
  inStock: 'bg-admin-pill text-ink-base',
  outOfStock: 'bg-admin-pill-dark text-white',
  filter: 'bg-surface-pill text-brand-rose hover:bg-surface-blush',
  filterActive: 'border border-admin-active bg-surface-white text-admin-active',
}

export default function Badge({
  children,
  variant = 'delivered',
  uppercase = false,
  className = '',
  ...props
}) {
  return (
    <span
      className={[
        'inline-flex items-center justify-center rounded-av-pill px-3 py-1 text-micro font-semibold leading-none whitespace-nowrap transition',
        uppercase ? 'uppercase tracking-wide' : '',
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.delivered,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </span>
  )
}
