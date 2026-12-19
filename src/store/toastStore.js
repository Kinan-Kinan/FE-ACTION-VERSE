import { create } from 'zustand'

/**
 * Toast store ringan (in-memory) untuk feedback instan pada setiap aksi pengguna.
 */
export const useToastStore = create((set) => ({
  toasts: [],
  push: ({ variant = 'info', title, message, duration = 3200 }) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    set((state) => ({
      toasts: [...state.toasts, { id, variant, title, message }],
    }))
    if (duration > 0) {
      setTimeout(() => {
        set((state) => ({
          toasts: state.toasts.filter((item) => item.id !== id),
        }))
      }, duration)
    }
  },
  dismiss: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((item) => item.id !== id),
    })),
}))
