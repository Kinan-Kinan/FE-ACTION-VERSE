import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bell, Clock, Package } from 'lucide-react'
import { Button, EmptyState } from '../components/index.js'
import { useNotificationStore } from '../store/notificationStore.js'
import { useToastStore } from '../store/toastStore.js'

/**
 * Halaman Notifications — mengikuti Customer web / 11 Notifications (122142.png)
 */
export default function Notifications() {
  const navigate = useNavigate()
  const { notifications, markAsRead, markAllAsRead } = useNotificationStore()
  const pushToast = useToastStore((s) => s.push)
  const [filter, setFilter] = useState('all')

  const unreadTotal = notifications.filter((n) => !n.read).length
  const visible =
    filter === 'unread' ? notifications.filter((n) => !n.read) : notifications

  const handleMarkAll = () => {
    markAllAsRead()
    pushToast({
      variant: 'success',
      title: 'Semua notifikasi ditandai dibaca',
    })
  }

  const handleTrack = (notif) => {
    markAsRead(notif.id)
    if (notif.orderId) {
      navigate(`/profile/orders/${notif.orderId}`)
    } else {
      navigate('/profile/orders')
    }
  }

  return (
    <div className="mx-auto max-w-container-max px-4 py-6 sm:px-6 sm:py-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-5 text-caption text-ink-muted">
        <Link to="/" className="hover:text-brand-rose">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-brand-plum">Notifications</span>
      </nav>

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-h1 font-bold text-ink-base">Notifications</h1>
          <p className="mt-1 text-body-sm text-ink-muted">
            Updates about your orders.
          </p>
        </div>

        <button
          type="button"
          disabled={unreadTotal === 0}
          onClick={handleMarkAll}
          className="text-caption font-semibold text-brand-rose transition hover:underline disabled:cursor-not-allowed disabled:opacity-45"
        >
          Mark all as read
        </button>
      </div>

      {/* Filter Pills */}
      <div className="mt-5 flex items-center gap-2.5">
        <button
          type="button"
          aria-pressed={filter === 'all'}
          onClick={() => setFilter('all')}
          className={[
            'rounded-av-sm px-4 py-2 text-caption font-semibold transition',
            'focus-visible:outline-none focus-visible:shadow-av-focus',
            filter === 'all'
              ? 'bg-brand-pink-active text-white shadow-av-card'
              : 'bg-surface-pill text-brand-rose hover:bg-surface-blush',
          ].join(' ')}
        >
          All
        </button>
        <button
          type="button"
          aria-pressed={filter === 'unread'}
          onClick={() => setFilter('unread')}
          className={[
            'rounded-av-sm px-4 py-2 text-caption font-semibold transition',
            'focus-visible:outline-none focus-visible:shadow-av-focus',
            filter === 'unread'
              ? 'bg-brand-pink-active text-white shadow-av-card'
              : 'bg-surface-pill text-brand-rose hover:bg-surface-blush',
          ].join(' ')}
        >
          Unread{unreadTotal > 0 ? ` (${unreadTotal})` : ''}
        </button>
      </div>

      {/* List */}
      <div className="mt-5 space-y-3.5">
        {visible.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="Tidak ada notifikasi belum dibaca"
            description="Semua pembaruan pesananmu sudah dibaca."
            actionLabel="Lihat Semua"
            onAction={() => setFilter('all')}
          />
        ) : (
          visible.map((notif) => (
            <article
              key={notif.id}
              onClick={() => !notif.read && markAsRead(notif.id)}
              className={[
                'flex flex-col justify-between gap-4 rounded-av-lg border bg-surface-white p-4 shadow-av-card transition sm:flex-row sm:items-center sm:p-5',
                notif.read
                  ? 'border-surface-border-soft'
                  : 'border-brand-focus-ring/80',
              ].join(' ')}
            >
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-av-md bg-surface-pill text-brand-rose">
                  <Package className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-body-sm font-bold text-ink-base">
                    {notif.title}
                  </h2>
                  <p className="mt-0.5 text-caption text-ink-muted">
                    {notif.message}
                  </p>
                  <p className="mt-1.5 inline-flex items-center gap-1 text-micro font-normal text-ink-placeholder">
                    <Clock className="h-3 w-3" /> {notif.timeLabel}
                  </p>
                </div>
              </div>

              <div className="shrink-0">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleTrack(notif)
                  }}
                >
                  Track Order
                </Button>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  )
}
