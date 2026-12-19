import { AlertTriangle } from 'lucide-react'
import Button from './Button.jsx'

/**
 * Komponen ErrorState ActionVerse — mengikuti 05 Search result · Error (114024.png)
 */
export default function ErrorState({
  icon: Icon = AlertTriangle,
  title = "Couldn't load data",
  description = 'Something went wrong. Please try again.',
  actionLabel = 'Try Again',
  onRetry,
  className = '',
}) {
  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center rounded-av-lg border border-surface-border-soft bg-surface-white px-6 py-12 text-center shadow-av-card ${className}`}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-av-pill bg-status-cancelled-bg text-brand-rose">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-3 text-h3 font-bold text-ink-base">{title}</h3>
      {description && (
        <p className="mt-1 max-w-md text-body-sm text-ink-muted">{description}</p>
      )}
      {actionLabel && onRetry && (
        <Button variant="primary" onClick={onRetry} className="mt-5">
          {actionLabel}
        </Button>
      )}
    </div>
  )
}
