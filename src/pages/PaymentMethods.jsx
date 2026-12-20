import { Check, Lock, Truck, QrCode, Landmark, Wallet } from 'lucide-react'

const PAYMENT_OPTIONS = [
  {
    id: 'COD',
    code: 'COD',
    label: 'Bayar di Tempat (COD)',
    subtitle: 'Bayar langsung secara tunai saat pesanan diterima di alamat tujuan.',
    icon: Truck,
    enabled: true,
    isDefault: true,
  },
  {
    id: 'QRIS',
    code: 'QRIS',
    label: 'QRIS',
    subtitle: 'Tidak tersedia saat ini',
    icon: QrCode,
    enabled: false,
    isDefault: false,
  },
  {
    id: 'BANK_TRANSFER',
    code: 'BANK',
    label: 'Transfer Bank (BCA / Mandiri / BNI)',
    subtitle: 'Tidak tersedia saat ini',
    icon: Landmark,
    enabled: false,
    isDefault: false,
  },
  {
    id: 'E_WALLET',
    code: 'WALLET',
    label: 'E-Wallet (GoPay / DANA)',
    subtitle: 'Tidak tersedia saat ini',
    icon: Wallet,
    enabled: false,
    isDefault: false,
  },
]

/**
 * Halaman Metode Pembayaran — selaras dengan Mobile App:
 * Bayar di Tempat (COD) aktif sebagai default; QRIS, Transfer Bank, & E-Wallet dinonaktifkan.
 */
export default function PaymentMethods() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-h1 font-bold text-ink-base">Metode Pembayaran</h1>
        <p className="mt-1 text-body-sm text-ink-muted">
          Saat ini metode yang tersedia adalah Bayar di Tempat (COD). Metode pembayaran digital
          lainnya sedang dalam tahap pengembangan.
        </p>
      </div>

      <div className="space-y-4">
        {PAYMENT_OPTIONS.map((method) => {
          const Icon = method.icon
          const isEnabled = method.enabled
          return (
            <article
              key={method.id}
              aria-disabled={!isEnabled}
              className={[
                'flex flex-col justify-between gap-4 rounded-av-lg border p-5 transition sm:flex-row sm:items-center',
                isEnabled
                  ? 'border-brand-focus-ring/60 bg-surface-white shadow-av-card'
                  : 'cursor-not-allowed border-surface-border-soft bg-surface-soft/50 opacity-65 select-none',
              ].join(' ')}
            >
              <div className="flex items-start gap-4">
                <div
                  className={[
                    'flex h-12 w-14 shrink-0 items-center justify-center rounded-av-md',
                    isEnabled
                      ? 'bg-surface-pill text-brand-plum'
                      : 'bg-surface-border-soft/60 text-ink-placeholder',
                  ].join(' ')}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h2
                    className={`text-body-sm font-bold ${
                      isEnabled ? 'text-ink-base' : 'text-ink-muted'
                    }`}
                  >
                    {method.label}
                  </h2>
                  <p className="mt-0.5 text-caption text-ink-muted">{method.subtitle}</p>
                </div>
              </div>

              <div className="flex items-center sm:shrink-0">
                {isEnabled ? (
                  <span className="inline-flex items-center gap-1 rounded-av-pill bg-surface-pill px-3.5 py-1.5 text-micro font-semibold text-brand-rose">
                    <Check className="h-3.5 w-3.5" /> Aktif · Default
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-av-pill bg-surface-border-soft px-3 py-1.5 text-micro font-semibold text-ink-muted">
                    <Lock className="h-3 w-3" /> Nonaktif
                  </span>
                )}
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
