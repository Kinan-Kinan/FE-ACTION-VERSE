import { BrowserRouter, Route, Routes } from 'react-router-dom'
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
import AdminLogin from './pages/admin/AdminLogin.jsx'
import AdminDashboard from './pages/admin/AdminDashboard.jsx'
import AdminStocks from './pages/admin/AdminStocks.jsx'
import AdminOrders from './pages/admin/AdminOrders.jsx'
import AdminCustomers from './pages/admin/AdminCustomers.jsx'
import AdminSettings from './pages/admin/AdminSettings.jsx'
import Styleguide from './pages/Styleguide.jsx'
import { InfoStubPage } from './pages/ComingSoon.jsx'

export default function App() {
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
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/support" element={<HelpSupport standalone />} />

          {/* Rute dilindungi pelanggan (wajib login) */}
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
                description="Kebijakan privasi ActionVerse (simulasi e-commerce frontend)."
              />
            }
          />
          <Route
            path="/terms"
            element={
              <InfoStubPage
                title="Terms & Conditions"
                description="Syarat dan ketentuan layanan ActionVerse (simulasi e-commerce frontend)."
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
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>

        {/* Halaman styleguide sementara */}
        <Route path="/styleguide" element={<Styleguide />} />
      </Routes>
    </BrowserRouter>
  )
}
