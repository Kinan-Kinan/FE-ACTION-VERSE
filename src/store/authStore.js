import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const DEMO_USERS = [
  {
    id: 'cust-001',
    name: 'Sigma User',
    email: 'sigmauser420@gmail.com',
    phone: '+62 812 3456 7890',
    password: 'password123',
    role: 'CUSTOMER',
  },
  {
    id: 'cust-002',
    name: 'Raka Pratama',
    email: 'raka.pratama@gmail.com',
    phone: '+62 813 2211 4455',
    password: 'password123',
    role: 'CUSTOMER',
  },
  {
    id: 'cust-003',
    name: 'Nadia Putri',
    email: 'nadia.putri@gmail.com',
    phone: '+62 815 9988 7766',
    password: 'password123',
    role: 'CUSTOMER',
  },
]

const DEFAULT_ADMIN = {
  id: 'ADM-001',
  name: 'ActionVerse Admin',
  email: 'admin@actionverse.id',
  password: 'admin123',
  role: 'ADMIN',
}

function toPublicUser(record) {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    phone: record.phone || '',
    role: record.role,
  }
}

/**
 * Auth store simulasi (frontend-only + localStorage) untuk:
 * - Pelanggan (role CUSTOMER)
 * - Admin terpisah (role ADMIN)
 */
export const useAuthStore = create(
  persist(
    (set, get) => ({
      users: DEMO_USERS,
      user: null,
      isAuthenticated: false,

      adminAccount: DEFAULT_ADMIN,
      adminUser: null,
      isAdminAuthenticated: false,

      // === CUSTOMER AUTH ===
      register: ({ name, email, password, phone = '' }) => {
        const normalizedEmail = email.trim().toLowerCase()
        const exists = get().users.some((u) => u.email.toLowerCase() === normalizedEmail)
        if (exists) {
          return { ok: false, error: 'Email sudah terdaftar. Silakan login.' }
        }
        const newUser = {
          id: `cust-${Date.now()}`,
          name: name.trim(),
          email: normalizedEmail,
          phone: phone.trim(),
          password,
          role: 'CUSTOMER',
        }
        const publicUser = toPublicUser(newUser)
        set((state) => ({
          users: [...state.users, newUser],
          user: publicUser,
          isAuthenticated: true,
        }))
        return { ok: true, user: publicUser }
      },

      login: ({ email, password }) => {
        const normalizedEmail = email.trim().toLowerCase()
        const found = get().users.find(
          (u) => u.email.toLowerCase() === normalizedEmail && u.password === password,
        )
        if (!found) {
          return { ok: false, error: 'Email atau password tidak sesuai.' }
        }
        const publicUser = toPublicUser(found)
        set({ user: publicUser, isAuthenticated: true })
        return { ok: true, user: publicUser }
      },

      loginDemo: () => {
        const demo = get().users[0]
        const publicUser = toPublicUser(demo)
        set({ user: publicUser, isAuthenticated: true })
        return { ok: true, user: publicUser }
      },

      updateProfile: ({ name, phone }) => {
        const current = get().user
        if (!current) return { ok: false, error: 'Pengguna belum masuk.' }
        const trimmedName = name.trim()
        const trimmedPhone = (phone || '').trim()
        if (!trimmedName) return { ok: false, error: 'Nama wajib diisi.' }

        set((state) => ({
          users: state.users.map((u) =>
            u.id === current.id
              ? { ...u, name: trimmedName, phone: trimmedPhone }
              : u,
          ),
          user: { ...current, name: trimmedName, phone: trimmedPhone },
        }))
        return { ok: true }
      },

      changePassword: ({ oldPassword, newPassword }) => {
        const current = get().user
        if (!current) return { ok: false, error: 'Pengguna belum masuk.' }
        const record = get().users.find((u) => u.id === current.id)
        if (!record) return { ok: false, error: 'Akun tidak ditemukan.' }
        if (record.password !== oldPassword) {
          return { ok: false, error: 'Kata sandi lama tidak sesuai.' }
        }
        if (newPassword.length < 8) {
          return { ok: false, error: 'Kata sandi baru minimal 8 karakter.' }
        }
        if (newPassword === oldPassword) {
          return { ok: false, error: 'Kata sandi baru harus berbeda dari kata sandi lama.' }
        }
        set((state) => ({
          users: state.users.map((u) =>
            u.id === current.id ? { ...u, password: newPassword } : u,
          ),
        }))
        return { ok: true }
      },

      logout: () => set({ user: null, isAuthenticated: false }),

      // === ADMIN AUTH (TERPISAH) ===
      loginAdmin: ({ id, email, password }) => {
        const acct = get().adminAccount || DEFAULT_ADMIN
        const cleanId = (id || '').trim().toUpperCase()
        const cleanEmail = (email || '').trim().toLowerCase()

        if (cleanId !== acct.id.toUpperCase()) {
          return { ok: false, error: 'Admin ID tidak sesuai.' }
        }
        if (cleanEmail !== acct.email.toLowerCase() || password !== acct.password) {
          return { ok: false, error: 'Email atau password admin tidak sesuai.' }
        }
        const publicAdmin = toPublicUser(acct)
        set({ adminUser: publicAdmin, isAdminAuthenticated: true })
        return { ok: true, admin: publicAdmin }
      },

      updateAdminSettings: ({ name, email, oldPassword, newPassword }) => {
        const acct = get().adminAccount || DEFAULT_ADMIN
        const cleanName = (name || '').trim()
        const cleanEmail = (email || '').trim().toLowerCase()

        if (!cleanName) return { ok: false, error: 'Nama admin wajib diisi.' }
        if (!cleanEmail) return { ok: false, error: 'Email admin wajib diisi.' }

        let nextPassword = acct.password
        if (oldPassword || newPassword) {
          if (oldPassword !== acct.password) {
            return { ok: false, error: 'Old password tidak sesuai.' }
          }
          if (!newPassword || newPassword.length < 6) {
            return { ok: false, error: 'New password minimal 6 karakter.' }
          }
          nextPassword = newPassword
        }

        const updated = {
          ...acct,
          name: cleanName,
          email: cleanEmail,
          password: nextPassword,
        }
        set({
          adminAccount: updated,
          adminUser: toPublicUser(updated),
        })
        return { ok: true, admin: toPublicUser(updated) }
      },

      logoutAdmin: () => set({ adminUser: null, isAdminAuthenticated: false }),
    }),
    {
      name: 'actionverse-auth',
    },
  ),
)
