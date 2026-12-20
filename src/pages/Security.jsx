import { useState } from 'react'
import { Button, Input } from '../components/index.js'
import { useAuthStore } from '../store/authStore.js'
import { useToastStore } from '../store/toastStore.js'

/**
 * Halaman Keamanan — mengikuti 15 Keamanan (112934.png)
 * Sesuai PRD: fokus pada Ganti Kata Sandi saja (tanpa 2FA / log perangkat).
 */
export default function Security() {
  const changePassword = useAuthStore((s) => s.changePassword)
  const pushToast = useToastStore((s) => s.push)

  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    const nextErrors = {}
    if (!oldPassword) nextErrors.oldPassword = 'Kata sandi lama wajib diisi.'
    if (!newPassword) nextErrors.newPassword = 'Kata sandi baru wajib diisi.'
    else if (newPassword.length < 8) nextErrors.newPassword = 'Minimal 8 karakter.'
    if (confirmPassword !== newPassword) {
      nextErrors.confirmPassword = 'Konfirmasi kata sandi tidak cocok.'
    }

    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    const res = await changePassword({ oldPassword, newPassword })
    if (!res.ok) {
      setFormError(res.error)
      return
    }

    setOldPassword('')
    setNewPassword('')
    setConfirmPassword('')
    pushToast({
      variant: 'success',
      title: 'Kata sandi diperbarui',
      message: 'Gunakan kata sandi baru pada login berikutnya.',
    })
  }

  return (
    <div className="space-y-5">
      <h1 className="text-h1 font-bold text-ink-base">Keamanan</h1>

      <section className="rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card">
        <h2 className="text-h3 font-bold text-ink-plum">Ganti Kata Sandi</h2>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <Input
            label="Old Password"
            type="password"
            placeholder="••••••••"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            error={errors.oldPassword}
          />
          <Input
            label="New Password"
            type="password"
            placeholder="••••••••"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            error={errors.newPassword}
          />
          <Input
            label="Confirm New Password"
            type="password"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={errors.confirmPassword}
          />

          {formError && (
            <p
              role="alert"
              className="rounded-av-sm bg-status-cancelled-bg px-3.5 py-2 text-caption font-medium text-status-cancelled-text"
            >
              {formError}
            </p>
          )}

          <div className="pt-1">
            <Button type="submit" variant="primary">
              Save
            </Button>
          </div>
        </form>
      </section>
    </div>
  )
}
