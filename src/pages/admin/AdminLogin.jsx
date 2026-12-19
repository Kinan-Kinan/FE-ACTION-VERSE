import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ActionVerseMark, Input } from '../../components/index.js'
import { useAuthStore } from '../../store/authStore.js'
import { useToastStore } from '../../store/toastStore.js'

/**
 * Halaman Login Admin terpisah — mengikuti 111659.png
 */
export default function AdminLogin() {
  const navigate = useNavigate()
  const location = useLocation()
  const loginAdmin = useAuthStore((s) => s.loginAdmin)
  const pushToast = useToastStore((s) => s.push)

  const redirectTo = location.state?.from?.pathname || '/admin'

  const [adminId, setAdminId] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!adminId.trim() || !email.trim() || !password) {
      setError('ID, Email, dan Password admin wajib diisi.')
      return
    }
    const res = loginAdmin({ id: adminId, email, password })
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
            placeholder="ID"
            aria-label="Admin ID"
            value={adminId}
            onChange={(e) => setAdminId(e.target.value)}
          />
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
                  title: 'Demo Admin Credentials',
                  message: 'ID: ADM-001 · admin@actionverse.id · admin123',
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
              className="min-w-[168px] rounded-av-md bg-admin-login-btn px-10 py-3 text-body font-semibold text-white shadow-av-button transition hover:brightness-95 active:scale-[0.99]"
            >
              Login
            </button>
          </div>
        </form>

        <p className="mt-6 text-caption text-ink-muted">
          Demo: <code className="font-mono text-ink-plum">ADM-001</code> ·{' '}
          <code className="font-mono text-ink-plum">admin@actionverse.id</code> ·{' '}
          <code className="font-mono text-ink-plum">admin123</code>
        </p>

        <Link
          to="/"
          className="mt-4 inline-block text-caption font-semibold text-brand-rose hover:underline"
        >
          ← Back to Storefront
        </Link>
      </div>
    </div>
  )
}
