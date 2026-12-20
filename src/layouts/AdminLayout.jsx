import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutGrid,
  LogOut,
  Megaphone,
  Menu,
  MessageCircle,
  Settings,
  ShoppingCart,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react'
import { ActionVerseMark, ToastContainer } from '../components/index.js'
import { useAuthStore } from '../store/authStore.js'
import { useToastStore } from '../store/toastStore.js'

const ADMIN_MENU = [
  { to: '/admin', label: 'Dashboard', icon: LayoutGrid, end: true },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart, end: false },
  { to: '/admin/stocks', label: 'Stocks', icon: TrendingUp, end: false },
  { to: '/admin/promos', label: 'Promos', icon: Megaphone, end: false },
  { to: '/admin/custom-requests', label: 'Custom Requests', icon: Sparkles, end: false },
  { to: '/admin/customers', label: 'Customers', icon: MessageCircle, end: false },
  { to: '/admin/settings', label: 'Settings', icon: Settings, end: false },
]

/**
 * Layout Panel Admin — mengikuti screenshot Admin (111746.png, 111753.png, 111800.png, 111805.png, 111820.png, 111826.png)
 * Tombol aktif sidebar menggunakan magenta tegas #E11D74 (`bg-admin-active-prd`).
 */
export default function AdminLayout() {
  const navigate = useNavigate()
  const { adminUser, logoutAdmin } = useAuthStore()
  const { toasts, push: pushToast, dismiss } = useToastStore()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [logoutModalOpen, setLogoutModalOpen] = useState(false)

  const handleConfirmLogout = () => {
    logoutAdmin()
    setLogoutModalOpen(false)
    pushToast({ variant: 'info', title: 'Admin logged out', message: 'Sesi admin telah berakhir.' })
    navigate('/admin/login', { replace: true })
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-surface-white">
      {/* Logo Section */}
      <div className="flex h-36 flex-col items-center justify-center px-4">
        <Link to="/admin" onClick={() => setMobileMenuOpen(false)}>
          <ActionVerseMark size={48} />
        </Link>
      </div>

      {/* Pink Gradient Menu Container */}
      <nav
        aria-label="Admin Navigation"
        className="flex-1 rounded-tr-[18px] bg-admin-sidebar-bg px-0 py-4"
      >
        <div className="space-y-1">
          {ADMIN_MENU.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                [
                  'flex items-center gap-3.5 px-6 py-3 text-body-sm font-semibold transition-all duration-150',
                  'focus-visible:outline-none focus-visible:shadow-av-focus',
                  isActive
                    ? 'mr-2 rounded-r-av-md bg-admin-active-prd text-white shadow-sm'
                    : 'text-ink-pure hover:bg-white/40',
                ].join(' ')
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false)
              setLogoutModalOpen(true)
            }}
            className="flex w-full items-center gap-3.5 px-6 py-3 text-left text-body-sm font-semibold text-ink-pure transition hover:bg-white/40"
          >
            <LogOut className="h-5 w-5 shrink-0" />
            <span>Log Out</span>
          </button>
        </div>

        <div className="mt-8 border-t border-white/50 px-6 pt-4 text-caption text-ink-plum">
          <p className="font-semibold truncate">{adminUser?.name || 'Admin'}</p>
          <p className="text-[11px] truncate opacity-80">{adminUser?.email}</p>
          <Link
            to="/"
            className="mt-2 inline-block text-[11px] font-semibold text-admin-active-prd hover:underline"
          >
            ← View Storefront
          </Link>
        </div>
      </nav>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-admin-canvas-bg text-ink-pure">
      {/* Desktop Sidebar */}
      <aside className="hidden w-sidebar-admin shrink-0 shadow-sm lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Header + Drawer */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-admin-card-border/50 bg-surface-white/95 px-4 backdrop-blur lg:hidden">
          <button
            type="button"
            aria-label="Buka menu admin"
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-av-xs p-2 text-ink-pure hover:bg-surface-soft"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-body-sm font-bold text-ink-plum">ActionVerse Admin</span>
          <span className="w-9" />
        </header>

        <main className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">
          <Outlet />
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 h-full w-sidebar-admin max-w-[80vw] shadow-xl">
            <button
              type="button"
              aria-label="Tutup menu"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute right-2 top-2 rounded-av-xs p-1.5 text-ink-muted hover:bg-surface-soft"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Log Out Confirmation Modal — mengikuti 111826.png */}
      {logoutModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setLogoutModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-av-xl bg-surface-white px-8 py-10 text-center shadow-av-card-hover"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-av-pill bg-gradient-to-b from-surface-blush to-admin-coral text-white shadow-md">
              <LogOut className="h-8 w-8" />
            </div>
            <h2 className="mt-5 text-h2 font-bold text-ink-pure">
              Are You Sure
              <br />
              Want To Log Out?
            </h2>
            <div className="mt-6 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => setLogoutModalOpen(false)}
                className="min-w-[116px] rounded-av-pill bg-admin-coral px-6 py-2.5 text-body-sm font-semibold text-white transition hover:brightness-95"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmLogout}
                className="min-w-[116px] rounded-av-pill bg-admin-active-prd px-6 py-2.5 text-body-sm font-semibold text-white transition hover:brightness-95"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      )}

      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </div>
  )
}
