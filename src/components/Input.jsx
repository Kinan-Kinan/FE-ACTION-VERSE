/**
 * Komponen Input ActionVerse
 * Varian: default | search | adminLogin | adminSettings
 * Mendukung label, helperText, error, leftIcon, rightIcon, disabled, dan forceState ('focus') untuk preview.
 */
const VARIANT_CLASSES = {
  default:
    'rounded-av-sm border border-surface-border bg-surface-white px-4 py-2.5 text-body-sm text-ink-base ' +
    'placeholder:text-ink-placeholder ' +
    'hover:border-brand-focus-ring ' +
    'focus:border-brand-focus-ring focus:outline-none focus:shadow-av-focus',
  search:
    'rounded-av-sm border border-surface-border-soft bg-surface-white px-4 py-2.5 text-body-sm text-ink-base ' +
    'placeholder:text-ink-placeholder ' +
    'hover:border-surface-border ' +
    'focus:border-brand-focus-ring focus:outline-none focus:shadow-av-focus',
  adminLogin:
    'rounded-av-pill border border-transparent bg-surface-white px-5 py-2.5 text-body-sm text-ink-base ' +
    'placeholder:text-ink-placeholder shadow-av-input-login ' +
    'focus:border-admin-forgot focus:outline-none focus:shadow-av-focus',
  adminSettings:
    'rounded-av-xs border border-admin-input-border bg-surface-white px-3.5 py-2 text-body-sm text-ink-base ' +
    'placeholder:text-ink-placeholder ' +
    'focus:border-admin-active focus:outline-none focus:shadow-av-focus',
}

export default function Input({
  id,
  label,
  error,
  helperText,
  variant = 'default',
  leftIcon: LeftIcon = null,
  rightIcon: RightIcon = null,
  disabled = false,
  forceState = null,
  className = '',
  wrapperClassName = '',
  ...props
}) {
  const inputId = id || (label ? `input-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined)
  const isForcedFocus = forceState === 'focus'

  return (
    <div className={`w-full ${wrapperClassName}`}>
      {label && (
        <label
          htmlFor={inputId}
          className={`mb-1.5 block text-body-sm font-medium ${
            variant === 'adminSettings' ? 'text-admin-coral' : 'text-ink-plum'
          }`}
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {LeftIcon && (
          <LeftIcon className="pointer-events-none absolute left-3.5 h-4 w-4 text-ink-placeholder" />
        )}
        <input
          id={inputId}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          className={[
            'w-full transition duration-150',
            VARIANT_CLASSES[variant] || VARIANT_CLASSES.default,
            LeftIcon ? 'pl-10' : '',
            RightIcon ? 'pr-10' : '',
            error ? '!border-status-cancelled-text focus:!shadow-none' : '',
            isForcedFocus ? '!border-brand-focus-ring !shadow-av-focus' : '',
            disabled ? 'cursor-not-allowed bg-admin-stripe opacity-60' : '',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          {...props}
        />
        {RightIcon && (
          <span className="absolute right-3.5 flex items-center text-ink-muted">
            <RightIcon className="h-4 w-4" />
          </span>
        )}
      </div>
      {error ? (
        <p className="mt-1 text-caption font-medium text-status-cancelled-text">{error}</p>
      ) : (
        helperText && <p className="mt-1 text-caption text-ink-muted">{helperText}</p>
      )}
    </div>
  )
}
