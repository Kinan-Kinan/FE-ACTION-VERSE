import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ActionVerseMark, Input } from '../../components/index.js'
import { useAuthStore } from '../../store/authStore.js'
import { useToastStore } from '../../store/toastStore.js'

/**
 * Halaman Login Admin — terhubung langsung ke `POST /api/v1/auth/login` (role: ADMIN).
 * Sesuai PRD Bagian 2.1, menggunakan Email + Password tanpa input ID tambahan.
 */
export default function AdminLogin() {
  const navigate = useNavigate()
  const location = useLocation()
  const loginAdmin = useAuthStore((s) => s.loginAdmin)
  const pushToast = useToastStore((s) => s.push)

  const redirectTo = location.state?.from?.pathname || '/admin'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError('Email dan Password admin wajib diisi.')
      return
    }
    setIsSubmitting(true)
    const res = await loginAdmin({ email, password })
    setIsSubmitting(false)
    if (!res.ok) {
      setError(res.error)
      return
    }
    setError('')
    pushToast({
      variant: 'success',
      title: 'Selamat datang, Admin!',
      message: `Masuk sebagai ${res.admin.name}`,
    })
    navigate(redirectTo, { replace: true })
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-admin-login-bg px-4 py-10">
      <div className="w-full max-w-sm text-center">
        <div className="flex justify-center">
          <ActionVerseMark size={84} />
        </div>

        <h1 className="mt-8 text-h2 font-bold text-ink-pure">
          Welcome Back, Admin!
        </h1>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-left">
          <Input
            variant="adminLogin"
            type="email"
            placeholder="Email"
            aria-label="Admin Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            variant="adminLogin"
            type="password"
            placeholder="Password"
            aria-label="Admin Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <div className="text-center">
            <button
              type="button"
              onClick={() =>
                pushToast({
                  variant: 'info',
                  title: 'Lupa Password Admin',
                  message: 'Hubungi Super Admin untuk reset kata sandi akun administrator.',
                })
              }
              className="text-caption font-semibold text-admin-forgot hover:underline"
            >
              Forgot Password?
            </button>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-av-sm bg-status-cancelled-bg px-3.5 py-2 text-center text-caption font-medium text-status-cancelled-text"
            >
              {error}
            </p>
          )}

          <div className="flex justify-center pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="min-w-[168px] rounded-av-md bg-admin-login-btn px-10 py-3 text-body font-semibold text-white shadow-av-button transition hover:brightness-95 active:scale-[0.99] disabled:opacity-60"
            >
              {isSubmitting ? 'Logging in...' : 'Login'}
            </button>
          </div>
        </form>

        <Link
          to="/"
          className="mt-6 inline-block text-caption font-semibold text-brand-rose hover:underline"
        >
          ← Back to Storefront
        </Link>
      </div>
    </div>
  )
}
