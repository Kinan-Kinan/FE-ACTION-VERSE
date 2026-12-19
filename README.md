# ActionVerse — Front-End Web

Platform katalog digital & e-commerce *action figure* hasil **3D printing** (**Front-End Web saja** — tanpa backend, database, atau API asli). Seluruh data produk, autentikasi, wishlist, keranjang, alamat, metode pembayaran simulasi, pesanan, dan notifikasi disimulasikan menggunakan **Zustand + `localStorage`**.

---

## Tech Stack

- **Bahasa:** JavaScript ES6+ (`.js` / `.jsx` — tanpa TypeScript)
- **Framework:** React `^18.3.1` + Vite `^6.4.3`
- **Styling:** Tailwind CSS `^3.4.19` (utility class langsung di JSX; tanpa MUI/Bootstrap/Chakra/shadcn/styled-components)
- **Routing:** `react-router-dom` `^7.18.8`
- **Ikon:** `lucide-react` `^1.94.0`
- **State Management:** `zustand` `^5.0.14` (`persist` middleware ke `localStorage`)
- **Font:** `Inter` (dimuat via Google Fonts di `index.html`)

---

## Cara Menjalankan Proyek

Pastikan **Node.js** (disarankan v18+) dan `npm` sudah terpasang.

```bash
# 1. Install dependensi
npm install

# 2. Jalankan server development (default: http://localhost:5173)
npm run dev

# 3. Build untuk produksi (output di folder dist/)
npm run build

# 4. Preview hasil build produksi secara lokal
npm run preview
```

---

## Akun Demo (Simulasi)

| Role | URL Login | Kredensial |
| :--- | :--- | :--- |
| **Customer** | `/login` | Email: `sigmauser420@gmail.com` · Password: `password123` |
| **Admin** | `/admin/login` | ID: `ADM-001` · Email: `admin@actionverse.id` · Password: `admin123` |

> Anda juga dapat mendaftarkan akun pelanggan baru langsung di `/register` (otomatis mendapat role `CUSTOMER`).

---

## Daftar Rute Aplikasi

### Publik (tanpa login)
- `/` — Beranda (Hero Banner, 4 kategori: *Mecha, Anime, Heroes, Kaiju*, Featured Products)
- `/catalog` — Katalog produk (pencarian kata kunci, filter kategori/harga/rating/`In Stock`, sort, pagination; uji error state dengan `/catalog?error=1`)
- `/products/:id` — Detail produk (galeri gambar, varian `Standard`/`Deluxe`, wishlist, stok tersisa, `Add to Cart`, tab `Description`/`Reviews`, produk terkait)
- `/wishlist` — Daftar produk favorit
- `/login` & `/register` — Autentikasi pelanggan
- `/support` — Halaman FAQ statis + tautan WhatsApp & Email Support
- `/privacy` & `/terms` — Halaman informasi statis
- `/styleguide` — Halaman sementara untuk memeriksa token warna, gradasi, tipografi, spacing, radius, shadow, dan komponen reusable

### Pelanggan (wajib login)
- `/cart` — Keranjang belanja (ubah qty dengan batas stok, hapus item, `Order Summary`)
- `/checkout` — Simulasi checkout (pilih/tambah alamat, pilih metode pembayaran simulasi, `Place Order`, kurangi stok otomatis)
- `/payment-success/:orderId` — Konfirmasi pesanan berhasil + nomor pesanan
- `/notifications` — Daftar notifikasi pembaruan status pesanan (`All` / `Unread`, `Mark all as read`)
- `/profile` — Profil pengguna (stat pesanan/wishlist, edit nama & nomor telepon, latest order)
- `/profile/orders` — Riwayat pesanan (`All Orders`, `Pending`, `Processing`, `Shipped`, `Delivered`, `Cancelled`; uji error state dengan `/profile/orders?error=1`)
- `/profile/orders/:orderId` — Detail pesanan (batal pesanan khusus status `PENDING` + pengembalian stok otomatis)
- `/profile/addresses` — Buku alamat pengiriman (CRUD + alamat utama)
- `/profile/payments` — Metode pembayaran simulasi (`QRIS`, `Transfer Bank`, `GoPay`, `DANA` + set default / tambah / edit)
- `/profile/security` — Ganti kata sandi
- `/profile/support` — Help & Support di dalam layout profil

