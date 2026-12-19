import { Search } from 'lucide-react'
import Button from './Button.jsx'

/**
 * Komponen EmptyState ActionVerse — mengikuti 114017.png & 114501.png
 */
export default function EmptyState({
  icon: Icon = Search,
  title = 'No figures found',
  description = 'Try another search or clear your filters.',
  actionLabel = '',
  onAction,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-av-lg border border-surface-border-soft bg-surface-white px-6 py-12 text-center shadow-av-card ${className}`}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-av-pill bg-surface-soft text-brand-rose">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-3 text-h3 font-bold text-ink-base">{title}</h3>
      {description && (
        <p className="mt-1 max-w-md text-body-sm text-ink-muted">{description}</p>
      )}
      {actionLabel && onAction && (
        <Button variant="primary" onClick={onAction} className="mt-5">
          {actionLabel}
        </Button>
      )}
    </div>
  )
}
