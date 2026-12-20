import { useState } from 'react'
import { Camera } from 'lucide-react'
import { Button, Input } from '../../components/index.js'
import { useAuthStore } from '../../store/authStore.js'
import { useToastStore } from '../../store/toastStore.js'

/**
 * Halaman Admin Settings — mengikuti 111820.png
 * Ubah nama, email, dan password akun admin.
 */
export default function AdminSettings() {
  const { adminUser, updateAdminSettings } = useAuthStore()
  const pushToast = useToastStore((s) => s.push)

  const [name, setName] = useState(adminUser?.name || '')
  const [email, setEmail] = useState(adminUser?.email || '')
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSaving(true)
    const res = await updateAdminSettings({
      name,
      email,
      oldPassword,
      newPassword,
    })
    setIsSaving(false)
    if (!res.ok) {
      setError(res.error)
      return
    }
    setError('')
    setOldPassword('')
    setNewPassword('')
    pushToast({
      variant: 'success',
      title: 'Pengaturan admin disimpan',
      message: 'Nama, email, atau kata sandi admin berhasil diperbarui.',
    })
  }

  return (
    <div className="space-y-6">
      <h1 className="text-h1 font-bold text-ink-pure sm:text-display">Settings</h1>

      <div className="mx-auto max-w-2xl rounded-av-xl bg-surface-white px-6 py-10 shadow-av-admin-card sm:px-12">
        {/* Avatar Placeholder */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() =>
              pushToast({
                variant: 'info',
                title: 'Foto Profil Admin',
                message: 'Fitur unggah foto profil akan segera tersedia.',
              })
            }
            aria-label="Ubah foto profil admin"
            className="flex h-24 w-24 items-center justify-center rounded-av-pill bg-admin-avatar text-white transition hover:brightness-95"
          >
            <Camera className="h-9 w-9" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Input
              variant="adminSettings"
              label="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              variant="adminSettings"
              label="Old password"
              type="password"
              placeholder="Kosongkan jika tidak diubah"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
            />
            <Input
              variant="adminSettings"
              label="E-mail"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              variant="adminSettings"
              label="New password"
              type="password"
              placeholder="Minimal 6 karakter"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-av-sm bg-status-cancelled-bg px-3.5 py-2 text-center text-caption font-medium text-status-cancelled-text"
            >
              {error}
            </p>
          )}

          <div className="flex justify-center pt-3">
            <Button type="submit" variant="adminCoral" disabled={isSaving} className="min-w-[148px]">
              {isSaving ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
