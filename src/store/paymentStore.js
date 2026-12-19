import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * Metode pembayaran SIMULASI saja (sesuai PRD: tanpa payment gateway asli / kartu kredit).
 * Mengikuti Customer web / 14 Metode Pembayaran (122126.png).
 */
const INITIAL_METHODS = [
  {
    id: 'pm-qris',
    code: 'QR',
    type: 'QRIS',
    label: 'QRIS',
    subtitle: 'Scan with any e-wallet or mobile banking app',
    badges: [],
    editable: false,
    isDefault: true,
  },
  {
    id: 'pm-bank',
    code: 'BANK',
    type: 'Transfer Bank',
    label: 'Bank Transfer',
    subtitle: 'BCA, Mandiri, BNI',
    badges: ['BCA', 'Mandiri', 'BNI'],
    editable: false,
    isDefault: false,
  },
  {
    id: 'pm-gopay',
    code: 'GP',
    type: 'E-Wallet',
    label: 'GoPay',
    subtitle: '+62 812 3456 7890',
    badges: [],
    editable: true,
    isDefault: false,
  },
  {
    id: 'pm-dana',
    code: 'DANA',
    type: 'E-Wallet',
    label: 'DANA',
    subtitle: '+62 812 3456 7890',
    badges: [],
    editable: true,
    isDefault: false,
  },
]

export const usePaymentStore = create(
  persist(
    (set, get) => ({
      methods: INITIAL_METHODS,
      setDefault: (id) =>
        set((state) => ({
          methods: state.methods.map((m) => ({
            ...m,
            isDefault: m.id === id,
          })),
        })),
      updateMethod: (id, { label, subtitle }) =>
        set((state) => ({
          methods: state.methods.map((m) =>
            m.id === id
              ? {
                  ...m,
                  label: label?.trim() || m.label,
                  subtitle: subtitle?.trim() || m.subtitle,
                }
              : m,
          ),
        })),
      addMethod: ({ type, label, subtitle }) => {
        const cleanLabel = label.trim()
        const code =
          type === 'QRIS'
            ? 'QR'
            : type === 'Transfer Bank'
              ? 'BANK'
              : cleanLabel.slice(0, 4).toUpperCase()
        const newMethod = {
          id: `pm-${Date.now()}`,
          code,
          type,
          label: cleanLabel,
          subtitle: subtitle.trim(),
          badges: [],
          editable: true,
          isDefault: false,
        }
        set((state) => ({ methods: [...state.methods, newMethod] }))
        return newMethod
      },
      deleteMethod: (id) =>
        set((state) => {
          const remaining = state.methods.filter((m) => m.id !== id)
          if (remaining.length > 0 && !remaining.some((m) => m.isDefault)) {
            remaining[0] = { ...remaining[0], isDefault: true }
          }
          return { methods: remaining }
        }),
      getDefault: () =>
        get().methods.find((m) => m.isDefault) || get().methods[0] || null,
    }),
    {
      name: 'actionverse-payments',
    },
  ),
)
