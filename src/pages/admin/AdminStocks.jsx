import { useEffect, useMemo, useState } from 'react'
import { Edit2, Plus, Power, Search, Trash2, X } from 'lucide-react'
import { Badge, Button, EmptyState, Input } from '../../components/index.js'
import { CATEGORIES } from '../../data/categories.js'
import { getApiErrorMessage } from '../../lib/api.js'
import { formatRupiah } from '../../lib/format.js'
import { useProductStore } from '../../store/productStore.js'
import { useToastStore } from '../../store/toastStore.js'

const FILTERS = [
  { key: 'ALL', label: 'All Stock' },
  { key: 'HIGHEST', label: 'Highest' },
  { key: 'LOWEST', label: 'Lowest' },
  { key: 'OUT', label: 'Out of Stock' },
]

const EMPTY_FORM = {
  name: '',
  category: 'Anime',
  series: '',
  price: 1250000,
  deluxePriceDelta: 300000,
  stock: 10,
  imageUrl: '',
  description: '',
  featured: false,
  isActive: true,
}

/**
 * Halaman Admin Stocks (CRUD Produk + Varian) — terhubung penuh ke `/api/v1/admin/products`.
 */
export default function AdminStocks() {
  const {
    adminProducts,
    products: publicProducts,
    categories,
    fetchAdminProducts,
    fetchCategories,
    addProduct,
    updateProduct,
    toggleProductActive,
    deleteProduct,
  } = useProductStore()
  const pushToast = useToastStore((s) => s.push)

  const products = adminProducts.length > 0 ? adminProducts : publicProducts

  useEffect(() => {
    fetchCategories()
    fetchAdminProducts()
  }, [fetchCategories, fetchAdminProducts])

  const [filter, setFilter] = useState('ALL')
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const filtered = useMemo(() => {
    let list = [...products]
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          String(p.sku || p.id).toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q),
      )
    }

    if (filter === 'OUT') {
      list = list.filter((p) => p.stock <= 0)
    } else if (filter === 'HIGHEST') {
      list.sort((a, b) => b.stock - a.stock)
    } else if (filter === 'LOWEST') {
      list.sort((a, b) => a.stock - b.stock)
    }
    return list
  }, [products, filter, search])

  const openAdd = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setFormError('')
    setModalOpen(true)
  }

  const openEdit = (product) => {
    setEditing(product)
    setForm({
      name: product.name,
      category: product.category,
      series: product.series || '',
      price: product.price,
      deluxePriceDelta: product.deluxePriceDelta || 0,
      stock: product.stock,
      imageUrl: product.primaryImage || product.image || '',
      description: product.description || '',
      featured: Boolean(product.featured),
      isActive: product.isActive !== false,
    })
    setFormError('')
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) {
      setFormError('Nama produk wajib diisi.')
      return
    }
    if (Number(form.price) <= 0) {
      setFormError('Harga harus lebih dari 0.')
      return
    }
    setIsSaving(true)
    try {
      if (editing) {
        await updateProduct(editing.id, form)
        pushToast({ variant: 'success', title: 'Produk diperbarui', message: form.name })
      } else {
        await addProduct(form)
        pushToast({ variant: 'success', title: 'Produk ditambahkan', message: form.name })
      }
      setModalOpen(false)
      setFormError('')
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Gagal menyimpan produk.'))
    } finally {
      setIsSaving(false)
    }
  }

  const handleToggleActive = async (product) => {
    try {
      await toggleProductActive(product.id)
      const nextState = product.isActive === false ? 'diaktifkan' : 'dinonaktifkan'
      pushToast({
        variant: 'info',
        title: `Produk ${nextState}`,
        message: product.name,
      })
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Gagal mengubah status produk',
        message: getApiErrorMessage(err),
      })
    }
  }

  const handleDelete = async (product) => {
    try {
      await deleteProduct(product.id)
      pushToast({
        variant: 'warning',
        title: 'Produk dinonaktifkan (soft-delete)',
        message: product.name,
      })
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Gagal menghapus produk',
        message: getApiErrorMessage(err),
      })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-h1 font-bold text-ink-pure sm:text-display">Stocks</h1>
        <Button variant="admin" onClick={openAdd}>
          <Plus className="h-4 w-4" /> Tambah Produk
        </Button>
      </div>

      {/* Filter Bar — mengikuti 111800.png */}
      <div className="flex flex-col gap-3 rounded-av-md border-2 border-admin-card-border bg-surface-white p-4 shadow-av-admin-card lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          {FILTERS.map((f) => {
            const active = filter === f.key
            const isOut = f.key === 'OUT'
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                className={[
                  'rounded-av-sm px-4 py-1.5 text-caption font-semibold transition',
                  isOut
                    ? active
                      ? 'border-2 border-admin-active-prd bg-admin-pill-dark text-white'
                      : 'bg-admin-pill-dark text-white hover:brightness-95'
                    : active
                      ? 'border-2 border-admin-active-prd bg-surface-white text-admin-active-prd'
                      : 'bg-admin-pill text-ink-base hover:bg-surface-blush',
                ].join(' ')}
              >
                {f.label}
              </button>
            )
          })}
        </div>

        <div className="w-full lg:w-72">
          <Input
            variant="search"
            placeholder="Search product ID or name..."
            leftIcon={Search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-av-md border-2 border-admin-card-border bg-surface-white shadow-av-admin-card">
        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="Produk tidak ditemukan"
              description="Coba ubah filter stok atau kata kunci pencarian."
              actionLabel="Reset Filter"
              onAction={() => {
                setFilter('ALL')
                setSearch('')
              }}
              className="border-none shadow-none"
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-body-sm">
              <thead>
                <tr className="border-b border-ink-pure/20 bg-surface-white text-ink-pure">
                  <th className="px-5 py-3.5 font-bold">Product ID</th>
                  <th className="px-5 py-3.5 font-bold">Product Name</th>
                  <th className="px-5 py-3.5 font-bold">Category</th>
                  <th className="px-5 py-3.5 font-bold">Stock</th>
                  <th className="px-5 py-3.5 font-bold">Price (Std / Dlx)</th>
                  <th className="px-5 py-3.5 font-bold">Status</th>
                  <th className="px-5 py-3.5 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((product, idx) => {
                  const isActive = product.isActive !== false
                  const out = product.stock <= 0
                  return (
                    <tr
                      key={product.id}
                      className={`border-b border-ink-pure/15 last:border-b-0 ${
                        idx % 2 === 1 ? 'bg-admin-stripe' : 'bg-surface-white'
                      } ${!isActive ? 'opacity-60' : ''}`}
                    >
                      <td className="px-5 py-3.5 font-mono text-caption font-semibold uppercase text-ink-pure">
                        {product.sku || product.id}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-ink-pure">
                        {product.name}
                      </td>
                      <td className="px-5 py-3.5 text-ink-muted">{product.category}</td>
                      <td className="px-5 py-3.5 tabular-nums font-semibold text-ink-pure">
                        {product.stock}
                      </td>
                      <td className="px-5 py-3.5 tabular-nums">
                        <span className="font-semibold text-ink-pure">
                          {formatRupiah(product.price)}
                        </span>
                        <span className="block text-micro font-normal text-ink-muted">
                          Dlx: {formatRupiah(product.price + (product.deluxePriceDelta || 0))}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        {!isActive ? (
                          <Badge variant="cancelled">Inactive</Badge>
                        ) : out ? (
                          <Badge variant="outOfStock">Out of Stock</Badge>
                        ) : (
                          <Badge variant="inStock">In Stock</Badge>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(product)}
                            aria-label={`Edit ${product.name}`}
                            className="rounded-av-xs p-2 text-ink-muted transition hover:bg-admin-pill hover:text-admin-active-prd"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleActive(product)}
                            aria-label={isActive ? `Nonaktifkan ${product.name}` : `Aktifkan ${product.name}`}
                            title={isActive ? 'Nonaktifkan' : 'Aktifkan'}
                            className="rounded-av-xs p-2 text-ink-muted transition hover:bg-admin-pill hover:text-brand-plum"
                          >
                            <Power className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(product)}
                            aria-label={`Hapus ${product.name}`}
                            className="rounded-av-xs p-2 text-ink-muted transition hover:bg-status-cancelled-bg hover:text-status-cancelled-text"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-av-lg border-2 border-admin-card-border bg-surface-white p-6 shadow-av-card-hover"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Tutup modal"
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 rounded-av-xs p-1 text-ink-placeholder hover:bg-surface-soft hover:text-admin-active-prd"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="text-h2 font-bold text-ink-pure">
              {editing ? 'Edit Produk' : 'Tambah Produk'}
            </h2>
            <p className="mt-0.5 text-caption text-ink-muted">
              Atur detail figur, stok, serta harga varian Standard &amp; Deluxe (Rupiah).
            </p>

            <form onSubmit={handleSave} className="mt-5 space-y-3.5">
              <Input
                label="Nama Produk"
                placeholder="e.g. Gundam Unicorn - Destroy Mode"
                value={form.name}
                onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-body-sm font-medium text-ink-plum">
                    Kategori
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm((s) => ({ ...s, category: e.target.value }))}
                    className="w-full rounded-av-sm border border-surface-border bg-surface-white px-4 py-2.5 text-body-sm text-ink-base focus:border-brand-focus-ring focus:outline-none focus:shadow-av-focus"
                  >
                    {(categories.length ? categories : CATEGORIES).map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <Input
                  label="Seri"
                  placeholder="e.g. MOBILE SUIT GUNDAM"
                  value={form.series}
                  onChange={(e) => setForm((s) => ({ ...s, series: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Input
                  label="Harga Standard (Rp)"
                  type="number"
                  min={0}
                  step={10000}
                  value={form.price}
                  onChange={(e) => setForm((s) => ({ ...s, price: e.target.value }))}
                />
                <Input
                  label="+ Varian Deluxe (Rp)"
                  type="number"
                  min={0}
                  step={10000}
                  value={form.deluxePriceDelta}
                  onChange={(e) =>
                    setForm((s) => ({ ...s, deluxePriceDelta: e.target.value }))
                  }
                />
                <Input
                  label="Stok"
                  type="number"
                  min={0}
                  value={form.stock}
                  onChange={(e) => setForm((s) => ({ ...s, stock: e.target.value }))}
                />
              </div>

              <Input
                label="URL Gambar Produk (opsional)"
                placeholder="https://images.unsplash.com/..."
                value={form.imageUrl}
                onChange={(e) => setForm((s) => ({ ...s, imageUrl: e.target.value }))}
              />

              <div>
                <label className="mb-1.5 block text-body-sm font-medium text-ink-plum">
                  Deskripsi Singkat
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))}
                  placeholder="Deskripsi figur hasil 3D printing..."
                  className="w-full rounded-av-sm border border-surface-border bg-surface-white px-4 py-2.5 text-body-sm text-ink-base placeholder:text-ink-placeholder focus:border-brand-focus-ring focus:outline-none focus:shadow-av-focus"
                />
              </div>

              <div className="flex flex-wrap gap-5 pt-1 text-body-sm text-ink-base">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm((s) => ({ ...s, featured: e.target.checked }))}
                    className="h-4 w-4 accent-admin-active-prd"
                  />
                  Featured di Beranda
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm((s) => ({ ...s, isActive: e.target.checked }))}
                    className="h-4 w-4 accent-admin-active-prd"
                  />
                  Aktif di Katalog
                </label>
              </div>

              {formError && (
                <p className="text-caption font-medium text-status-cancelled-text">
                  {formError}
                </p>
              )}

              <div className="flex flex-wrap gap-3 pt-2">
                <Button type="submit" variant="admin" disabled={isSaving}>
                  {isSaving ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Tambah Produk'}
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
