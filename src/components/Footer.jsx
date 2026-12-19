import { Link } from 'react-router-dom'

/**
 * Komponen Footer ActionVerse — mengikuti 113842.png & 112715.png
 */
export default function Footer({ className = '' }) {
  const linkCls =
    'text-caption text-ink-muted transition-colors hover:text-brand-rose focus-visible:outline-none focus-visible:shadow-av-focus rounded-av-xs'

  return (
    <footer className={`w-full border-t border-surface-border-soft bg-surface-footer ${className}`}>
      <div className="mx-auto flex max-w-container-max flex-col items-start justify-between gap-4 px-6 py-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-caption font-bold tracking-wider text-ink-plum">ACTIONVERSE</p>
          <p className="mt-0.5 text-caption text-ink-muted">Your next universe starts here.</p>
        </div>

        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center gap-x-5 gap-y-2"
        >
          <Link to="/support" className={linkCls}>
            Help &amp; Support
          </Link>
          <Link to="/privacy" className={linkCls}>
            Privacy Policy
          </Link>
          <Link to="/terms" className={linkCls}>
            Terms &amp; Conditions
          </Link>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            className={linkCls}
          >
            Instagram · Facebook
          </a>
          <Link to="/admin/login" className={`${linkCls} font-semibold text-admin-active-prd`}>
            Admin Portal
          </Link>
        </nav>
      </div>
    </footer>
  )
}
