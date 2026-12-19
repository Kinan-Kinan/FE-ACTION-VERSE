/**
 * Komponen CategoryChip ActionVerse — mengikuti 04 Home (112715.png)
 * Lingkaran gradasi pink lembut dengan monogram 2 huruf (ME, AN, HE, KA) dan label kategori di bawah.
 */
export default function CategoryChip({
  code,
  label,
  active = false,
  disabled = false,
  onClick,
  className = '',
}) {
  const monogram = code || (label ? label.slice(0, 2).toUpperCase() : 'AV')

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={active}
      className={[
        'group inline-flex flex-col items-center gap-2.5 rounded-av-lg p-2 transition duration-150',
        'focus-visible:outline-none focus-visible:shadow-av-focus',
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span
        className={[
          'flex h-20 w-20 items-center justify-center rounded-av-pill bg-category-circle-bg text-h2 font-bold text-ink-plum transition duration-150',
          active
            ? 'border-2 border-brand-pink shadow-av-card-hover scale-[1.03]'
            : 'border border-surface-border-soft group-hover:border-brand-focus-ring group-hover:shadow-av-card',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {monogram}
      </span>
      <span
        className={[
          'text-caption font-semibold transition-colors',
          active ? 'text-brand-rose' : 'text-ink-base group-hover:text-brand-plum',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {label}
      </span>
    </button>
  )
}
