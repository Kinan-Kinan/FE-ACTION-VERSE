import { useEffect, useState } from 'react'
import { MapPin, Plus, X } from 'lucide-react'
import { Button, EmptyState, Input } from '../components/index.js'
import { getApiErrorMessage } from '../lib/api.js'
import { useAddressStore } from '../store/addressStore.js'
import { useAuthStore } from '../store/authStore.js'
import { useToastStore } from '../store/toastStore.js'

const EMPTY_FORM = {
  label: '',
  recipientName: '',
  phone: '+62 ',
  fullAddress: '',
  city: '',
  postalCode: '',
  isDefault: false,
}

/**
 * Halaman Alamat Pengiriman — mengikuti 13 Alamat pengiriman (112925.png) & Address form (113803.png)
 * Mendukung CRUD lengkap + penanda alamat utama (Default).
 */
export default function Addresses() {
  const user = useAuthStore((s) => s.user)
  const { addresses, fetchAddresses, addAddress, updateAddress, deleteAddress, setDefaultAddress } =
    useAddressStore()
  const pushToast = useToastStore((s) => s.push)

  useEffect(() => {
    fetchAddresses()
  }, [fetchAddresses])

  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')

  const openAddModal = () => {
    setEditingId(null)
    setForm({ ...EMPTY_FORM, recipientName: user?.name || '' })
    setError('')
    setModalOpen(true)
  }

  const openEditModal = (addr) => {
    setEditingId(addr.id)
    setForm({
      label: addr.label,
      recipientName: addr.recipientName,
      phone: addr.phone,
      fullAddress: addr.fullAddress,
      city: addr.city,
      postalCode: addr.postalCode,
      isDefault: Boolean(addr.isDefault),
    })
    setError('')
    setModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (
      !form.label.trim() ||
      !form.recipientName.trim() ||
      !form.phone.trim() ||
      !form.fullAddress.trim() ||
      !form.city.trim() ||
      !form.postalCode.trim()
    ) {
      setError('Semua kolom alamat wajib diisi.')
      return
    }

    try {
      if (editingId) {
        await updateAddress(editingId, form)
        pushToast({ variant: 'success', title: 'Alamat diperbarui', message: form.label })
      } else {
        await addAddress(form)
        pushToast({ variant: 'success', title: 'Alamat ditambahkan', message: form.label })
      }
      setModalOpen(false)
      setEditingId(null)
      setError('')
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menyimpan alamat.'))
    }
  }

  const handleDelete = async (addr) => {
    const res = await deleteAddress(addr.id)
    if (res.ok) {
      pushToast({ variant: 'info', title: 'Alamat dihapus', message: addr.label })
    } else {
      pushToast({ variant: 'error', title: 'Gagal menghapus alamat', message: res.error })
    }
  }

  const handleSetDefault = async (addr) => {
    try {
      await setDefaultAddress(addr.id)
      pushToast({
        variant: 'success',
        title: 'Alamat utama diubah',
        message: `${addr.label} sekarang menjadi alamat utama.`,
      })
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Gagal mengubah alamat utama',
        message: getApiErrorMessage(err),
      })
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-h1 font-bold text-ink-base">Alamat Pengiriman</h1>
        <p className="mt-1 text-body-sm text-ink-muted">
          Simpan alamat untuk checkout yang lebih cepat.
        </p>
      </div>

      {addresses.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="Belum ada alamat tersimpan"
          description="Tambahkan alamat pengiriman agar proses checkout lebih cepat."
          actionLabel="+ Tambahkan Alamat"
          onAction={openAddModal}
        />
      ) : (
        <div className="space-y-4">
          {addresses.map((addr) => (
            <article
              key={addr.id}
              className="flex flex-col justify-between gap-4 rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card sm:flex-row sm:items-start"
            >
              <div className="space-y-1">
                <h2 className="text-body font-bold text-ink-base">{addr.label}</h2>
                {addr.isDefault && (
                  <p className="text-caption font-bold text-brand-rose">Default</p>
                )}
                <p className="pt-0.5 text-body-sm font-semibold text-ink-base">
                  {addr.recipientName} · {addr.phone}
                </p>
                <p className="text-body-sm text-ink-muted">
                  {addr.fullAddress}, {addr.city} {addr.postalCode}
                </p>
              </div>

              <div className="flex shrink-0 flex-row items-center gap-2 sm:w-36 sm:flex-col sm:items-stretch">
                <Button variant="outline" size="sm" onClick={() => openEditModal(addr)}>
                  Edit
                </Button>
                {!addr.isDefault && (
                  <Button variant="outline" size="sm" onClick={() => handleSetDefault(addr)}>
                    Set as default
                  </Button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(addr)}
                  className="py-1 text-center text-caption font-semibold text-brand-rose hover:underline"
                >
                  Delete
                </button>
              </div>
            </article>
          ))}

          <div>
            <Button variant="primary" onClick={openAddModal}>
              <Plus className="h-4 w-4" /> Tambahkan Alamat
            </Button>
          </div>
        </div>
      )}

      {/* Modal Tambah / Edit Alamat — mengikuti 113803.png */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card-hover"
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
              {editingId ? 'Edit Alamat' : 'Tambahkan Alamat'}
            </h2>
            <p className="mt-1 text-body-sm text-ink-muted">
              Save a shipping address for your next order.
            </p>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <Input
                label="Label"
                placeholder="e.g. Home"
                value={form.label}
                onChange={(e) => setForm((s) => ({ ...s, label: e.target.value }))}
              />
              <Input
                label="Recipient Name"
                placeholder="Full name"
                value={form.recipientName}
                onChange={(e) => setForm((s) => ({ ...s, recipientName: e.target.value }))}
              />
              <Input
                label="Phone"
                placeholder="+62"
                value={form.phone}
                onChange={(e) => setForm((s) => ({ ...s, phone: e.target.value }))}
              />
              <Input
                label="Full Address"
                placeholder="Street, house number, district"
                value={form.fullAddress}
                onChange={(e) => setForm((s) => ({ ...s, fullAddress: e.target.value }))}
              />
              <Input
                label="City"
                placeholder="City"
                value={form.city}
                onChange={(e) => setForm((s) => ({ ...s, city: e.target.value }))}
              />
              <Input
                label="Postal Code"
                placeholder="Postal code"
                value={form.postalCode}
                onChange={(e) => setForm((s) => ({ ...s, postalCode: e.target.value }))}
              />

              {/* Toggle Switch */}
              <div className="flex items-center gap-3 pt-1">
                <span className="text-body-sm font-semibold text-ink-plum">Set as default</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={form.isDefault}
                  onClick={() => setForm((s) => ({ ...s, isDefault: !s.isDefault }))}
                  className={`relative h-6 w-11 rounded-av-pill transition-colors ${
                    form.isDefault ? 'bg-brand-toggle-on' : 'bg-brand-toggle-off'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-av-pill bg-white transition-transform ${
                      form.isDefault ? 'left-5' : 'left-0.5'
                    }`}
                  />
                </button>
              </div>

              {error && (
                <p className="text-caption font-medium text-status-cancelled-text">{error}</p>
              )}

              <div className="flex flex-wrap gap-3 pt-2">
                <Button type="submit" variant="primary">
                  Save Address
                </Button>
                <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
