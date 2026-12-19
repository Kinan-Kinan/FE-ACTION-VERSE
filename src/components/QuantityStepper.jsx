import { Minus, Plus } from 'lucide-react'

/**
 * Komponen QuantityStepper ActionVerse — mengikuti 08 Shopping cart · Stock limit (114310.png)
 * Menampilkan tombol minus/plus kotak ber-border, angka tabular-nums, dan peringatan stok penuh (#9B612F).
 */
export default function QuantityStepper({
  value = 1,
  min = 1,
  max = 99,
  disabled = false,
  onChange,
  showStockWarning = true,
  className = '',
}) {
  const canDecrement = !disabled && value > min
  const canIncrement = !disabled && value < max
  const isAtMax = value >= max

  const handleDecrement = () => {
    if (canDecrement && onChange) onChange(value - 1)
  }

  const handleIncrement = () => {
    if (canIncrement && onChange) onChange(value + 1)
  }

  const btnBase =
    'flex h-9 w-9 items-center justify-center rounded-av-sm border border-surface-border bg-surface-white text-brand-rose-outline transition duration-150 ' +
    'hover:border-brand-pink hover:bg-surface-soft ' +
    'focus-visible:outline-none focus-visible:border-brand-focus-ring focus-visible:shadow-av-focus ' +
    'active:bg-surface-pill ' +
    'disabled:cursor-not-allowed disabled:border-surface-border-soft disabled:bg-admin-stripe disabled:text-ink-placeholder disabled:opacity-60'

  return (
    <div className={`inline-flex flex-col items-start gap-1.5 ${className}`}>
      <div className="inline-flex items-center gap-3">
        <button
          type="button"
          aria-label="Kurangi kuantitas"
          disabled={!canDecrement}
          onClick={handleDecrement}
          className={btnBase}
        >
          <Minus className="h-4 w-4" />
        </button>
        <span
          className="min-w-[2rem] text-center tabular-nums text-body-sm font-semibold text-ink-base"
          aria-live="polite"
        >
          {value}
        </span>
        <button
          type="button"
          aria-label="Tambah kuantitas"
          disabled={!canIncrement}
          onClick={handleIncrement}
          className={btnBase}
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
      {showStockWarning && isAtMax && !disabled && (
        <span className="text-caption font-semibold text-status-warning-text">
          Max stock reached!
        </span>
      )}
    </div>
  )
}
