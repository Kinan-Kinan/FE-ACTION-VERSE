import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ActionVerseMark, Button, Input } from '../components/index.js'
import { useAuthStore } from '../store/authStore.js'
import { useToastStore } from '../store/toastStore.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Halaman Register Pelanggan — mengikuti 03 Sign up (112705.png)
 * Validasi nama, email, dan password minimal 8 karakter. Role otomatis: CUSTOMER.
 */
export default function Register() {
  const navigate = useNavigate()
  const location = useLocation()
  const register = useAuthStore((s) => s.register)
  const pushToast = useToastStore((s) => s.push)

  const redirectTo = location.state?.from?.pathname
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : '/'

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    const nextErrors = {}
    if (!name.trim()) nextErrors.name = 'Nama wajib diisi.'
    if (!email.trim()) nextErrors.email = 'Email wajib diisi.'
    else if (!EMAIL_RE.test(email.trim())) nextErrors.email = 'Format email tidak valid.'
    if (!password) nextErrors.password = 'Password wajib diisi.'
    else if (password.length < 8) nextErrors.password = 'Password minimal 8 karakter.'

    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    const res = register({ name, email, password })
    if (!res.ok) {
      setFormError(res.error)
      return
    }

    pushToast({
      variant: 'success',
      title: 'Akun berhasil dibuat',
      message: `Selamat bergabung, ${res.user.name}!`,
    })
    navigate(redirectTo, { replace: true })
  }

  return (
    <div className="mx-auto max-w-container-max px-4 py-8 sm:px-6 sm:py-12">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left Promo Panel */}
        <div className="hidden rounded-av-xl bg-surface-blush p-10 shadow-av-card lg:col-span-6 lg:flex lg:min-h-[480px] lg:flex-col lg:justify-between">
          <div className="flex items-center justify-between gap-6">
            <ActionVerseMark size={44} />
            <div className="flex h-44 w-40 flex-col items-center justify-center rounded-av-lg border border-white/70 bg-product-placeholder-bg p-4 text-center shadow-av-card">
              <span className="text-micro font-bold tracking-wider text-ink-plum/80">
                ACTIONVERSE
              </span>
              <span className="mt-1 text-[10px] text-ink-muted">3D FIGURE</span>
            </div>
          </div>

          <div className="mt-10">
            <h2 className="text-hero font-bold leading-tight text-ink-plum">
              Every collection
              <br />
              starts with a story.
            </h2>
            <p className="mt-3 max-w-sm text-body-sm text-ink-muted">
              Mecha. Anime. Heroes. Kaiju.
              <br />
              Satu tempat untuk semua universe kamu.
            </p>
          </div>
        </div>

        {/* Right Form */}
        <div className="mx-auto w-full max-w-md lg:col-span-6">
          <h1 className="text-h1 font-bold text-ink-base">Join the Fun!</h1>
          <p className="mt-1.5 text-body-sm text-ink-muted">
            Buat akun dan mulai koleksi impianmu.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <Input
              label="Name"
              type="text"
              placeholder="Your full name"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={errors.name}
            />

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
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              helperText="Use at least 8 characters."
            />

            {formError && (
              <p
                role="alert"
                className="rounded-av-sm bg-status-cancelled-bg px-3.5 py-2 text-caption font-medium text-status-cancelled-text"
              >
                {formError}
              </p>
            )}

            <Button type="submit" variant="primary" size="lg" fullWidth>
              Sign up
            </Button>
          </form>

          <p className="mt-5 text-center text-caption text-ink-muted">
            Already have an account?{' '}
            <Link
              to="/login"
              state={location.state}
              className="font-semibold text-brand-rose hover:underline"
            >
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
