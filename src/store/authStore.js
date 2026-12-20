import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  ADMIN_TOKEN_KEY,
  CUSTOMER_TOKEN_KEY,
  api,
  getApiErrorMessage,
} from '../lib/api.js'

function toPublicUser(record) {
  if (!record) return null
  return {
    id: record.id,
    name: record.name || '',
    email: record.email || '',
    phone: record.phone || '',
    avatarUrl: record.avatar_url || record.avatarUrl || null,
    role: record.role || 'CUSTOMER',
  }
}

/**
 * Auth store terintegrasi langsung ke ActionVerse RESTful API (`/api/v1/auth/*` & `/api/v1/profile/*`).
 * Mendukung sesi Customer (`CUSTOMER`) dan sesi Admin (`ADMIN`) dengan JWT Bearer Token.
 */
export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,

      adminUser: null,
      isAdminAuthenticated: false,

      // === RESTORE SESSION ===
      restoreSession: async () => {
        const customerToken = localStorage.getItem(CUSTOMER_TOKEN_KEY)
        if (customerToken) {
          try {
            const { data } = await api.get('/auth/me')
            const user = toPublicUser(data?.data)
            if (user) set({ user, isAuthenticated: true })
          } catch {
            localStorage.removeItem(CUSTOMER_TOKEN_KEY)
            set({ user: null, isAuthenticated: false })
          }
        }

        const adminToken = localStorage.getItem(ADMIN_TOKEN_KEY)
        if (adminToken) {
          try {
            const { data } = await api.get('/auth/me', { useAdminToken: true })
            const admin = toPublicUser(data?.data)
            if (admin && admin.role === 'ADMIN') {
              set({ adminUser: admin, isAdminAuthenticated: true })
            } else {
              localStorage.removeItem(ADMIN_TOKEN_KEY)
              set({ adminUser: null, isAdminAuthenticated: false })
            }
          } catch {
            localStorage.removeItem(ADMIN_TOKEN_KEY)
            set({ adminUser: null, isAdminAuthenticated: false })
          }
        }
      },

      // === CUSTOMER AUTH ===
      register: async ({ name, email, password, phone = '' }) => {
        try {
          const { data } = await api.post('/auth/register', {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
            ...(phone?.trim() ? { phone: phone.trim() } : {}),
          })
          const payload = data?.data || {}
          const publicUser = toPublicUser(payload.user)
          if (payload.token) {
            localStorage.setItem(CUSTOMER_TOKEN_KEY, payload.token)
          }
          set({ user: publicUser, isAuthenticated: true })
          return { ok: true, user: publicUser }
        } catch (err) {
          return { ok: false, error: getApiErrorMessage(err, 'Registrasi gagal.') }
        }
      },

      login: async ({ email, password }) => {
        try {
          const { data } = await api.post('/auth/login', {
            email: email.trim().toLowerCase(),
            password,
          })
          const payload = data?.data || {}
          const publicUser = toPublicUser(payload.user)
          if (payload.token) {
            localStorage.setItem(CUSTOMER_TOKEN_KEY, payload.token)
            if (publicUser?.role === 'ADMIN') {
              localStorage.setItem(ADMIN_TOKEN_KEY, payload.token)
              set({
                user: publicUser,
                isAuthenticated: true,
                adminUser: publicUser,
                isAdminAuthenticated: true,
              })
              return { ok: true, user: publicUser }
            }
          }
          set({ user: publicUser, isAuthenticated: true })
          return { ok: true, user: publicUser }
        } catch (err) {
          return {
            ok: false,
            error: getApiErrorMessage(err, 'Email atau password tidak sesuai.'),
          }
        }
      },

      loginWithGoogle: async ({ idToken }) => {
        try {
          const { data } = await api.post('/auth/google', { idToken })
          const payload = data?.data || {}
          const publicUser = toPublicUser(payload.user)
          if (payload.token) {
            localStorage.setItem(CUSTOMER_TOKEN_KEY, payload.token)
            if (publicUser?.role === 'ADMIN') {
              localStorage.setItem(ADMIN_TOKEN_KEY, payload.token)
              set({
                user: publicUser,
                isAuthenticated: true,
                adminUser: publicUser,
                isAdminAuthenticated: true,
              })
              return { ok: true, user: publicUser }
            }
          }
          set({ user: publicUser, isAuthenticated: true })
          return { ok: true, user: publicUser }
        } catch (err) {
          return {
            ok: false,
            error: getApiErrorMessage(err, 'Login dengan Google gagal.'),
          }
        }
      },

      updateProfile: async ({ name, phone }) => {
        const current = get().user
        if (!current) return { ok: false, error: 'Pengguna belum masuk.' }
        try {
          const { data } = await api.put('/profile', {
            name: name.trim(),
            phone: (phone || '').trim(),
          })
          const updated = toPublicUser(data?.data)
          set({ user: updated })
          return { ok: true, user: updated }
        } catch (err) {
          return { ok: false, error: getApiErrorMessage(err, 'Gagal memperbarui profil.') }
        }
      },

      changePassword: async ({ oldPassword, newPassword }) => {
        try {
          await api.put('/profile/password', { oldPassword, newPassword })
          return { ok: true }
        } catch (err) {
          return { ok: false, error: getApiErrorMessage(err, 'Gagal mengganti kata sandi.') }
        }
      },

      uploadAvatar: async (file, { useAdminToken = false } = {}) => {
        try {
          const formData = new FormData()
          formData.append('avatar', file)
          const { data } = await api.post('/profile/avatar', formData, {
            useAdminToken,
            headers: { 'Content-Type': 'multipart/form-data' },
          })
          const payload = data?.data || {}
          const updated = toPublicUser(payload.user || payload)
          if (useAdminToken) {
            set({ adminUser: updated })
          } else {
            set({ user: updated })
          }
          return { ok: true, user: updated }
        } catch (err) {
          return {
            ok: false,
            error: getApiErrorMessage(err, 'Gagal mengunggah foto profil.'),
          }
        }
      },

      deleteAvatar: async ({ useAdminToken = false } = {}) => {
        try {
          const { data } = await api.delete('/profile/avatar', { useAdminToken })
          const payload = data?.data || {}
          const updated = toPublicUser(payload.user || payload)
          if (useAdminToken) {
            set({ adminUser: updated })
          } else {
            set({ user: updated })
          }
          return { ok: true, user: updated }
        } catch (err) {
          return {
            ok: false,
            error: getApiErrorMessage(err, 'Gagal menghapus foto profil.'),
          }
        }
      },

      logout: async () => {
        try {
          await api.post('/auth/logout')
        } catch {
          // Tetap bersihkan sesi lokal meskipun server offline
        }
        localStorage.removeItem(CUSTOMER_TOKEN_KEY)
        set({ user: null, isAuthenticated: false })
      },

      // === ADMIN AUTH (JWT ROLE: ADMIN) ===
      loginAdmin: async ({ email, password }) => {
        try {
          const { data } = await api.post('/auth/login', {
            email: (email || '').trim().toLowerCase(),
            password,
          })
          const payload = data?.data || {}
          const publicAdmin = toPublicUser(payload.user)
          if (!publicAdmin || publicAdmin.role !== 'ADMIN') {
            return {
              ok: false,
              error: 'Akun ini bukan Administrator (role harus ADMIN).',
            }
          }
          if (payload.token) {
            localStorage.setItem(ADMIN_TOKEN_KEY, payload.token)
          }
          set({ adminUser: publicAdmin, isAdminAuthenticated: true })
          return { ok: true, admin: publicAdmin }
        } catch (err) {
          return {
            ok: false,
            error: getApiErrorMessage(err, 'Email atau password admin tidak sesuai.'),
          }
        }
      },

      updateAdminSettings: async ({ name, email, oldPassword, newPassword }) => {
        try {
          const { data } = await api.put(
            '/profile',
            {
              name: (name || '').trim(),
              email: (email || '').trim().toLowerCase(),
            },
            { useAdminToken: true },
          )
          const updatedAdmin = toPublicUser(data?.data)

          if (oldPassword || newPassword) {
            await api.put(
              '/profile/password',
              { oldPassword, newPassword },
              { useAdminToken: true },
            )
          }

          set({ adminUser: updatedAdmin })
          return { ok: true, admin: updatedAdmin }
        } catch (err) {
          return {
            ok: false,
            error: getApiErrorMessage(err, 'Gagal memperbarui pengaturan admin.'),
          }
        }
      },

      logoutAdmin: async () => {
        try {
          await api.post('/auth/logout', {}, { useAdminToken: true })
        } catch {
          // Abaikan error network saat logout
        }
        localStorage.removeItem(ADMIN_TOKEN_KEY)
        set({ adminUser: null, isAdminAuthenticated: false })
      },
    }),
    {
      name: 'actionverse-auth-v2',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        adminUser: state.adminUser,
        isAdminAuthenticated: state.isAdminAuthenticated,
      }),
    },
  ),
)