### Panel Admin (auth terpisah)
- `/admin/login` — Login admin (ID + Email + Password)
- `/admin` — Dashboard (Orders Completed, Total Revenue dalam Rupiah, Customers/Products, grafik Revenue & pie chart Customer Overview, Top Products)
- `/admin/stocks` — Manajemen produk & varian (filter `All Stock`/`Highest`/`Lowest`/`Out of Stock`, pencarian, Tambah/Edit/Nonaktifkan/Hapus)
- `/admin/orders` — Daftar pesanan, detail + alamat pembeli, ubah status (otomatis kirim notifikasi ke pelanggan)
- `/admin/customers` — Daftar pelanggan + pencarian + detail riwayat pesanan
- `/admin/settings` — Ubah nama, email, dan password admin

---

## Struktur Folder

```text
.
├── design/                 # Screenshot referensi desain
├── index.html              # Entry HTML & Google Fonts (Inter)
├── postcss.config.js
├── prd.md                  # Product Requirements Document
├── tailwind.config.js      # Semua design token (warna, gradasi, font, radius, shadow)
├── vite.config.js
└── src/
    ├── App.jsx             # Definisi seluruh rute aplikasi
    ├── main.jsx            # Entry point React
    ├── index.css           # CSS variables (:root), tabular-nums, keyframes skeleton
    ├── components/         # Komponen UI reusable & route guards (.jsx + index.js)
    ├── data/               # Data mock awal (categories.js, products.js)
    ├── layouts/            # CustomerLayout, ProfileLayout, AdminLayout
    ├── lib/                # Helper (formatRupiah)
    ├── pages/              # Halaman pelanggan, styleguide, & subfolder admin/
    └── store/              # Zustand stores (persisted ke localStorage)
```

---

## Panduan: Apa Saja yang Bisa Diubah / Dikustomisasi

Berikut daftar bagian yang aman dan umum untuk Anda ubah sesuai kebutuhan:

### 1. Produk & Kategori (`src/data/`)
- **Tambah/ubah/hapus produk awal:** edit `src/data/products.js` (nama, kategori, seri, harga `price` dalam integer Rupiah, selisih harga `deluxePriceDelta`, `rating`, `reviewCount`, `stock`, `featured`, `description`, `specs`, `reviews`).
- **Ubah gambar produk:** saat ini `ProductCard` sudah mendukung properti `image` (otomatis menampilkan `<img>` jika diisi, atau placeholder gradasi pink jika kosong). Untuk `ProductDetail.jsx` (galeri & thumbnail) dan box kanan hero di `Home.jsx`, saat ini masih menggunakan placeholder gradasi—ganti bagian placeholder tersebut dengan tag `<img>` saat foto figur asli siap.
  1. Simpan gambar di `public/images/...` (mis. `public/images/phainon.webp`), atau gunakan URL gambar.
  2. Tambahkan properti `image: '/images/phainon.webp'` pada objek produk di `src/data/products.js`.
- **Ubah kategori:** edit `src/data/categories.js` (kode monogram 2 huruf, `name`, `slug`).
- *Catatan:* setelah mengubah `src/data/products.js`, hapus key `actionverse-products` di `localStorage` browser agar data baru dimuat ulang.

### 2. Logo & Branding
- **Logo SVG asli:** ganti komponen `ActionVerseMark` di `src/components/Navbar.jsx` dengan file logo SVG/PNG asli Anda (misalnya disimpan di `src/assets/logo.svg` atau `public/logo.svg`).
- **Judul tab & bahasa HTML:** edit `<title>` di `index.html`.
- **Teks footer & tautan sosial media:** edit `src/components/Footer.jsx`.

