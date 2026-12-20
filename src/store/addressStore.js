import { create } from 'zustand'
import { api, getApiErrorMessage, normalizeAddress } from '../lib/api.js'

/**
 * Address store terintegrasi penuh ke ActionVerse RESTful API (`/api/v1/addresses`).
 */
export const useAddressStore = create((set, get) => ({
  addresses: [],
  isLoading: false,

  fetchAddresses: async () => {
    set({ isLoading: true })
    try {
      const { data } = await api.get('/addresses')
      const list = Array.isArray(data?.data) ? data.data.map(normalizeAddress) : []
      set({ addresses: list, isLoading: false })
      return list
    } catch {
      set({ isLoading: false })
      return []
    }
  },

  addAddress: async (payload) => {
    const { data } = await api.post('/addresses', {
      label: payload.label.trim(),
      recipientName: payload.recipientName.trim(),
      phone: payload.phone.trim(),
      fullAddress: payload.fullAddress.trim(),
      city: payload.city.trim(),
      postalCode: payload.postalCode.trim(),
      isDefault: Boolean(payload.isDefault),
    })
    const created = normalizeAddress(data?.data)
    await get().fetchAddresses()
    return created
  },

  updateAddress: async (id, payload) => {
    const { data } = await api.put(`/addresses/${id}`, {
      label: payload.label.trim(),
      recipientName: payload.recipientName.trim(),
      phone: payload.phone.trim(),
      fullAddress: payload.fullAddress.trim(),
      city: payload.city.trim(),
      postalCode: payload.postalCode.trim(),
      isDefault: Boolean(payload.isDefault),
    })
    const updated = normalizeAddress(data?.data)
    await get().fetchAddresses()
    return updated
  },

  deleteAddress: async (id) => {
    try {
      await api.delete(`/addresses/${id}`)
      await get().fetchAddresses()
      return { ok: true }
    } catch (err) {
      return { ok: false, error: getApiErrorMessage(err, 'Gagal menghapus alamat.') }
    }
  },

  setDefaultAddress: async (id) => {
    await api.put(`/addresses/${id}`, { isDefault: true })
    await get().fetchAddresses()
  },

  getDefault: () =>
    get().addresses.find((a) => a.isDefault) || get().addresses[0] || null,

  clear: () => set({ addresses: [] }),
}))
