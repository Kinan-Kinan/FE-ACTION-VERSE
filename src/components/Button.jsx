/**
 * Komponen Button ActionVerse — mengikuti ACTIONVERSE · Web components (113842.png)
 * Varian: primary | outline | outlinePurple | ghost | admin | adminCoral | filter
 * Ukuran: sm | md | lg
 * Catatan: prop forceState ('default'|'hover'|'focus'|'active') hanya untuk preview /styleguide.
 */
const VARIANT_CLASSES = {
  primary:
    'bg-brand-gradient text-white shadow-av-button ' +
    'hover:bg-brand-gradient-hover ' +
    'focus-visible:outline-none focus-visible:shadow-av-focus ' +
    'active:bg-brand-gradient-active active:shadow-none',
  outline:
    'border border-surface-border bg-surface-white text-brand-rose-outline ' +
    'hover:border-brand-pink hover:bg-surface-soft ' +
    'focus-visible:outline-none focus-visible:border-brand-focus-ring focus-visible:shadow-av-focus ' +
    'active:bg-surface-pill',
  outlinePurple:
    'border border-brand-purple bg-surface-white text-brand-purple ' +
    'hover:bg-surface-soft ' +
    'focus-visible:outline-none focus-visible:shadow-av-focus ' +
    'active:bg-surface-pill',
  ghost:
    'bg-transparent text-brand-rose-outline ' +
    'hover:bg-surface-soft hover:text-brand-plum ' +
    'focus-visible:outline-none focus-visible:shadow-av-focus ' +
    'active:bg-surface-pill',
  admin:
    'bg-admin-active text-white ' +
    'hover:brightness-95 ' +
    'focus-visible:outline-none focus-visible:shadow-av-focus ' +
    'active:brightness-90',
  adminCoral:
    'bg-admin-coral text-white ' +
    'hover:brightness-95 ' +
    'focus-visible:outline-none focus-visible:shadow-av-focus ' +
    'active:brightness-90',
  filter:
    'border border-surface-border-soft bg-surface-pill text-brand-rose ' +
    'hover:border-brand-pink hover:bg-surface-blush ' +
    'focus-visible:outline-none focus-visible:shadow-av-focus ' +
    'active:border-brand-rose',
}

const FORCED_STATE_CLASSES = {
  primary: {
    hover: '!bg-brand-gradient-hover',
    focus: '!bg-brand-gradient !shadow-av-focus',
    active: '!bg-brand-gradient-active !shadow-none',
  },
  outline: {
    hover: '!border-brand-pink !bg-surface-soft',
    focus: '!border-brand-focus-ring !shadow-av-focus',
    active: '!bg-surface-pill',
  },
  outlinePurple: {
    hover: '!bg-surface-soft',
    focus: '!shadow-av-focus',
    active: '!bg-surface-pill',
  },
}

const SIZE_CLASSES = {
  sm: 'px-4 py-1.5 text-caption font-semibold',
  md: 'px-6 py-2.5 text-body-sm font-semibold',
  lg: 'px-8 py-3 text-body font-semibold',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  pill = false,
  fullWidth = false,
  disabled = false,
  type = 'button',
  forceState = null,
  className = '',
  ...props
}) {
  const radiusClass = pill || variant === 'adminCoral' ? 'rounded-av-pill' : 'rounded-av-sm'
  const forcedClass = forceState ? FORCED_STATE_CLASSES[variant]?.[forceState] || '' : ''

  return (
    <button
      type={type}
      disabled={disabled}
      className={[
        'inline-flex items-center justify-center gap-2 transition duration-150 select-none',
        radiusClass,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        forcedClass,
        fullWidth ? 'w-full' : '',
        disabled ? 'cursor-not-allowed opacity-50 shadow-none pointer-events-none' : 'cursor-pointer',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </button>
  )
}
