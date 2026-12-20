import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, Search, User } from 'lucide-react'
import Button from './Button.jsx'

/**
 * Logo ActionVerse menggunakan aset asli di folder public/
 */
export function ActionVerseMark({ size = 34, className = '' }) {
  return (
    <span className={`inline-flex items-center justify-center leading-none ${className}`}>
      <img
        src="/logo-actionverse.png"
        alt="ActionVerse"
        style={{ height: size, width: 'auto' }}
        className="object-contain"
      />
    </span>
  )
}

/**
 * Komponen Navbar ActionVerse — mengikuti 113842.png, 112715.png, 112914.png
 * Mendukung mode logged-out (tombol Login + Sign Up) dan logged-in (Cart count + avatar button).
 * Prop previewMode menonaktifkan `sticky` saat ditampilkan di dalam /styleguide.
 */
export default function Navbar({
  isAuthenticated = false,
  cartCount = 0,
  unreadNotifications = 0,
  searchValue,
  onSearchChange,
  onSearchSubmit,
  onLoginClick,
  onSignUpClick,
  onNotificationsClick,
  onProfileClick,
  activePath = '/',
  previewMode = false,
  className = '',
}) {
  const [internalQuery, setInternalQuery] = useState('')
  const query = searchValue !== undefined ? searchValue : internalQuery

  const handleChange = (e) => {
    const val = e.target.value
    if (onSearchChange) onSearchChange(val)
    else setInternalQuery(val)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (onSearchSubmit) onSearchSubmit(query)
  }

  const navLinkCls = (path) =>
    [
      'text-caption font-semibold transition-colors whitespace-nowrap rounded-av-xs px-1.5 py-1',
      'focus-visible:outline-none focus-visible:shadow-av-focus',
      activePath === path ? 'text-brand-rose' : 'text-ink-base hover:text-brand-rose',
    ].join(' ')

  return (
    <header
      className={[
        'w-full border-b border-surface-border-soft bg-surface-white',
        previewMode ? 'rounded-av-md' : 'sticky top-0 z-30',
        className,
      ].join(' ')}
    >
      <div className="mx-auto flex min-h-[72px] max-w-container-max flex-wrap items-center gap-3 px-4 py-2.5 sm:flex-nowrap sm:gap-5 sm:px-6">
        {/* Brand */}
        <Link
          to="/"
          aria-label="ActionVerse Beranda"
          className="shrink-0 rounded-av-xs focus-visible:outline-none focus-visible:shadow-av-focus"
        >
          <ActionVerseMark size={56} />
        </Link>

        {/* Search bar */}
        <form
          onSubmit={handleSubmit}
          className="order-3 w-full sm:order-none sm:flex-1"
          role="search"
        >
          <div className="relative flex items-center">
            <input
              type="search"
              value={query}
              onChange={handleChange}
              placeholder="Search figures, statues, universes..."
              aria-label="Cari produk"
              className="w-full rounded-av-sm border border-surface-border-soft bg-surface-white py-2 pl-4 pr-10 text-body-sm text-ink-base placeholder:text-ink-placeholder transition hover:border-surface-border focus:border-brand-focus-ring focus:outline-none focus:shadow-av-focus"
            />
            <button
              type="submit"
              aria-label="Submit pencarian"
              className="absolute right-2.5 rounded-av-xs p-1 text-ink-placeholder transition hover:text-brand-rose focus-visible:outline-none focus-visible:shadow-av-focus"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>
        </form>

        {/* Nav links & Auth actions */}
        <nav className="ml-auto flex shrink-0 items-center gap-2 sm:gap-4" aria-label="Navigasi utama">
          <Link to="/" className={navLinkCls('/')}>
            Home
          </Link>
          <Link to="/wishlist" className={navLinkCls('/wishlist')}>
            Wishlist
          </Link>
          <Link to="/cart" className={navLinkCls('/cart')}>
            {isAuthenticated ? (
              <span>
                Cart <span className="tabular-nums">{cartCount}</span>
              </span>
            ) : (
              'Cart'
            )}
          </Link>

          {isAuthenticated ? (
            <div className="ml-1 flex items-center gap-2">
              <button
                type="button"
                onClick={onNotificationsClick}
                aria-label="Notifikasi"
                className={[
                  'relative flex h-8 w-8 items-center justify-center rounded-av-pill transition',
                  'focus-visible:outline-none focus-visible:shadow-av-focus',
                  activePath === '/notifications'
                    ? 'bg-surface-pill text-brand-plum'
                    : 'text-ink-base hover:bg-surface-soft hover:text-brand-rose',
                ].join(' ')}
              >
                <Bell className="h-4 w-4" />
                {unreadNotifications > 0 && (
                  <span
                    aria-label={`${unreadNotifications} notifikasi belum dibaca`}
                    className="absolute right-1 top-1 h-2 w-2 rounded-av-pill bg-admin-active ring-2 ring-surface-white"
                  />
                )}
              </button>
              <button
                type="button"
                onClick={onProfileClick}
                aria-label="Profil akun"
                className="flex h-8 w-8 items-center justify-center rounded-av-pill bg-ink-base text-white transition hover:bg-brand-plum focus-visible:outline-none focus-visible:shadow-av-focus"
              >
                <User className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="ml-1 flex items-center gap-2">
              <Button variant="primary" size="sm" onClick={onLoginClick} className="px-4 py-1.5">
                Login
              </Button>
              <Button variant="outline" size="sm" onClick={onSignUpClick} className="px-4 py-1.5">
                Sign Up
              </Button>
            </div>
          )}
        </nav>
      </div>
    </header>
  )
}