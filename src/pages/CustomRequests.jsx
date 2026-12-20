import { useEffect, useState } from 'react'
import { Plus, Sparkles, Upload, X } from 'lucide-react'
import { Button, Input } from '../components/index.js'
import { api, getApiErrorMessage } from '../lib/api.js'
import { formatRupiah } from '../lib/format.js'
import { useToastStore } from '../store/toastStore.js'

const STATUS_BADGES = {
  SUBMITTED: { label: 'Diajukan', cls: 'bg-pink-100 text-pink-700' },
  REVIEWING: { label: 'Ditinjau', cls: 'bg-blue-100 text-blue-700' },
  QUOTED: { label: 'Penawaran Harga', cls: 'bg-purple-100 text-purple-700' },
  APPROVED: { label: 'Disetujui', cls: 'bg-emerald-100 text-emerald-700' },
  IN_PRODUCTION: { label: 'Produksi 3D', cls: 'bg-indigo-100 text-indigo-700' },
  COMPLETED: { label: 'Selesai', cls: 'bg-green-100 text-green-700' },
  REJECTED: { label: 'Ditolak', cls: 'bg-red-100 text-red-700' },
  CANCELLED: { label: 'Dibatalkan', cls: 'bg-gray-100 text-gray-600' },
}

const CATEGORIES = ['Mecha', 'Anime', 'Heroes', 'Kaiju', 'Other']
const SCALES = ['10 cm', '15 cm', '20 cm', '30 cm', 'Custom']
const FINISH_TYPES = [
  { value: 'RAW_PRINT', label: 'Raw Print (Polos)' },
  { value: 'PRIMED', label: 'Primed (Siap Cat)' },
  { value: 'FULL_COLOR', label: 'Full Color (Painted)' },
]

