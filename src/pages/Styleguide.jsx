import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Mail, Package, Search } from 'lucide-react'
import {
  Badge,
  Button,
  CategoryChip,
  EmptyState,
  ErrorState,
  Footer,
  Input,
  Navbar,
  ProductCard,
  ProductGridSkeleton,
  QuantityStepper,
  Toast,
  ToastContainer,
} from '../components/index.js'

const COLOR_GROUPS = [
  {
    title: 'Customer Web — Brand',
    items: [
      { name: 'brand-pink', hex: '#D85F84', bg: 'bg-brand-pink', source: 'Terukur', ref: '113842.png' },
      { name: 'brand-pink-hover', hex: '#CE4778', bg: 'bg-brand-pink-hover', source: 'Terukur', ref: '113842.png' },
      { name: 'brand-pink-active', hex: '#9A316B', bg: 'bg-brand-pink-active', source: 'Terukur', ref: '113842.png' },
      { name: 'brand-purple', hex: '#9E59B3', bg: 'bg-brand-purple', source: 'Terukur', ref: '113842.png' },
      { name: 'brand-purple-hover', hex: '#A157AF', bg: 'bg-brand-purple-hover', source: 'Terukur', ref: '113842.png' },
      { name: 'brand-purple-active', hex: '#773483', bg: 'bg-brand-purple-active', source: 'Terukur', ref: '113842.png' },
      { name: 'brand-focus-ring', hex: '#CF86AD', bg: 'bg-brand-focus-ring', source: 'Terukur', ref: '113842.png' },
      { name: 'brand-plum', hex: '#612B51', bg: 'bg-brand-plum', source: 'Terukur', ref: '112650.png' },
      { name: 'brand-rose', hex: '#AB517B', bg: 'bg-brand-rose', source: 'Terukur', ref: '112715.png' },
      { name: 'brand-muted', hex: '#815C6F', bg: 'bg-brand-muted', source: 'Terukur', ref: '112650.png' },
    ],
  },
  {
    title: 'Admin Panel',
    items: [
      { name: 'admin-active', hex: '#E0257D', bg: 'bg-admin-active', source: 'Terukur', ref: '111746.png' },
      { name: 'admin-active-prd', hex: '#E11D74', bg: 'bg-admin-active-prd', source: 'PRD', ref: 'prd.md' },
      { name: 'admin-sidebar-top', hex: '#FAC1D6', bg: 'bg-admin-sidebar-top', source: 'Terukur', ref: '111746.png' },
      { name: 'admin-card-border', hex: '#F4B7CA', bg: 'bg-admin-card-border', source: 'Terukur', ref: '111746.png' },
      { name: 'admin-coral', hex: '#E5848B', bg: 'bg-admin-coral', source: 'Terukur', ref: '111820.png' },
    ],
  },
]

const SAMPLE_PRODUCTS = [
  { id: 'p-1', name: 'Phainon - Eternal Edition Statue', rating: 4.9, reviewCount: 9999, price: 1250000, stock: 12 },
  { id: 'p-2', name: 'RX-78-2 Gundam - Perfect Grade', rating: 4.9, reviewCount: 9999, price: 1250000, stock: 5 },
  { id: 'p-3', name: 'Godzilla - King of the Monsters', rating: 4.9, reviewCount: 9999, price: 1250000, stock: 3 },
  { id: 'p-4', name: 'Jin Kazama - Tekken Figure', rating: 4.9, reviewCount: 9999, price: 1250000, stock: 0 },
]

const CATEGORIES = [
  { code: 'ME', label: 'Mecha' },
  { code: 'AN', label: 'Anime' },
  { code: 'HE', label: 'Heroes' },
  { code: 'KA', label: 'Kaiju' },
]

