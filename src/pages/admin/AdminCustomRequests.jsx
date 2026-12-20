import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { Button, Input } from '../../components/index.js'
import { api, getApiErrorMessage } from '../../lib/api.js'
import { formatRupiah } from '../../lib/format.js'
import { useToastStore } from '../../store/toastStore.js'

const STATUSES = [
  'ALL',
  'SUBMITTED',
  'REVIEWING',
  'QUOTED',
  'APPROVED',
  'IN_PRODUCTION',
  'COMPLETED',
  'REJECTED',
]

const ADMIN_UPDATABLE = ['REVIEWING', 'QUOTED', 'IN_PRODUCTION', 'COMPLETED', 'REJECTED']

export default function AdminCustomRequests() {
  const pushToast = useToastStore((s) => s.push)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [selected, setSelected] = useState(null)

  const [nextStatus, setNextStatus] = useState('REVIEWING')
  const [quotedPrice, setQuotedPrice] = useState('')
  const [adminNote, setAdminNote] = useState('')
  const [saving, setSaving] = useState(false)

  const fetchItems = async (st = statusFilter, q = search) => {
    setLoading(true)
    try {
      const params = {}
      if (st && st !== 'ALL') params.status = st
      if (q.trim()) params.search = q.trim()
      const { data } = await api.get('/admin/custom-requests', {
        params,
        useAdminToken: true,
      })
      setItems(Array.isArray(data?.data) ? data.data : [])
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Gagal memuat custom requests',
        message: getApiErrorMessage(err),
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchItems()
  }, [statusFilter])

  const openDetail = (item) => {
    setSelected(item)
    setNextStatus(ADMIN_UPDATABLE.includes(item.status) ? item.status : 'REVIEWING')
    setQuotedPrice(item.quotedPrice ? String(item.quotedPrice) : '')
    setAdminNote(item.adminNote || '')
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    if (!selected) return
    const parsedPrice = quotedPrice.trim() ? Number(quotedPrice.replace(/[^0-9]/g, '')) : undefined
    if (nextStatus === 'QUOTED' && (!parsedPrice || parsedPrice <= 0)) {
      pushToast({ variant: 'error', title: 'Harga penawaran wajib > 0 untuk status QUOTED' })
      return
    }
    if (nextStatus === 'REJECTED' && !adminNote.trim()) {
      pushToast({ variant: 'error', title: 'Catatan admin wajib diisi saat menolak request' })
      return
    }

    setSaving(true)
    try {
      await api.patch(
        `/admin/custom-requests/${selected.id}`,
        {
          status: nextStatus,
          ...(parsedPrice !== undefined ? { quotedPrice: parsedPrice } : {}),
          adminNote: adminNote.trim(),
        },
        { useAdminToken: true },
      )
      pushToast({
        variant: 'success',
        title: 'Status diperbarui',
        message: `${selected.requestNumber} -> ${nextStatus}`,
      })
      setSelected(null)
      fetchItems()
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Gagal memperbarui status',
        message: getApiErrorMessage(err),
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-h1 font-bold text-ink-pure">Custom Figure Requests</h1>
        <p className="text-body-sm text-ink-muted">
          Tinjau request 3D printing kustom, kirim penawaran harga, dan perbarui status produksi.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            fetchItems(statusFilter, search)
          }}
          className="relative flex-1 min-w-[220px]"
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nomor request, judul, atau customer..."
            className="w-full rounded-av-pill border border-admin-card-border/60 bg-surface-white py-2 pl-9 pr-4 text-body-sm focus:border-admin-active-prd focus:outline-none"
          />
        </form>
        <div className="flex flex-wrap gap-1.5">
          {STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-av-pill px-3 py-1.5 text-caption font-semibold transition ${
                statusFilter === st
                  ? 'bg-admin-active-prd text-white'
                  : 'bg-surface-white text-ink-muted hover:bg-surface-soft'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="rounded-av-lg bg-surface-white p-8 text-center text-body-sm text-ink-muted shadow-sm">
          Memuat daftar custom requests...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-av-lg bg-surface-white p-10 text-center text-body-sm text-ink-muted shadow-sm">
          Tidak ada custom request yang sesuai filter.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-av-lg border border-admin-card-border/40 bg-surface-white shadow-sm">
          <table className="w-full text-left text-body-sm">
            <thead className="border-b border-surface-border-soft bg-surface-soft/50 text-caption uppercase text-ink-muted">
              <tr>
                <th className="px-4 py-3">Request</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Spesifikasi</th>
                <th className="px-4 py-3">Penawaran</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border-soft">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-surface-soft/30">
                  <td className="px-4 py-3">
                    <p className="text-caption font-bold text-admin-active-prd">
                      {item.requestNumber}
                    </p>
                    <p className="font-semibold text-ink-pure">{item.title}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink-pure">{item.user?.name || '-'}</p>
                    <p className="text-caption text-ink-muted">{item.user?.email}</p>
                  </td>
                  <td className="px-4 py-3 text-caption text-ink-muted">
                    {item.categoryName} • {item.scaleSize} • {item.finishType}
                  </td>
                  <td className="px-4 py-3 font-semibold text-ink-pure">
                    {item.quotedPrice ? formatRupiah(item.quotedPrice) : '-'}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-av-pill bg-surface-soft px-2.5 py-1 text-caption font-semibold text-ink-plum">
                      {item.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button variant="outline" size="sm" onClick={() => openDetail(item)}>
                      Tinjau / Update
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setSelected(null)}
        >
          <form
            onSubmit={handleUpdate}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-av-xl bg-surface-white p-6 shadow-xl"
          >
            <div>
              <p className="text-caption font-bold text-admin-active-prd">
                {selected.requestNumber}
              </p>
              <h2 className="text-h3 font-bold text-ink-pure">{selected.title}</h2>
              <p className="text-caption text-ink-muted">
                {selected.user?.name} ({selected.user?.email}) • {selected.categoryName} •{' '}
                {selected.scaleSize} • {selected.finishType}
              </p>
            </div>
            <p className="rounded-av-sm bg-surface-soft/50 p-3 text-body-sm text-ink-base">
              {selected.description}
            </p>
            {Array.isArray(selected.images) && selected.images.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {selected.images.map((img) => (
                  <a
                    key={img.id}
                    href={img.imageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="h-20 w-20 overflow-hidden rounded-av-sm border"
                  >
                    <img
                      src={img.imageUrl}
                      alt="Ref"
                      className="h-full w-full object-cover"
                    />
                  </a>
                ))}
              </div>
            )}
            <div>
              <label className="mb-1 block text-caption font-semibold">Status Request</label>
              <select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
                className="w-full rounded-av-sm border border-surface-border-soft px-3 py-2 text-body-sm"
              >
                {ADMIN_UPDATABLE.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Harga Penawaran (IDR — wajib jika QUOTED)"
              type="number"
              value={quotedPrice}
              onChange={(e) => setQuotedPrice(e.target.value)}
              placeholder="Contoh: 850000"
            />
            <div>
              <label className="mb-1 block text-caption font-semibold">
                Catatan Admin (wajib jika REJECTED)
              </label>
              <textarea
                rows={3}
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                className="w-full rounded-av-sm border border-surface-border-soft px-3 py-2 text-body-sm"
                placeholder="Estimasi waktu pengerjaan atau alasan penolakan..."
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setSelected(null)}>
                Tutup
              </Button>
              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? 'Menyimpan...' : 'Simpan & Kirim Notif'}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
