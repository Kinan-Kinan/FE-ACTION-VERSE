import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera, Trash2, User } from 'lucide-react'
import { Button, Input } from '../components/index.js'
import { formatRupiah } from '../lib/format.js'
import { useAuthStore } from '../store/authStore.js'
import { useOrderStore } from '../store/orderStore.js'
import { useWishlistStore } from '../store/wishlistStore.js'
import { useToastStore } from '../store/toastStore.js'

/**
 * Halaman Profil — mengikuti 12 Profile (112914.png)
 * Menampilkan ringkasan Orders & Wishlist, form Edit Nama + Nomor Telepon, dan Latest Order.
 */
export default function Profile() {
  const navigate = useNavigate()
  const { user, updateProfile, uploadAvatar, deleteAvatar } = useAuthStore()
  const orders = useOrderStore((s) => s.orders)
  const fetchOrders = useOrderStore((s) => s.fetchOrders)
  const wishlistCount = useWishlistStore((s) => s.ids.length)
  const pushToast = useToastStore((s) => s.push)
  const fileInputRef = useRef(null)

  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [error, setError] = useState('')
  const [uploadingAvatar, setUploadingAvatar] = useState(false)

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  useEffect(() => {
    setName(user?.name || '')
    setPhone(user?.phone || '')
  }, [user?.name, user?.phone])

  const userOrders = orders
  const latestOrder = userOrders[0] || null

  const handleSave = async (e) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Nama wajib diisi.')
      return
    }
    const res = await updateProfile({ name, phone })
    if (!res.ok) {
      setError(res.error)
      return
    }
    setError('')
    pushToast({
      variant: 'success',
      title: 'Profil diperbarui',
      message: 'Nama dan nomor telepon berhasil disimpan.',
    })
  }

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      pushToast({
        variant: 'error',
        title: 'Format tidak didukung',
        message: 'Gunakan gambar JPG, PNG, atau WEBP.',
      })
      return
    }
    if (file.size > 1 * 1024 * 1024) {
      pushToast({
        variant: 'error',
        title: 'Ukuran terlalu besar',
        message: 'Ukuran foto profil maksimal 1 MB.',
      })
      return
    }

    setUploadingAvatar(true)
    const res = await uploadAvatar(file)
    setUploadingAvatar(false)
    if (res.ok) {
      pushToast({
        variant: 'success',
        title: 'Foto profil diperbarui',
        message: 'Foto profil berhasil disimpan.',
      })
    } else {
      pushToast({ variant: 'error', title: 'Gagal upload foto', message: res.error })
    }
  }

  const handleDeleteAvatar = async () => {
    setUploadingAvatar(true)
    const res = await deleteAvatar()
    setUploadingAvatar(false)
    if (res.ok) {
      pushToast({ variant: 'success', title: 'Foto profil dihapus' })
    } else {
      pushToast({ variant: 'error', title: 'Gagal menghapus foto', message: res.error })
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-h1 font-bold text-ink-base">Profile</h1>
        <p className="mt-1 text-body-sm text-ink-muted">
          Welcome back, {user?.name}.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card">
          <p className="text-caption font-medium text-ink-muted">Total Orders</p>
          <p className="mt-2 tabular-nums text-h1 font-bold text-brand-rose">
            {userOrders.length}
          </p>
        </div>
        <div className="rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card">
          <p className="text-caption font-medium text-ink-muted">Items in Wishlist</p>
          <p className="mt-2 tabular-nums text-h1 font-bold text-brand-rose">
            {wishlistCount}
          </p>
        </div>
      </div>

      {/* Personal Information */}
      <section className="rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card">
        <h2 className="text-h3 font-bold text-ink-base">Personal Information</h2>

        {/* Foto Profil (F-01) */}
        <div className="mt-4 flex flex-wrap items-center gap-4 border-b border-surface-border-soft pb-5">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-av-pill border-2 border-brand-rose/40 bg-surface-soft text-brand-rose">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name || 'Avatar'}
                className="h-full w-full object-cover"
              />
            ) : (
              <User className="h-8 w-8" />
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleAvatarChange}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploadingAvatar}
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera className="mr-1.5 h-4 w-4" />
              {uploadingAvatar ? 'Mengunggah...' : 'Ganti Foto Profil'}
            </Button>
            {user?.avatarUrl && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploadingAvatar}
                onClick={handleDeleteAvatar}
              >
                <Trash2 className="mr-1.5 h-4 w-4 text-red-500" />
                Hapus Foto
              </Button>
            )}
            <p className="w-full text-caption text-ink-muted">
              Format JPG, PNG, atau WEBP (maks. 1 MB).
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="mt-4 space-y-4">
          <Input
            label="Name"
            placeholder="Your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={error}
          />
          <Input
            label="Email"
            type="email"
            value={user?.email || ''}
            disabled
            helperText="Email digunakan untuk autentikasi akun."
          />
          <Input
            label="Phone"
            type="tel"
            placeholder="+62 812 3456 7890"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <div className="pt-1">
            <Button type="submit" variant="primary">
              Save Changes
            </Button>
          </div>
        </form>
      </section>

      {/* Latest Order */}
      <section className="rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card">
        <h2 className="text-h3 font-bold text-ink-base">Latest Order</h2>
        {latestOrder ? (
          <div className="mt-3">
            <p className="text-body-sm font-bold text-ink-base">
              {latestOrder.items[0]?.name}
              {latestOrder.items.length > 1 && ` + ${latestOrder.items.length - 1} lainnya`}
            </p>
            <p className="mt-1 tabular-nums text-caption text-ink-muted">
              Order {latestOrder.orderNumber} · {latestOrder.items[0]?.variant} Edition ·{' '}
              {formatRupiah(latestOrder.total)}
            </p>
            <div className="mt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/profile/orders')}
              >
                View Order History
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-3">
            <p className="text-body-sm text-ink-muted">Belum ada pesanan.</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => navigate('/catalog')}
            >
              Browse Catalog
            </Button>
          </div>
        )}
      </section>
    </div>
  )
}