function SourceBadge({ source }) {
  const styles =
    source === 'Terukur'
      ? 'bg-status-delivered-bg text-status-delivered-text'
      : source === 'PRD'
        ? 'bg-status-shipped-bg text-status-shipped-text'
        : 'bg-status-pending-bg text-status-pending-text'
  return (
    <span className={`inline-flex items-center rounded-av-pill px-2 py-0.5 text-micro ${styles}`}>
      {source}
    </span>
  )
}

export default function Styleguide() {
  const [copied, setCopied] = useState(null)
  const [wishlistIds, setWishlistIds] = useState(['p-2'])
  const [activeCategory, setActiveCategory] = useState('Mecha')
  const [qty, setQty] = useState(3)
  const [qtyMax, setQtyMax] = useState(12)
  const [toasts, setToasts] = useState([])
  const [navSearch, setNavSearch] = useState('')

  const pushToast = (variant, title, message) => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, variant, title, message }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id))
    }, 3500)
  }

  const toggleWishlist = (product) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(product.id)
      pushToast(
        exists ? 'info' : 'success',
        exists ? 'Dihapus dari Wishlist' : 'Ditambahkan ke Wishlist',
        product.name,
      )
      return exists ? prev.filter((id) => id !== product.id) : [...prev, product.id]
    })
  }

  const handleCopy = (hex) => {
    navigator.clipboard?.writeText(hex)
    setCopied(hex)
    setTimeout(() => setCopied(null), 1200)
  }

  return (
    <div className="min-h-screen bg-customer-canvas-bg text-ink-base">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-surface-border bg-surface-white/90 backdrop-blur">
        <div className="mx-auto flex h-navbar-h max-w-container-max items-center justify-between px-6">
          <div>
            <p className="text-micro uppercase tracking-wider text-brand-rose">
              ActionVerse · Halaman Sementara
            </p>
            <h1 className="text-h3 text-ink-plum">Components &amp; Design Token Styleguide</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-av-pill border border-surface-border bg-surface-soft px-3 py-1 text-caption text-ink-muted md:inline-flex">
              Acuan: Screenshot /design
            </span>
            <Link to="/">
              <Button variant="outline" size="sm">
                Kembali
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-container-max space-y-10 px-6 py-section-y">
        {/* 1. Button */}
        <section className="rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-h2 text-ink-plum">Button</h2>
              <p className="mt-0.5 text-caption text-ink-muted">
                Semua varian dan state (Default, Hover, Focus, Active, Disabled) — acuan <code>113842.png</code>.
              </p>
            </div>
            <SourceBadge source="Terukur" />
          </div>

          <div className="space-y-5">
            <div>
              <p className="mb-2.5 text-caption font-semibold text-ink-muted">Primary (Gradient)</p>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary">Default</Button>
                <Button variant="primary" forceState="hover">Hover</Button>
                <Button variant="primary" forceState="focus">Focus</Button>
                <Button variant="primary" forceState="active">Active</Button>
                <Button variant="primary" disabled>Disabled</Button>
              </div>
            </div>

            <div>
              <p className="mb-2.5 text-caption font-semibold text-ink-muted">Outline (Rose)</p>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="outline">Default</Button>
                <Button variant="outline" forceState="hover">Hover</Button>
                <Button variant="outline" forceState="focus">Focus</Button>
                <Button variant="outline" forceState="active">Active</Button>
                <Button variant="outline" disabled>Disabled</Button>
              </div>
            </div>

            <div>
              <p className="mb-2.5 text-caption font-semibold text-ink-muted">Outline Purple, Ghost, Filter &amp; Admin</p>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="outlinePurple">Outline Purple</Button>
                <Button variant="outlinePurple" forceState="focus">Focus</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="filter">All Items</Button>
                <Button variant="admin">Admin Active</Button>
                <Button variant="adminCoral">Save</Button>
                <Button variant="admin" disabled>Admin Disabled</Button>
              </div>
            </div>

            <div>
              <p className="mb-2.5 text-caption font-semibold text-ink-muted">Sizes &amp; Pill</p>
              <div className="flex flex-wrap items-center gap-3">
                <Button size="sm">Small</Button>
                <Button size="md">Medium</Button>
                <Button size="lg">Large</Button>
                <Button size="md" pill>Pill Primary</Button>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Input */}
        <section className="rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-h2 text-ink-plum">Input</h2>
              <p className="mt-0.5 text-caption text-ink-muted">
                Default, Focus, Error, Disabled, Search, Admin Login (<code>111659.png</code>), dan Admin Settings (<code>111820.png</code>).
              </p>
            </div>
            <SourceBadge source="Terukur" />
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            <Input label="Default" placeholder="Email address" leftIcon={Mail} />
            <Input label="Focus State" placeholder="you@example.com" forceState="focus" />
            <Input label="Error State" defaultValue="bukan-email" error="Format email tidak valid." />
            <Input label="Disabled State" placeholder="Tidak dapat diubah" disabled />
            <Input
              label="Search Input"
              variant="search"
              placeholder="Search figures, statues, universes..."
              leftIcon={Search}
            />
            <Input
              label="Admin Login (Pill Shadow)"
              variant="adminLogin"
              placeholder="ID"
              helperText="Shadow tint #E6CBD3"
            />
            <Input
              label="Admin Settings"
              variant="adminSettings"
              placeholder="Name"
            />
          </div>
        </section>

        {/* 3. Navbar */}
        <section className="rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-h2 text-ink-plum">Navbar</h2>
              <p className="mt-0.5 text-caption text-ink-muted">
                Mode Logged-out &amp; Logged-in — acuan <code>113842.png</code>, <code>112715.png</code>, <code>112914.png</code>.
                <span className="ml-1 text-status-pending-text">(Logo SVG placeholder sementara)</span>
              </p>
            </div>
            <SourceBadge source="Terukur" />
          </div>

          <div className="space-y-4">
            <div className="rounded-av-md border border-surface-border-soft bg-surface-soft p-2">
              <p className="mb-2 px-2 text-micro text-ink-muted">Logged-out</p>
              <Navbar
                previewMode
                searchValue={navSearch}
                onSearchChange={setNavSearch}
                onSearchSubmit={(q) => pushToast('info', 'Search', `Mencari: "${q || 'semua'}"`)}
                onLoginClick={() => pushToast('info', 'Login', 'Tombol Login diklik')}
                onSignUpClick={() => pushToast('info', 'Sign Up', 'Tombol Sign Up diklik')}
              />
            </div>

            <div className="rounded-av-md border border-surface-border-soft bg-surface-soft p-2">
              <p className="mb-2 px-2 text-micro text-ink-muted">Logged-in (Cart count &amp; avatar)</p>
              <Navbar
                previewMode
                isAuthenticated
                cartCount={qty}
                activePath="/wishlist"
                onSearchSubmit={(q) => pushToast('info', 'Search', `Mencari: "${q || 'semua'}"`)}
                onProfileClick={() => pushToast('info', 'Profile', 'Membuka menu profil')}
              />
            </div>
          </div>
        </section>

        {/* 4. ProductCard */}
        <section className="rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-h2 text-ink-plum">ProductCard</h2>
              <p className="mt-0.5 text-caption text-ink-muted">
                Default, Hover, Focus, Active, dan Out of Stock / Disabled — klik hati untuk uji toggle wishlist.
              </p>
            </div>
            <SourceBadge source="Terukur" />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="mb-2 text-micro text-ink-muted">Default (Interactive)</p>
              <ProductCard
                product={SAMPLE_PRODUCTS[0]}
                wishlisted={wishlistIds.includes(SAMPLE_PRODUCTS[0].id)}
                onToggleWishlist={toggleWishlist}
                onClick={() => pushToast('info', 'Product Detail', SAMPLE_PRODUCTS[0].name)}
              />
            </div>
            <div>
              <p className="mb-2 text-micro text-ink-muted">Hover (Wishlisted)</p>
              <ProductCard
                product={SAMPLE_PRODUCTS[1]}
                forceState="hover"
                wishlisted={wishlistIds.includes(SAMPLE_PRODUCTS[1].id)}
                onToggleWishlist={toggleWishlist}
              />
            </div>
            <div>
              <p className="mb-2 text-micro text-ink-muted">Focus (Ring #CF86AD)</p>
              <ProductCard
                product={SAMPLE_PRODUCTS[2]}
                forceState="focus"
                wishlisted={wishlistIds.includes(SAMPLE_PRODUCTS[2].id)}
                onToggleWishlist={toggleWishlist}
              />
            </div>
            <div>
              <p className="mb-2 text-micro text-ink-muted">Out of Stock / Active Border</p>
              <ProductCard
                product={SAMPLE_PRODUCTS[3]}
                forceState="active"
                wishlisted={wishlistIds.includes(SAMPLE_PRODUCTS[3].id)}
                onToggleWishlist={toggleWishlist}
              />
            </div>
          </div>
        </section>

        {/* 5. CategoryChip, Badge, QuantityStepper */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <section className="rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-h3 text-ink-plum">CategoryChip</h2>
              <SourceBadge source="Terukur" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              {CATEGORIES.map((cat) => (
                <CategoryChip
                  key={cat.code}
                  code={cat.code}
                  label={cat.label}
                  active={activeCategory === cat.label}
                  onClick={() => setActiveCategory(cat.label)}
                />
              ))}
            </div>
            <p className="mt-3 text-caption text-ink-muted">
              Aktif: <strong className="text-brand-rose">{activeCategory}</strong> (klik untuk ganti)
            </p>
          </section>

          <section className="rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-h3 text-ink-plum">Badge</h2>
              <SourceBadge source="Terukur" />
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="delivered" uppercase>Delivered</Badge>
              <Badge variant="deliveredSoft">Delivered</Badge>
              <Badge variant="shipped" uppercase>Shipped</Badge>
              <Badge variant="pending" uppercase>Pending</Badge>
              <Badge variant="processing" uppercase>Processing*</Badge>
              <Badge variant="cancelled" uppercase>Cancelled*</Badge>
              <Badge variant="inStock">In Stock</Badge>
              <Badge variant="outOfStock">Out of Stock</Badge>
              <Badge variant="filter">All Items</Badge>
              <Badge variant="filterActive">All Stock</Badge>
            </div>
            <p className="mt-3 text-micro font-normal text-ink-muted">
              *PROCESSING &amp; CANCELLED berwarna perkiraan.
            </p>
          </section>

          <section className="rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-h3 text-ink-plum">QuantityStepper</h2>
              <SourceBadge source="Terukur" />
            </div>
            <div className="space-y-4">
              <div>
                <p className="mb-1.5 text-caption text-ink-muted">Normal (min 1, max 5)</p>
                <QuantityStepper value={qty} min={1} max={5} onChange={setQty} />
              </div>
              <div>
                <p className="mb-1.5 text-caption text-ink-muted">Stock Limit (acuan 114310.png)</p>
                <QuantityStepper value={qtyMax} min={1} max={12} onChange={setQtyMax} />
              </div>
              <div>
                <p className="mb-1.5 text-caption text-ink-muted">Disabled</p>
                <QuantityStepper value={1} disabled />
              </div>
            </div>
          </section>
        </div>

        {/* 6. Skeleton */}
        <section className="rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-h2 text-ink-plum">Skeleton (Loading State)</h2>
              <p className="mt-0.5 text-caption text-ink-muted">Acuan <code>114009.png</code> (05 Search result · Loading).</p>
            </div>
            <SourceBadge source="Terukur" />
          </div>
          <ProductGridSkeleton count={4} label="Loading search..." />
        </section>

        {/* 7. EmptyState & ErrorState */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-h3 text-ink-plum">EmptyState (114017.png / 114501.png)</h2>
              <SourceBadge source="Terukur" />
            </div>
            <EmptyState
              icon={Search}
              title="No figures found"
              description="Try another search or clear your filters."
              actionLabel="Clear search"
              onAction={() => pushToast('info', 'Filter direset', 'Menampilkan semua figur.')}
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-h3 text-ink-plum">ErrorState (114024.png)</h2>
              <SourceBadge source="Terukur" />
            </div>
            <ErrorState
              title="Couldn't load data"
              description="Something went wrong. Please try again."
              actionLabel="Try Again"
              onRetry={() => pushToast('warning', 'Memuat ulang...', 'Mencoba mengambil data kembali.')}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <EmptyState
            icon={Package}
            title="No cancelled orders"
            description="Orders with this status will appear here."
            actionLabel="All Orders"
            onAction={() => pushToast('info', 'Order History', 'Menampilkan semua pesanan.')}
          />

          {/* 8. Toast */}
          <section className="rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-h3 text-ink-plum">Toast</h2>
              <SourceBadge source="Perkiraan" />
            </div>
            <div className="space-y-2.5">
              <Toast
                variant="success"
                title="Berhasil"
                message="Produk ditambahkan ke keranjang."
                onClose={() => pushToast('info', 'Toast ditutup', 'Contoh dismiss toast success.')}
              />
              <Toast
                variant="error"
                title="Gagal"
                message="Tidak dapat menyimpan perubahan."
                onClose={() => pushToast('info', 'Toast ditutup', 'Contoh dismiss toast error.')}
              />
              <Toast
                variant="warning"
                title="Batas Stok"
                message="Max stock reached!"
                onClose={() => pushToast('info', 'Toast ditutup', 'Contoh dismiss toast warning.')}
              />
              <Toast
                variant="info"
                title="Info"
                message="Simulasi pembayaran QRIS siap."
                onClose={() => pushToast('info', 'Toast ditutup', 'Contoh dismiss toast info.')}
              />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button size="sm" onClick={() => pushToast('success', 'Berhasil', 'Aksi berhasil dijalankan.')}>
                Uji Success Toast
              </Button>
              <Button size="sm" variant="outline" onClick={() => pushToast('error', 'Error', 'Contoh pesan gagal.')}>
                Uji Error Toast
              </Button>
            </div>
          </section>
        </div>

        {/* 9. Color Token Ringkas */}
        <section className="space-y-4">
          <h2 className="text-h2 text-ink-plum">Token Warna Inti (Klik untuk salin)</h2>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {COLOR_GROUPS.map((group) => (
              <div key={group.title} className="rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card">
                <h3 className="mb-3 text-h3 text-ink-base">{group.title}</h3>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {group.items.map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => handleCopy(item.hex)}
                      className="overflow-hidden rounded-av-md border border-surface-border-soft text-left transition hover:border-brand-focus-ring"
                    >
                      <div className={`relative h-12 ${item.bg} border-b border-black/5`}>
                        {copied === item.hex && (
                          <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-micro text-white">
                            <Check className="mr-1 h-3 w-3" /> Copied
                          </span>
                        )}
                      </div>
                      <div className="p-2">
                        <p className="truncate text-micro font-semibold text-ink-base">{item.name}</p>
                        <p className="font-mono text-micro font-normal text-ink-muted">{item.hex}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 10. Footer */}
        <section className="rounded-av-lg border border-surface-border-soft bg-surface-white p-card-p shadow-av-card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-h2 text-ink-plum">Footer</h2>
            <SourceBadge source="Terukur" />
          </div>
          <div className="overflow-hidden rounded-av-md border border-surface-border-soft">
            <Footer />
          </div>
        </section>
      </main>

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((item) => item.id !== id))}
      />
    </div>
  )
}
