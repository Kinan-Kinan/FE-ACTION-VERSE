import { useEffect } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { useAuthStore } from './store/authStore.js'
import { useProductStore } from './store/productStore.js'
import { useCartStore } from './store/cartStore.js'
import { useWishlistStore } from './store/wishlistStore.js'
import { useAddressStore } from './store/addressStore.js'
import { useOrderStore } from './store/orderStore.js'
import CustomerLayout from './layouts/CustomerLayout.jsx'
import ProfileLayout from './layouts/ProfileLayout.jsx'
import AdminLayout from './layouts/AdminLayout.jsx'
import { AdminRoute, ProtectedRoute } from './components/index.js'
import Home from './pages/Home.jsx'
import Catalog from './pages/Catalog.jsx'
import ProductDetail from './pages/ProductDetail.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Wishlist from './pages/Wishlist.jsx'
import Cart from './pages/Cart.jsx'
import Checkout from './pages/Checkout.jsx'
import PaymentSuccess from './pages/PaymentSuccess.jsx'
import Profile from './pages/Profile.jsx'
import OrderHistory from './pages/OrderHistory.jsx'
import OrderDetail from './pages/OrderDetail.jsx'
import Addresses from './pages/Addresses.jsx'
import PaymentMethods from './pages/PaymentMethods.jsx'
import Security from './pages/Security.jsx'
import HelpSupport from './pages/HelpSupport.jsx'
import Notifications from './pages/Notifications.jsx'
import CustomRequests from './pages/CustomRequests.jsx'
import AdminLogin from './pages/admin/AdminLogin.jsx'
import AdminDashboard from './pages/admin/AdminDashboard.jsx'
import AdminStocks from './pages/admin/AdminStocks.jsx'
import AdminOrders from './pages/admin/AdminOrders.jsx'
import AdminPromos from './pages/admin/AdminPromos.jsx'
import AdminCustomRequests from './pages/admin/AdminCustomRequests.jsx'
import AdminCustomers from './pages/admin/AdminCustomers.jsx'
import AdminSettings from './pages/admin/AdminSettings.jsx'
import Styleguide from './pages/Styleguide.jsx'
import { InfoStubPage } from './pages/ComingSoon.jsx'

export default function App() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const restoreSession = useAuthStore((s) => s.restoreSession)
  const fetchCategories = useProductStore((s) => s.fetchCategories)
  const fetchProducts = useProductStore((s) => s.fetchProducts)
  const fetchCart = useCartStore((s) => s.fetchCart)
  const clearCart = useCartStore((s) => s.clearCart)
  const fetchWishlists = useWishlistStore((s) => s.fetchWishlists)
  const resetLocalWishlist = useWishlistStore((s) => s.resetLocal)
  const fetchAddresses = useAddressStore((s) => s.fetchAddresses)
  const clearAddresses = useAddressStore((s) => s.clear)
  const fetchOrders = useOrderStore((s) => s.fetchOrders)
  const clearOrders = useOrderStore((s) => s.clear)

  useEffect(() => {
    restoreSession()
    fetchCategories()
    fetchProducts()
  }, [restoreSession, fetchCategories, fetchProducts])

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart()
      fetchWishlists()
      fetchAddresses()
      fetchOrders()
    } else {
      clearCart()
      resetLocalWishlist()
      clearAddresses()
      clearOrders()
    }
  }, [
    isAuthenticated,
    fetchCart,
    fetchWishlists,
    fetchAddresses,
    fetchOrders,
    clearCart,
    resetLocalWishlist,
    clearAddresses,
    clearOrders,
  ])

  return (
    <BrowserRouter>
      <Routes>
        {/* === CUSTOMER WEB === */}
        <Route element={<CustomerLayout />}>
          {/* Rute publik (tanpa login) */}
          <Route path="/" element={<Home />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/support" element={<HelpSupport standalone />} />

          {/* Rute dilindungi pelanggan (wajib login) */}
          <Route
            path="/wishlist"
            element={
              <ProtectedRoute>
                <Wishlist />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cart"
            element={
              <ProtectedRoute>
                <Cart />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />
          <Route
            path="/payment-success/:orderId"
            element={
              <ProtectedRoute>
                <PaymentSuccess />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <Notifications />
              </ProtectedRoute>
            }
          />

          {/* Modul Profil (dilindungi login + sidebar aktif) */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfileLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Profile />} />
            <Route path="orders" element={<OrderHistory />} />
            <Route path="orders/:orderId" element={<OrderDetail />} />
            <Route path="custom-requests" element={<CustomRequests />} />
            <Route path="addresses" element={<Addresses />} />
            <Route path="payments" element={<PaymentMethods />} />
            <Route path="security" element={<Security />} />
            <Route path="support" element={<HelpSupport />} />
          </Route>

          <Route
            path="/privacy"
            element={
              <InfoStubPage
                title="Privacy Policy"
                description="Kebijakan privasi resmi pengguna platform ActionVerse."
              />
            }
          />
          <Route
            path="/terms"
            element={
              <InfoStubPage
                title="Terms & Conditions"
                description="Syarat dan ketentuan layanan resmi platform ActionVerse."
              />
            }
          />
          <Route
            path="*"
            element={
              <InfoStubPage
                title="Halaman tidak ditemukan"
                description="Tautan yang kamu tuju tidak tersedia. Yuk kembali jelajahi figur di ActionVerse."
              />
            }
          />
        </Route>

        {/* === ADMIN PANEL (AUTH TERPISAH) === */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="stocks" element={<AdminStocks />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="promos" element={<AdminPromos />} />
          <Route path="custom-requests" element={<AdminCustomRequests />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>

        {/* Halaman styleguide sementara */}
        <Route path="/styleguide" element={<Styleguide />} />
      </Routes>
    </BrowserRouter>
  )
}
