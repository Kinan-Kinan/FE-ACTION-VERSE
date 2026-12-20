import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { User, X } from 'lucide-react'
import { Button } from '../components/index.js'
import { useAuthStore } from '../store/authStore.js'
import { useToastStore } from '../store/toastStore.js'

const PROFILE_MENU = [
  { to: '/profile', label: 'Profile', end: true },
  { to: '/profile/orders', label: 'Order History', end: false },
  { to: '/profile/custom-requests', label: 'Request Custom Figure', end: false },
  { to: '/profile/addresses', label: 'Alamat Pengiriman', end: true },
  { to: '/profile/payments', label: 'Metode Pembayaran', end: true },
  { to: '/profile/security', label: 'Keamanan', end: true },
  { to: '/profile/support', label: 'Help & Support', end: true },
]

function getBreadcrumbLabel(pathname) {
  if (pathname.startsWith('/profile/orders/')) return { parent: 'Order History', parentTo: '/profile/orders', current: 'Order Detail' }
  if (pathname === '/profile/orders') return { current: 'Order History' }
  if (pathname === '/profile/custom-requests') return { current: 'Request Custom Figure' }
  if (pathname === '/profile/addresses') return { current: 'Alamat Pengiriman' }
  if (pathname === '/profile/payments') return { current: 'Metode Pembayaran' }
  if (pathname === '/profile/security') return { current: 'Keamanan' }
  if (pathname === '/profile/support') return { current: 'Help & Support' }
  return { current: 'Profile' }
}

/**
 * Layout sidebar untuk seluruh modul Profil Pelanggan — mengikuti 112914.png / 112925.png / 112934.png / 112940.png / 112951.png
 * Hanya menampilkan menu aktif (tidak ada dead button).
 */
export default function ProfileLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuthStore()
  const pushToast = useToastStore((s) => s.push)
  const [logoutModalOpen, setLogoutModalOpen] = useState(false)

  const crumb = getBreadcrumbLabel(location.pathname)

  const handleConfirmLogout = () => {
    logout()
    setLogoutModalOpen(false)
    pushToast({ variant: 'info', title: 'Berhasil keluar', message: 'Anda kembali ke mode tamu.' })
    navigate('/')
  }

  return (
    <div className="mx-auto max-w-container-max px-4 py-6 sm:px-6 sm:py-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-5 text-caption text-ink-muted">
        <Link to="/" className="hover:text-brand-rose">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link to="/profile" className="hover:text-brand-rose">
          My Account
        </Link>
        {crumb.parent && (
          <>
            <span className="mx-2">/</span>
            <Link to={crumb.parentTo} className="hover:text-brand-rose">
              {crumb.parent}
            </Link>
          </>
        )}
        <span className="mx-2">/</span>
        <span className="font-medium text-brand-plum">{crumb.current}</span>
      </nav>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <div className="rounded-av-lg border border-surface-border-soft bg-surface-white p-5 shadow-av-card lg:sticky lg:top-24">
            <div className="flex items-center gap-3 lg:flex-col lg:items-start lg:gap-0">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-av-pill bg-ink-base text-white">
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name || 'Avatar'}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-6 w-6" />
                )}
              </div>
              <div className="min-w-0 lg:mt-3">
                <p className="truncate text-body font-bold text-ink-base">
                  {user?.name || 'Customer'}
                </p>
                <p className="truncate text-caption text-ink-muted">
                  {user?.email}
                </p>
              </div>
            </div>

            <nav
              aria-label="Menu profil"
              className="mt-5 flex gap-1.5 overflow-x-auto border-t border-surface-border-soft pt-4 lg:flex-col lg:gap-1 lg:overflow-visible"
            >
              {PROFILE_MENU.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    [
                      'whitespace-nowrap rounded-av-sm px-2.5 py-2 text-body-sm transition',
                      'focus-visible:outline-none focus-visible:shadow-av-focus',
                      isActive
                        ? 'bg-surface-soft font-bold text-brand-rose lg:bg-transparent lg:px-0'
                        : 'font-medium text-ink-muted hover:bg-surface-soft hover:text-ink-base lg:hover:bg-transparent lg:px-0',
                    ].join(' ')
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <button
                type="button"
                onClick={() => setLogoutModalOpen(true)}
                className="whitespace-nowrap rounded-av-sm px-2.5 py-2 text-left text-body-sm font-medium text-ink-muted transition hover:bg-surface-soft hover:text-brand-rose lg:px-0 lg:hover:bg-transparent"
              >
                Logout
              </button>
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <div className="min-w-0 lg:col-span-9">
          <Outlet />
        </div>
      </div>

      {/* Logout Confirmation Modal — mengikuti 113842.png ("Leave your universe?") */}
      {logoutModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-modal-title"
          onClick={() => setLogoutModalOpen(false)}
        >
          <div
            className="relative w-full max-w-sm rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card-hover"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Tutup modal"
              onClick={() => setLogoutModalOpen(false)}
              className="absolute right-4 top-4 rounded-av-xs p-1 text-ink-placeholder hover:bg-surface-soft hover:text-brand-rose"
            >
              <X className="h-4 w-4" />
            </button>
            <h2 id="logout-modal-title" className="text-h3 font-bold text-ink-base">
              Leave your universe?
            </h2>
            <p className="mt-1.5 text-body-sm text-ink-muted">
              You can log in again anytime to find your collection.
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <Button variant="primary" fullWidth onClick={handleConfirmLogout}>
                Logout
              </Button>
              <Button variant="outline" fullWidth onClick={() => setLogoutModalOpen(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
