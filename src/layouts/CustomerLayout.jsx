import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { X } from 'lucide-react'
import { Footer, Navbar, ToastContainer } from '../components/index.js'
import { useAuthStore } from '../store/authStore.js'
import { useCartStore } from '../store/cartStore.js'
import { useNotificationStore } from '../store/notificationStore.js'
import { useToastStore } from '../store/toastStore.js'

/**
 * Layout utama Customer Web (Navbar + Konten + Footer + Toast + Account Quick Menu).
 */
export default function CustomerLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  const { user, isAuthenticated, logout } = useAuthStore()
  const cartItems = useCartStore((s) => s.items)
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)
  const unreadNotifications = useNotificationStore((s) =>
    s.notifications.filter((n) => !n.read).length,
  )
  const { toasts, push: pushToast, dismiss } = useToastStore()

  const [accountModalOpen, setAccountModalOpen] = useState(false)

  const currentSearch = location.pathname === '/catalog' ? searchParams.get('q') || '' : ''
  const [navSearch, setNavSearch] = useState(currentSearch)

  useEffect(() => {
    setNavSearch(location.pathname === '/catalog' ? searchParams.get('q') || '' : '')
  }, [location.pathname, searchParams])

  const handleSearchSubmit = (query) => {
    const trimmed = query.trim()
    const params = new URLSearchParams()
    if (trimmed) params.set('q', trimmed)
    navigate(`/catalog${params.toString() ? `?${params.toString()}` : ''}`)
  }

  const handleLogout = () => {
    logout()
    setAccountModalOpen(false)
    pushToast({
      variant: 'info',
      title: 'Berhasil keluar',
      message: 'Anda kembali ke mode tamu.',
    })
    if (['/cart', '/checkout', '/profile'].some((p) => location.pathname.startsWith(p))) {
      navigate('/')
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-customer-canvas-bg text-ink-base">
      <Navbar
        isAuthenticated={isAuthenticated}
        cartCount={cartCount}
        unreadNotifications={unreadNotifications}
        activePath={location.pathname}
        searchValue={navSearch}
        onSearchChange={setNavSearch}
        onSearchSubmit={handleSearchSubmit}
        onLoginClick={() => navigate('/login')}
        onSignUpClick={() => navigate('/register')}
        onNotificationsClick={() => navigate('/notifications')}
        onProfileClick={() => setAccountModalOpen(true)}
      />

      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />

      <ToastContainer toasts={toasts} onDismiss={dismiss} />

      {/* Account Quick Menu Modal (mengikuti 113756.png) */}
      {accountModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="account-modal-title"
          onClick={() => setAccountModalOpen(false)}
        >
          <div
            className="relative w-full max-w-xs rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card-hover"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Tutup menu akun"
              onClick={() => setAccountModalOpen(false)}
              className="absolute right-4 top-4 rounded-av-xs p-1 text-ink-placeholder transition hover:bg-surface-soft hover:text-brand-rose"
            >
              <X className="h-4 w-4" />
            </button>
            <h2 id="account-modal-title" className="text-h3 font-bold text-ink-plum">
              My Account
            </h2>
            <p className="mt-1 text-body-sm font-medium text-ink-muted">{user?.name || 'Customer'}</p>
            <p className="text-caption text-ink-placeholder">{user?.email}</p>
            <div className="mt-4 flex flex-col items-start gap-2.5 border-t border-surface-border-soft pt-4">
              <button
                type="button"
                onClick={() => {
                  setAccountModalOpen(false)
                  navigate('/profile')
                }}
                className="text-body-sm font-semibold text-brand-rose hover:underline"
              >
                Profile
              </button>
              <button
                type="button"
                onClick={() => {
                  setAccountModalOpen(false)
                  navigate('/profile/orders')
                }}
                className="text-body-sm font-semibold text-brand-rose hover:underline"
              >
                Order History
              </button>
              <button
                type="button"
                onClick={() => {
                  setAccountModalOpen(false)
                  navigate('/wishlist')
                }}
                className="text-body-sm font-semibold text-brand-rose hover:underline"
              >
                Wishlist
              </button>
              <button
                type="button"
                onClick={() => {
                  setAccountModalOpen(false)
                  navigate('/cart')
                }}
                className="text-body-sm font-semibold text-brand-rose hover:underline"
              >
                Shopping Cart
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="text-body-sm font-semibold text-ink-muted hover:text-brand-rose hover:underline"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
