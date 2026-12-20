import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { X } from 'lucide-react'
import { ActionVerseMark, Button, Input } from '../components/index.js'
import GoogleSignInButton from '../components/GoogleSignInButton.jsx'
import { useAuthStore } from '../store/authStore.js'
import { useToastStore } from '../store/toastStore.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function getFriendlyPageName(pathname = '') {
  if (pathname.startsWith('/wishlist')) return 'Wishlist'
  if (pathname.startsWith('/cart')) return 'Keranjang Belanja'
  if (pathname.startsWith('/checkout')) return 'Checkout'
  if (pathname.startsWith('/notifications')) return 'Notifikasi'
  if (pathname.startsWith('/profile/orders')) return 'Riwayat Pesanan'
  if (pathname.startsWith('/profile/addresses')) return 'Alamat Pengiriman'
  if (pathname.startsWith('/profile/payments')) return 'Metode Pembayaran'
  if (pathname.startsWith('/profile/security')) return 'Keamanan Akun'
  if (pathname.startsWith('/profile')) return 'Profil Saya'
  return 'halaman tersebut'
}

/**
 * Halaman Login Pelanggan — mengikuti 02 Login (112659.png)
 * Dilengkapi validasi Email + Password, role CUSTOMER, modal Forgot Password (113823.png).
 */
export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const login = useAuthStore((s) => s.login)
  const loginWithGoogle = useAuthStore((s) => s.loginWithGoogle)
  const pushToast = useToastStore((s) => s.push)

  const redirectTo = location.state?.from?.pathname
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [forgotOpen, setForgotOpen] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')
  const [forgotError, setForgotError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    const nextErrors = {}
    if (!email.trim()) nextErrors.email = 'Email wajib diisi.'
    else if (!EMAIL_RE.test(email.trim())) nextErrors.email = 'Format email tidak valid.'
    if (!password) nextErrors.password = 'Password wajib diisi.'

    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    setIsSubmitting(true)
    const res = await login({ email, password })
    setIsSubmitting(false)
    if (!res.ok) {
      setFormError(res.error)
      return
    }

    pushToast({
      variant: 'success',
      title: 'Berhasil masuk',
      message: `Selamat datang kembali, ${res.user.name}!`,
    })
    if (res.user?.role === 'ADMIN') {
      navigate('/admin', { replace: true })
    } else {
      navigate(redirectTo, { replace: true })
    }
  }

  const handleGoogleCredential = async (idToken) => {
    setFormError('')
    setIsSubmitting(true)
    const res = await loginWithGoogle({ idToken })
    setIsSubmitting(false)
    if (!res.ok) {
      setFormError(res.error)
      return
    }
    pushToast({
      variant: 'success',
      title: 'Berhasil masuk dengan Google',
      message: `Selamat datang, ${res.user.name}!`,
    })
    if (res.user?.role === 'ADMIN') {
      navigate('/admin', { replace: true })
    } else {
      navigate(redirectTo, { replace: true })
    }
  }

  const handleForgotSubmit = (e) => {
    e.preventDefault()
    if (!forgotEmail.trim() || !EMAIL_RE.test(forgotEmail.trim())) {
      setForgotError('Masukkan alamat email yang valid.')
      return
    }
    setForgotError('')
    setForgotOpen(false)
    setForgotEmail('')
    pushToast({
      variant: 'success',
      title: 'Permintaan reset terkirim',
      message: `Instruksi reset password telah dikirim ke ${forgotEmail.trim()}.`,
    })
  }

  return (
    <div className="mx-auto max-w-container-max px-4 py-8 sm:px-6 sm:py-12">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left Promo Panel */}
        <div className="hidden rounded-av-xl bg-surface-blush p-10 text-center shadow-av-card lg:col-span-6 lg:flex lg:min-h-[480px] lg:flex-col lg:items-center lg:justify-center">
          <ActionVerseMark size={140} />

          <div className="mt-8">
            <h2 className="text-hero font-bold leading-tight text-ink-plum">
              Every collection
              <br />
              starts with a story.
            </h2>
            <p className="mx-auto mt-3 max-w-sm text-body-sm text-ink-muted">
              Mecha. Anime. Heroes. Kaiju.
              <br />
              Satu tempat untuk semua universe kamu.
            </p>
          </div>
        </div>

        {/* Right Form */}
        <div className="mx-auto w-full max-w-md lg:col-span-6">
          <h1 className="text-h1 font-bold text-ink-base">Welcome Back!</h1>
          <p className="mt-1.5 text-body-sm text-ink-muted">
            Your next collectible is waiting for you.
          </p>

          {location.state?.from && (
            <div className="mt-4 rounded-av-sm border border-surface-border bg-surface-soft px-4 py-2.5 text-caption text-brand-plum">
              Silakan login terlebih dahulu untuk mengakses{' '}
              <span className="font-semibold">
                {getFriendlyPageName(location.state.from.pathname)}
              </span>
              .
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
            />

            <div className="flex items-center justify-end text-caption">
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="font-semibold text-brand-rose underline-offset-2 hover:underline"
              >
                Forgot Password?
              </button>
            </div>

            {formError && (
              <p
                role="alert"
                className="rounded-av-sm bg-status-cancelled-bg px-3.5 py-2 text-caption font-medium text-status-cancelled-text"
              >
                {formError}
              </p>
            )}

            <Button type="submit" variant="primary" size="lg" fullWidth disabled={isSubmitting}>
              {isSubmitting ? 'Logging in...' : 'Login'}
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-surface-border-soft" />
            <span className="text-caption text-ink-placeholder">atau</span>
            <span className="h-px flex-1 bg-surface-border-soft" />
          </div>

          <GoogleSignInButton
            label="Continue with Google"
            mode="signin"
            disabled={isSubmitting}
            onCredential={handleGoogleCredential}
            onClick={() =>
              pushToast({
                variant: 'info',
                title: 'Login dengan Google',
                message:
                  'Layanan login Google sedang dalam konfigurasi. Silakan masuk menggunakan Email & Password.',
              })
            }
          />

          <div className="mt-5 text-center">
            <Link
              to="/"
              className="text-caption font-medium text-ink-muted hover:text-brand-plum hover:underline"
            >
              Continue as guest
            </Link>
          </div>

          <p className="mt-4 text-center text-caption text-ink-muted">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              state={location.state}
              className="font-semibold text-brand-rose hover:underline"
            >
              Sign up
            </Link>
          </p>
        </div>
      </div>

      {/* Password Recovery Modal (113823.png) */}
      {forgotOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="forgot-title"
          onClick={() => setForgotOpen(false)}
        >
          <div
            className="relative w-full max-w-md rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card-hover"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Tutup modal"
              onClick={() => setForgotOpen(false)}
              className="absolute right-4 top-4 rounded-av-xs p-1 text-ink-placeholder hover:bg-surface-soft hover:text-brand-rose"
            >
              <X className="h-4 w-4" />
            </button>
            <h2 id="forgot-title" className="text-h2 font-bold text-ink-plum">
              Forgot your password?
            </h2>
            <p className="mt-1 text-body-sm text-ink-muted">
              Enter your account email to request a reset link.
            </p>
            <form onSubmit={handleForgotSubmit} noValidate className="mt-5 space-y-4">
              <Input
                label="Email"
                type="email"
                placeholder="you@example.com"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                error={forgotError}
              />
              <div className="flex flex-wrap gap-3">
                <Button type="submit" variant="primary">
                  Send reset link
                </Button>
                <Button type="button" variant="outline" onClick={() => setForgotOpen(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}