### 3. Warna, Gradasi, Font, Radius & Shadow
- **Token Tailwind utama:** edit `tailwind.config.js` (misalnya `colors.brand`, `colors.admin`, `backgroundImage`, `fontFamily`, `fontSize`, `spacing`, `borderRadius`, `boxShadow`, `screens`).
  - Tombol aktif panel admin saat ini menggunakan `#E11D74` (`admin.active-prd`).
- **CSS variables & animasi shimmer:** edit `src/index.css` (dan sinkronkan jika Anda mengubah nilai hex di `tailwind.config.js`).
- **Ganti font:** ubah link Google Fonts di `index.html`, lalu perbarui `fontFamily.sans` di `tailwind.config.js` dan `--av-font-sans` di `src/index.css`.

### 4. Ongkos Kirim, Pembayaran & Pesanan Awal
- **Ongkos kirim tetap (`SHIPPING_FEE`):** edit di `src/store/orderStore.js` (default: `25000` → `Rp 25.000`).
- **Daftar metode pembayaran Checkout:** edit `PAYMENT_METHODS` di `src/store/orderStore.js`.
- **Daftar metode pembayaran di halaman Profil:** edit `INITIAL_METHODS` di `src/store/paymentStore.js`.
- **Pesanan awal simulasi:** edit `INITIAL_ORDERS` di `src/store/orderStore.js`.

### 5. Alamat Awal, Akun Demo & Kredensial Admin
- **Akun pelanggan demo & kredensial admin:** edit `DEMO_USERS` dan `DEFAULT_ADMIN` di `src/store/authStore.js`.
- **Alamat pengiriman awal:** edit `INITIAL_ADDRESSES` di `src/store/addressStore.js`.
- **Notifikasi awal:** edit `INITIAL_NOTIFICATIONS` di `src/store/notificationStore.js`.

### 6. FAQ, Nomor WhatsApp & Email Support
- Edit array `FAQS`, link `https://wa.me/...`, dan `mailto:support@actionverse.id` di `src/pages/HelpSupport.jsx`.

### 7. Menghapus Halaman `/styleguide` (untuk Rilis Final)
Jika sudah tidak diperlukan untuk pengecekan desain:
1. Hapus file `src/pages/Styleguide.jsx`.
2. Hapus import `Styleguide` dan `<Route path="/styleguide" ... />` di `src/App.jsx`.

### 8. Cara Reset Data Simulasi (`localStorage`)
Jika ingin mengembalikan seluruh data ke kondisi awal (setelah menguji checkout, edit profil, CRUD stok, dll.), buka **DevTools → Application → Local Storage** lalu hapus key berikut dan refresh halaman:
- `actionverse-auth`
- `actionverse-products`
- `actionverse-cart`
- `actionverse-wishlist`
- `actionverse-addresses`
- `actionverse-orders`
- `actionverse-payments`
- `actionverse-notifications`

### 9. Jika Nanti Ingin Dihubungkan ke Backend API Asli
- Ganti isi aksi di `src/store/*.js` dengan pemanggilan REST API (`fetch` atau `axios`), lalu simpan token JWT autentikasi secara aman.
- Tambahkan validasi stok, perhitungan harga, nomor pesanan, dan hashing password di sisi server.
- Hapus kredensial demo (`DEMO_USERS` & `DEFAULT_ADMIN`) dari kode frontend sebelum produksi.

---

## Catatan Desain

- File Figma asli tidak dapat dibaca melalui MCP saat pengembangan (akses ditolak), sehingga nilai warna utama diukur langsung dari screenshot PNG di folder `design/`, sementara beberapa detail seperti font family (`Inter`), ukuran teks eksak, spacing, radius, dan shadow merupakan perkiraan visual yang dapat disesuaikan dengan mudah lewat `tailwind.config.js` dan `src/index.css`.
- Seluruh format mata uang menggunakan Rupiah (`formatRupiah` di `src/lib/format.js`, contoh: `Rp 1.250.000`).
