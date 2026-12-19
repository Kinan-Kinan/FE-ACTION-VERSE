import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const INITIAL_ADDRESSES = [
  {
    id: 'addr-1',
    label: 'Home',
    recipientName: 'Sigma User',
    phone: '+62 812 3456 7890',
    fullAddress: 'Jl. Melati No. 12, Jakarta Selatan',
    city: 'DKI Jakarta',
    postalCode: '12140',
    isDefault: true,
  },
  {
    id: 'addr-2',
    label: 'Kantor',
    recipientName: 'Sigma User',
    phone: '+62 812 3456 7890',
    fullAddress: 'Jl. Sudirman No. 24, Jakarta Pusat',
    city: 'DKI Jakarta',
    postalCode: '10220',
    isDefault: false,
  },
  {
    id: 'addr-3',
    label: 'Kantor 2',
    recipientName: 'Sigma User',
    phone: '+62 812 3456 7890',
    fullAddress: 'Jl. Anggrek No. 8, Bandung',
    city: 'Jawa Barat',
    postalCode: '40115',
    isDefault: false,
  },
]

export const useAddressStore = create(
  persist(
    (set, get) => ({
      addresses: INITIAL_ADDRESSES,

      addAddress: (payload) => {
        const hasAny = get().addresses.length > 0
        const newAddr = {
          id: `addr-${Date.now()}`,
          label: payload.label.trim(),
          recipientName: payload.recipientName.trim(),
          phone: payload.phone.trim(),
          fullAddress: payload.fullAddress.trim(),
          city: payload.city.trim(),
          postalCode: payload.postalCode.trim(),
          isDefault: hasAny ? Boolean(payload.isDefault) : true,
        }
        set((state) => ({
          addresses: newAddr.isDefault
            ? [
                ...state.addresses.map((a) => ({ ...a, isDefault: false })),
                newAddr,
              ]
            : [...state.addresses, newAddr],
        }))
        return newAddr
      },

      updateAddress: (id, payload) => {
        const shouldDefault = Boolean(payload.isDefault)
        set((state) => {
          const next = state.addresses.map((a) => {
            if (a.id !== id) {
              return shouldDefault ? { ...a, isDefault: false } : a
            }
            return {
              ...a,
              label: payload.label.trim(),
              recipientName: payload.recipientName.trim(),
              phone: payload.phone.trim(),
              fullAddress: payload.fullAddress.trim(),
              city: payload.city.trim(),
              postalCode: payload.postalCode.trim(),
              isDefault: shouldDefault || a.isDefault,
            }
          })
          return { addresses: next }
        })
      },

      deleteAddress: (id) =>
        set((state) => {
          const remaining = state.addresses.filter((a) => a.id !== id)
          if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
            remaining[0] = { ...remaining[0], isDefault: true }
          }
          return { addresses: remaining }
        }),

      setDefaultAddress: (id) =>
        set((state) => ({
          addresses: state.addresses.map((a) => ({
            ...a,
            isDefault: a.id === id,
          })),
        })),

      getDefault: () =>
        get().addresses.find((a) => a.isDefault) || get().addresses[0] || null,
    }),
    {
      name: 'actionverse-addresses',
    },
  ),
)
