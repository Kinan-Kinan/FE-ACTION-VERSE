import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'

/**
 * Komponen Toast ActionVerse (Perkiraan — tidak ditemukan frame Toast di screenshot /design yang diperiksa;
 * styling diselaraskan dengan token warna, radius, dan shadow ActionVerse).
 * Varian: success | error | warning | info
 */
const TOAST_STYLES = {
  success: {
    icon: CheckCircle2,
    iconBg: 'bg-status-delivered-bg text-status-delivered-text',
    border: 'border-status-delivered-bg',
  },
  error: {
    icon: AlertCircle,
    iconBg: 'bg-status-cancelled-bg text-status-cancelled-text',
    border: 'border-status-cancelled-bg',
  },
  warning: {
    icon: AlertTriangle,
    iconBg: 'bg-status-pending-bg text-status-pending-text',
    border: 'border-status-pending-bg',
  },
  info: {
    icon: Info,
    iconBg: 'bg-status-shipped-bg text-status-shipped-text',
    border: 'border-surface-border',
  },
}

export default function Toast({
  variant = 'info',
  title,
  message,
  onClose,
  className = '',
}) {
  const style = TOAST_STYLES[variant] || TOAST_STYLES.info
  const Icon = style.icon

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={[
        'flex w-full max-w-sm items-start gap-3 rounded-av-lg border bg-surface-white p-3.5 shadow-av-card-hover',
        style.border,
        className,
      ].join(' ')}
    >
      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-av-pill ${style.iconBg}`}>
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        {title && <p className="text-body-sm font-semibold text-ink-plum">{title}</p>}
        {message && <p className={`text-caption text-ink-muted ${title ? 'mt-0.5' : ''}`}>{message}</p>}
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup notifikasi"
          className="rounded-av-xs p-1 text-ink-placeholder transition hover:bg-surface-soft hover:text-brand-rose focus-visible:outline-none focus-visible:shadow-av-focus"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}

export function ToastContainer({ toasts = [], onDismiss }) {
  if (!toasts.length) return null
  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex w-[calc(100%-2.5rem)] max-w-sm flex-col gap-2.5"
    >
      {toasts.map((t) => (
        <Toast
          key={t.id}
          variant={t.variant}
          title={t.title}
          message={t.message}
          onClose={() => onDismiss?.(t.id)}
        />
      ))}
    </div>
  )
}
