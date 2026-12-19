import { useState } from 'react'
import { Check, Plus, X } from 'lucide-react'
import { Badge, Button, Input } from '../components/index.js'
import { usePaymentStore } from '../store/paymentStore.js'
import { useToastStore } from '../store/toastStore.js'

const PAYMENT_TYPES = ['E-Wallet', 'Transfer Bank', 'QRIS']

/**
 * Halaman Metode Pembayaran — mengikuti Customer web / 14 Metode Pembayaran (122126.png)
 * Hanya simulasi (QRIS, Transfer Bank, E-Wallet) tanpa kartu kredit / payment gateway asli.
 */
export default function PaymentMethods() {
  const { methods, setDefault, updateMethod, addMethod, deleteMethod } = usePaymentStore()
  const pushToast = useToastStore((s) => s.push)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [type, setType] = useState('E-Wallet')
  const [label, setLabel] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [error, setError] = useState('')

  const openAdd = () => {
    setEditing(null)
    setType('E-Wallet')
    setLabel('')
    setSubtitle('+62 ')
    setError('')
    setModalOpen(true)
  }

  const openEdit = (method) => {
    setEditing(method)
    setType(method.type)
    setLabel(method.label)
    setSubtitle(method.subtitle)
    setError('')
    setModalOpen(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!label.trim() || !subtitle.trim()) {
      setError('Nama metode dan detail akun wajib diisi.')
      return
    }
    if (editing) {
      updateMethod(editing.id, { label, subtitle })
      pushToast({
        variant: 'success',
        title: 'Metode pembayaran diperbarui',
        message: label.trim(),
      })
    } else {
      addMethod({ type, label, subtitle })
      pushToast({
        variant: 'success',
        title: 'Metode pembayaran ditambahkan',
        message: `${label.trim()} (simulasi)`,
      })
    }
    setModalOpen(false)
    setError('')
  }

  const handleSetDefault = (method) => {
    setDefault(method.id)
    pushToast({
      variant: 'success',
      title: 'Metode utama diubah',
      message: `${method.label} dipilih sebagai default.`,
    })
  }

  const handleDelete = (method) => {
    deleteMethod(method.id)
    pushToast({
      variant: 'info',
      title: 'Metode pembayaran dihapus',
      message: method.label,
    })
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-h1 font-bold text-ink-base">Metode Pembayaran</h1>
        <p className="mt-1 text-body-sm text-ink-muted">
          Choose your preferred payment method. Payments are simulated in this version.
        </p>
      </div>

      <div className="space-y-4">
        {methods.map((method) => (
          <article
            key={method.id}
            className="flex flex-col justify-between gap-4 rounded-av-lg border border-surface-border-soft bg-surface-white p-5 shadow-av-card sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-14 shrink-0 items-center justify-center rounded-av-md bg-surface-pill text-caption font-bold text-brand-plum">
                {method.code}
              </div>
              <div>
                <h2 className="text-body-sm font-bold text-ink-base">{method.label}</h2>
                <p className="mt-0.5 text-caption text-ink-muted">{method.subtitle}</p>
                {method.badges?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {method.badges.map((b) => (
                      <Badge key={b} variant="filter" className="px-2.5 py-0.5 text-[10px]">
                        {b}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
              {method.editable && (
                <Button variant="outline" size="sm" onClick={() => openEdit(method)}>
                  Edit
                </Button>
              )}
              {method.isDefault ? (
                <span className="inline-flex items-center gap-1 rounded-av-pill bg-surface-pill px-3 py-1.5 text-micro font-semibold text-brand-rose">
                  <Check className="h-3.5 w-3.5" /> Default
                </span>
              ) : (
                <Button variant="outline" size="sm" onClick={() => handleSetDefault(method)}>
                  Set as default
                </Button>
              )}
            </div>
          </article>
        ))}

        <div className="pt-1">
          <Button variant="primary" onClick={openAdd}>
            <Plus className="h-4 w-4" /> Metode Pembayaran
          </Button>
        </div>
      </div>

      {/* Modal Tambah / Edit Metode Pembayaran (Simulasi) */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="relative w-full max-w-md rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card-hover"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Tutup modal"
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 rounded-av-xs p-1 text-ink-placeholder hover:bg-surface-soft hover:text-brand-rose"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="text-h2 font-bold text-ink-plum">
              {editing ? 'Edit Metode Pembayaran' : 'Tambah Metode Pembayaran'}
            </h2>
            <p className="mt-1 text-body-sm text-ink-muted">
              Simulasi saja (Transfer Bank, QRIS, atau E-Wallet). Tidak ada transaksi asli.
            </p>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              {!editing && (
                <div>
                  <label className="mb-1.5 block text-body-sm font-medium text-ink-plum">
                    Tipe Pembayaran
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full rounded-av-sm border border-surface-border bg-surface-white px-4 py-2.5 text-body-sm text-ink-base focus:border-brand-focus-ring focus:outline-none focus:shadow-av-focus"
                  >
                    {PAYMENT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <Input
                label="Nama Metode"
                placeholder="e.g. OVO / ShopeePay / Bank BRI"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
              />
              <Input
                label={type === 'E-Wallet' ? 'Nomor Akun E-Wallet' : 'Catatan / Nomor VA Simulasi'}
                placeholder={type === 'E-Wallet' ? '+62 812 3456 7890' : 'Simulasi transfer / scan QR'}
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
              />

              {error && (
                <p className="text-caption font-medium text-status-cancelled-text">{error}</p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex gap-2.5">
                  <Button type="submit" variant="primary">
                    Simpan
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                    Cancel
                  </Button>
                </div>
                {editing && editing.editable && !['pm-gopay', 'pm-dana'].includes(editing.id) && (
                  <button
                    type="button"
                    onClick={() => {
                      handleDelete(editing)
                      setModalOpen(false)
                    }}
                    className="text-caption font-semibold text-status-cancelled-text hover:underline"
                  >
                    Hapus
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
