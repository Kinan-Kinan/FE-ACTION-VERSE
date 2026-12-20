import { useEffect, useState } from 'react'
import { BellRing, Pencil, Plus, Trash2 } from 'lucide-react'
import { Button, Input } from '../../components/index.js'
import { api, getApiErrorMessage } from '../../lib/api.js'
import { useToastStore } from '../../store/toastStore.js'

export default function AdminPromos() {
  const pushToast = useToastStore((s) => s.push)
  const [promos, setPromos] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(null)

  const [title, setTitle] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [actionType, setActionType] = useState('CATALOG')
  const [actionValue, setActionValue] = useState('')
  const [sortOrder, setSortOrder] = useState(0)
  const [isActive, setIsActive] = useState(true)
  const [sendPush, setSendPush] = useState(false)

  const fetchPromos = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/admin/promotions', { useAdminToken: true })
      setPromos(Array.isArray(data?.data) ? data.data : [])
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Gagal memuat promo',
        message: getApiErrorMessage(err),
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPromos()
  }, [])

  const openModal = (promo = null) => {
    setEditing(promo)
    setTitle(promo?.title || '')
    setSubtitle(promo?.subtitle || '')
    setImageUrl(promo?.imageUrl || '')
    setImageFile(null)
    setActionType(promo?.actionType || 'CATALOG')
    setActionValue(promo?.actionValue || '')
    setSortOrder(promo?.sortOrder ?? 0)
    setIsActive(promo ? Boolean(promo.isActive) : true)
    setSendPush(false)
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (title.trim().length < 3) {
      pushToast({ variant: 'error', title: 'Judul promo minimal 3 karakter' })
      return
    }
    setSaving(true)
    try {
      const formData = new FormData()
      formData.append('title', title.trim())
      formData.append('subtitle', subtitle.trim())
      formData.append('actionType', actionType)
      formData.append('actionValue', actionType === 'CATALOG' ? '' : actionValue.trim())
      formData.append('isActive', String(isActive))
      formData.append('sortOrder', String(Number(sortOrder) || 0))
      if (!editing) formData.append('sendPush', String(sendPush))
      if (imageFile) {
        formData.append('image', imageFile)
      } else if (imageUrl.trim()) {
        formData.append('imageUrl', imageUrl.trim())
      }

      if (editing) {
        await api.put(`/admin/promotions/${editing.id}`, formData, {
          useAdminToken: true,
          headers: { 'Content-Type': 'multipart/form-data' },
        })
      } else {
        await api.post('/admin/promotions', formData, {
          useAdminToken: true,
          headers: { 'Content-Type': 'multipart/form-data' },
        })
      }

      pushToast({
        variant: 'success',
        title: editing ? 'Promo diperbarui' : 'Promo berhasil dibuat',
      })
      setModalOpen(false)
      fetchPromos()
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Gagal menyimpan promo',
        message: getApiErrorMessage(err),
      })
    } finally {
      setSaving(false)
    }
  }

  const handlePush = async (promo) => {
    if (!window.confirm(`Kirim push notifikasi promo "${promo.title}" ke semua pelanggan?`)) return
    try {
      const { data } = await api.post(
        `/admin/promotions/${promo.id}/push`,
        {},
        { useAdminToken: true },
      )
      pushToast({
        variant: 'success',
        title: 'Push Notifikasi',
        message: data?.message || 'Berhasil diproses.',
      })
      fetchPromos()
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Gagal mengirim push',
        message: getApiErrorMessage(err),
      })
    }
  }

  const handleDelete = async (promo) => {
    if (!window.confirm(`Hapus promo "${promo.title}"?`)) return
    try {
      await api.delete(`/admin/promotions/${promo.id}`, { useAdminToken: true })
      pushToast({ variant: 'success', title: 'Promo dihapus' })
      fetchPromos()
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Gagal menghapus promo',
        message: getApiErrorMessage(err),
      })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-h1 font-bold text-ink-pure">Promotions &amp; Banners</h1>
          <p className="text-body-sm text-ink-muted">
            Kelola banner promo dinamis di halaman Home (Web &amp; Mobile) dan kirim push FCM.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => openModal()}>
          <Plus className="mr-1.5 h-4 w-4" />
          Promo Baru
        </Button>
      </div>

      {loading ? (
        <div className="rounded-av-lg bg-surface-white p-8 text-center text-body-sm text-ink-muted shadow-sm">
          Memuat daftar promo...
        </div>
      ) : promos.length === 0 ? (
        <div className="rounded-av-lg bg-surface-white p-10 text-center shadow-sm">
          <p className="text-body-sm text-ink-muted">
            Belum ada promo. Home akan menampilkan banner default.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {promos.map((promo) => (
            <div
              key={promo.id}
              className="flex flex-col justify-between rounded-av-lg border border-admin-card-border/40 bg-surface-white p-5 shadow-sm"
            >
              <div className="flex gap-4">
                {promo.imageUrl ? (
                  <img
                    src={promo.imageUrl}
                    alt={promo.title}
                    className="h-20 w-24 shrink-0 rounded-av-sm object-cover"
                  />
                ) : (
                  <div className="flex h-20 w-24 shrink-0 items-center justify-center rounded-av-sm bg-surface-soft text-caption text-ink-muted">
                    No Image
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-ink-pure">{promo.title}</h3>
                  {promo.subtitle && (
                    <p className="mt-0.5 line-clamp-2 text-caption text-ink-muted">
                      {promo.subtitle}
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                    <span
                      className={`rounded-av-pill px-2.5 py-0.5 ${
                        promo.isActive
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {promo.isActive ? 'Aktif' : 'Nonaktif'}
                    </span>
                    <span
                      className={`rounded-av-pill px-2.5 py-0.5 ${
                        promo.pushSent
                          ? 'bg-pink-100 text-pink-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {promo.pushSent ? 'Push Terkirim' : 'Belum Push'}
                    </span>
                    <span className="rounded-av-pill bg-purple-100 px-2.5 py-0.5 text-purple-700">
                      {promo.actionType}
                      {promo.actionValue ? `: ${promo.actionValue}` : ''}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-surface-border-soft pt-3">
                <Button variant="outline" size="sm" onClick={() => handlePush(promo)}>
                  <BellRing className="mr-1.5 h-3.5 w-3.5" />
                  Push ke Pelanggan
                </Button>
                <Button variant="outline" size="sm" onClick={() => openModal(promo)}>
                  <Pencil className="mr-1 h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleDelete(promo)}>
                  <Trash2 className="h-3.5 w-3.5 text-red-500" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-av-xl bg-surface-white p-6 shadow-xl"
          >
            <h2 className="text-h3 font-bold text-ink-pure">
              {editing ? 'Edit Promo' : 'Buat Promo Baru'}
            </h2>
            <Input
              label="Judul Promo *"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Diskon 30% Mecha Series!"
            />
            <Input
              label="Subtitle / Deskripsi Singkat"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-caption font-semibold">Target Aksi</label>
                <select
                  value={actionType}
                  onChange={(e) => setActionType(e.target.value)}
                  className="w-full rounded-av-sm border border-surface-border-soft px-3 py-2 text-body-sm"
                >
                  <option value="CATALOG">Semua Katalog</option>
                  <option value="CATEGORY">Kategori (slug)</option>
                  <option value="PRODUCT">Detail Produk (ID)</option>
                </select>
              </div>
              <Input
                label="Sort Order"
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              />
            </div>
            {actionType !== 'CATALOG' && (
              <Input
                label={actionType === 'CATEGORY' ? 'Slug Kategori (mecha/anime/heroes/kaiju)' : 'Product ID'}
                value={actionValue}
                onChange={(e) => setActionValue(e.target.value)}
              />
            )}
            <Input
              label="URL Gambar Banner (opsional)"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
            <div>
              <label className="mb-1 block text-caption font-semibold">
                Atau Upload Gambar Banner (JPG/PNG/WEBP, maks. 1 MB)
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null
                  if (file && file.size > 1 * 1024 * 1024) {
                    pushToast({
                      variant: 'error',
                      title: 'Ukuran terlalu besar',
                      message: 'Ukuran gambar banner maksimal 1 MB.',
                    })
                    e.target.value = ''
                    setImageFile(null)
                    return
                  }
                  setImageFile(file)
                }}
                className="text-caption"
              />
            </div>
            <label className="flex items-center gap-2 text-body-sm">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              Aktifkan promo di Home
            </label>
            {!editing && (
              <label className="flex items-center gap-2 text-body-sm">
                <input
                  type="checkbox"
                  checked={sendPush}
                  onChange={(e) => setSendPush(e.target.checked)}
                />
                Kirim Push Notifikasi FCM ke seluruh pelanggan
              </label>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Batal
              </Button>
              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? 'Menyimpan...' : 'Simpan Promo'}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