export default function CustomRequests() {
  const pushToast = useToastStore((s) => s.push)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const [title, setTitle] = useState('')
  const [categoryName, setCategoryName] = useState('Mecha')
  const [scaleChoice, setScaleChoice] = useState('15 cm')
  const [customScale, setCustomScale] = useState('')
  const [finishType, setFinishType] = useState('FULL_COLOR')
  const [budgetEstimate, setBudgetEstimate] = useState('')
  const [description, setDescription] = useState('')
  const [files, setFiles] = useState([])
  const [formError, setFormError] = useState('')

  const fetchItems = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/custom-requests')
      setItems(Array.isArray(data?.data) ? data.data : [])
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Gagal memuat request custom',
        message: getApiErrorMessage(err),
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchItems()
  }, [])

  const handleFilePick = (e) => {
    const picked = Array.from(e.target.files || [])
    e.target.value = ''
    const valid = []
    let skipped = 0
    for (const f of picked) {
      if (files.length + valid.length >= 5) break
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type) || f.size > 1 * 1024 * 1024) {
        skipped++
        continue
      }
      valid.push(f)
    }
    if (valid.length > 0) setFiles((prev) => [...prev, ...valid])
    if (skipped > 0) {
      pushToast({
        variant: 'error',
        title: 'Beberapa file dilewati',
        message: 'Gunakan JPG/PNG/WEBP maksimal 1 MB (maks. 5 foto).',
      })
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    if (title.trim().length < 5) {
      setFormError('Judul / nama karakter minimal 5 karakter.')
      return
    }
    const finalScale = scaleChoice === 'Custom' ? customScale.trim() : scaleChoice
    if (finalScale.length < 2) {
      setFormError('Ukuran / skala wajib diisi.')
      return
    }
    if (description.trim().length < 15) {
      setFormError('Deskripsi detail minimal 15 karakter.')
      return
    }

    setFormError('')
    setSubmitting(true)
    try {
      const formData = new FormData()
      formData.append('title', title.trim())
      formData.append('categoryName', categoryName)
      formData.append('scaleSize', finalScale)
      formData.append('finishType', finishType)
      if (budgetEstimate.trim()) {
        formData.append('budgetEstimate', budgetEstimate.replace(/[^0-9]/g, ''))
      }
      formData.append('description', description.trim())
      files.forEach((f) => formData.append('images', f))

      await api.post('/custom-requests', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Idempotency-Key': `cr-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        },
      })

      pushToast({
        variant: 'success',
        title: 'Request terkirim!',
        message: 'Tim ActionVerse akan meninjau desain dan mengirim penawaran harga.',
      })
      setTitle('')
      setCustomScale('')
      setBudgetEstimate('')
      setDescription('')
      setFiles([])
      setFormOpen(false)
      fetchItems()
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Gagal mengirim request custom.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleRespond = async (item, action) => {
    const label = action === 'APPROVE' ? 'menyetujui penawaran harga' : 'membatalkan request'
    if (!window.confirm(`Yakin ingin ${label} untuk ${item.requestNumber}?`)) return

    try {
      await api.patch(`/custom-requests/${item.id}/respond`, { action })
      pushToast({
        variant: 'success',
        title: action === 'APPROVE' ? 'Penawaran disetujui' : 'Request dibatalkan',
      })
      fetchItems()
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Gagal memproses aksi',
        message: getApiErrorMessage(err),
      })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-h1 font-bold text-ink-base">Request Custom Figure</h1>
          <p className="mt-1 text-body-sm text-ink-muted">
            Ajukan desain action figure 3D printing kustom dan pantau status pengerjaannya.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setFormOpen((v) => !v)}>
          <Plus className="mr-1.5 h-4 w-4" />
          {formOpen ? 'Tutup Form' : 'Buat Request Baru'}
        </Button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card"
        >
          <h2 className="text-h3 font-bold text-ink-base">Form Request Custom 3D Printing</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Judul / Nama Karakter *"
              placeholder="Contoh: Mecha RX-78 Pose Battle"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <div>
              <label className="mb-1.5 block text-caption font-semibold text-ink-base">
                Kategori *
              </label>
              <select
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                className="w-full rounded-av-sm border border-surface-border-soft bg-surface-white px-3.5 py-2.5 text-body-sm text-ink-base focus:border-brand-rose focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-caption font-semibold text-ink-base">
                Ukuran / Skala *
              </label>
              <select
                value={scaleChoice}
                onChange={(e) => setScaleChoice(e.target.value)}
                className="w-full rounded-av-sm border border-surface-border-soft bg-surface-white px-3.5 py-2.5 text-body-sm text-ink-base focus:border-brand-rose focus:outline-none"
              >
                {SCALES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-caption font-semibold text-ink-base">
                Finishing *
              </label>
              <select
                value={finishType}
                onChange={(e) => setFinishType(e.target.value)}
                className="w-full rounded-av-sm border border-surface-border-soft bg-surface-white px-3.5 py-2.5 text-body-sm text-ink-base focus:border-brand-rose focus:outline-none"
              >
                {FINISH_TYPES.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
            {scaleChoice === 'Custom' && (
              <Input
                label="Ukuran Kustom *"
                placeholder="Contoh: 25 cm / Skala 1:8"
                value={customScale}
                onChange={(e) => setCustomScale(e.target.value)}
              />
            )}
            <Input
              label="Perkiraan Budget (Rp, opsional)"
              type="number"
              placeholder="Contoh: 750000"
              value={budgetEstimate}
              onChange={(e) => setBudgetEstimate(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-caption font-semibold text-ink-base">
              Deskripsi Detail Desain *
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan pose, warna dominan, base diorama, atau detail lainnya (min. 15 karakter)..."
              className="w-full rounded-av-sm border border-surface-border-soft bg-surface-white px-3.5 py-2.5 text-body-sm text-ink-base focus:border-brand-rose focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-caption font-semibold text-ink-base">
              Gambar Referensi ({files.length}/5 — opsional, maks. 1 MB/foto)
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-av-sm border border-dashed border-brand-rose/50 bg-surface-soft/50 px-4 py-2 text-body-sm font-medium text-brand-rose hover:bg-surface-soft">
              <Upload className="h-4 w-4" />
              Pilih Gambar Referensi
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleFilePick}
                disabled={files.length >= 5}
              />
            </label>
            {files.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {files.map((f, idx) => (
                  <span
                    key={`${f.name}-${idx}`}
                    className="inline-flex items-center gap-1.5 rounded-av-pill bg-surface-soft px-3 py-1 text-caption text-ink-base"
                  >
                    {f.name}
                    <button
                      type="button"
                      onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      <X className="h-3.5 w-3.5 text-ink-muted hover:text-red-500" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {formError && <p className="text-caption font-medium text-red-600">{formError}</p>}

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
              Batal
            </Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Mengirim...' : 'Kirim Request'}
            </Button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="rounded-av-lg border border-surface-border-soft bg-surface-white p-8 text-center text-body-sm text-ink-muted">
          Memuat daftar request custom...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-av-lg border border-surface-border-soft bg-surface-white p-10 text-center shadow-av-card">
          <Sparkles className="mx-auto h-10 w-10 text-brand-rose/60" />
          <h3 className="mt-3 text-h3 font-bold text-ink-base">Belum Ada Request Custom</h3>
          <p className="mt-1 text-body-sm text-ink-muted">
            Klik &ldquo;Buat Request Baru&rdquo; untuk memesan action figure 3D printing kustom.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const badge = STATUS_BADGES[item.status] || {
              label: item.status,
              cls: 'bg-gray-100 text-gray-700',
            }
            const canApprove = item.status === 'QUOTED' && item.quotedPrice > 0
            const canCancel = ['SUBMITTED', 'REVIEWING', 'QUOTED'].includes(item.status)
            return (
              <div
                key={item.id}
                className="rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-caption font-semibold text-brand-rose">
                      {item.requestNumber}
                    </p>
                    <h3 className="text-h3 font-bold text-ink-base">{item.title}</h3>
                    <p className="mt-0.5 text-caption text-ink-muted">
                      {item.categoryName} • {item.scaleSize} • {item.finishType}
                    </p>
                  </div>
                  <span className={`rounded-av-pill px-3 py-1 text-caption font-semibold ${badge.cls}`}>
                    {badge.label}
                  </span>
                </div>

                <p className="mt-3 text-body-sm text-ink-base">{item.description}</p>

                <div className="mt-3 flex flex-wrap gap-4 text-body-sm">
                  {item.budgetEstimate && (
                    <span className="text-ink-muted">
                      Est. Budget: <strong>{formatRupiah(item.budgetEstimate)}</strong>
                    </span>
                  )}
                  {item.quotedPrice && (
                    <span className="text-brand-rose">
                      Penawaran Admin: <strong>{formatRupiah(item.quotedPrice)}</strong>
                    </span>
                  )}
                </div>

                {item.adminNote && (
                  <div className="mt-3 rounded-av-sm border border-amber-200 bg-amber-50 p-3 text-caption text-amber-900">
                    <strong>Catatan Admin:</strong> {item.adminNote}
                  </div>
                )}

                {Array.isArray(item.images) && item.images.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {item.images.map((img) => (
                      <a
                        key={img.id}
                        href={img.imageUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="h-16 w-16 overflow-hidden rounded-av-sm border border-surface-border-soft"
                      >
                        <img
                          src={img.imageUrl}
                          alt="Referensi"
                          className="h-full w-full object-cover"
                        />
                      </a>
                    ))}
                  </div>
                )}

                {(canApprove || canCancel) && (
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-surface-border-soft pt-3">
                    {canApprove && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleRespond(item, 'APPROVE')}
                      >
                        Setujui Penawaran
                      </Button>
                    )}
                    {canCancel && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRespond(item, 'CANCEL')}
                      >
                        Batalkan Request
                      </Button>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
