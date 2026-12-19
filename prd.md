# Product Requirements Document (PRD) — ActionVerse

**Jenis Produk:** Digital Product Catalog & E-Commerce Platform  
**Konsep Produk:** Platform Katalog Digital & E-Commerce Action Figure Hasil 3D Printing  
**Arsitektur Platform:** Front-End Web, Back-End RESTful API & Database, Mobile App (Android/iOS)  

---

## 1. Ringkasan Eksekutif & Konteks Produk

### 1.1 Latar Belakang & Problem Statement
Kolektor dan penggemar budaya pop (*anime, game, mecha, heroes, kaiju*) sering kesulitan menemukan *action figure* eksklusif hasil produksi kreator lokal dengan detail tinggi, pilihan edisi/varian yang transparan, serta akses pembelian lintas perangkat yang praktis. Di sisi pengelola toko, pencatatan katalog produk, stok, dan pesanan secara manual menghambat akurasi inventaris dan kecepatan layanan.

**ActionVerse** hadir sebagai platform katalog produk digital dan *e-commerce* terintegrasi (Web & Mobile) yang menghubungkan penggemar figur dengan katalog *action figure* berbasis 3D printing, dilengkapi simulasi pemesanan daring dan panel administrasi terpusat.

### 1.2 Tujuan Pengembangan
1. Menyelesaikan seluruh fitur inti platform secara stabil sebelum menambahkan fitur opsional.
2. Menghubungkan **Front-End Web (React)** dan **Mobile App (Flutter)** ke satu **Back-End RESTful API (Express + Prisma + MySQL)** yang terpublikasi secara *live*.
3. Menyediakan aplikasi siap pakai yang bebas *bug* kritikal serta bebas tombol mati (*dead button*) pada seluruh alur pengguna.

---

## 2. Penyelarasan & Keputusan Desain Sistem

### 2.1 Cakupan Fitur Platform (Web & Mobile)

| No | Modul / Fitur | Cakupan Mobile App | Cakupan Web App | Keputusan Teknis |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **Autentikasi Pengguna** (*register, login, logout*) | Login, Register, Profile | Login & Register Pelanggan + Login Admin | Menerapkan *Role-Based Access Control* (`CUSTOMER` & `ADMIN`). Autentikasi diseragamkan menggunakan `Email` + `Password`. |
| 2 | **Beranda Daftar Produk** | Beranda Pelanggan | Web Storefront Pelanggan | Menampilkan *Banner*, *Categories*, dan *Featured Products* secara selaras di Web dan Mobile. |
| 3 | **Katalog Produk** | Katalog & Semua Kategori | Halaman Katalog Publik + Tabel Stok Admin | Katalog produk publik dapat diakses tanpa login agar pengunjung dapat langsung menjelajahi figur sebelum masuk ke akun. |
| 4 | **Halaman Detail Produk** | Detail Produk | Detail Produk | Menampilkan galeri gambar, informasi sisa stok, pilihan varian edisi, dan tombol *Wishlist* (ikon hati). |
| 5 | **Pencarian Produk** | Pencarian Kata Kunci | Pencarian di Katalog & Tabel Admin | Implementasi *search bar* dinamis berdasarkan nama/kata kunci produk. |
| 6 | **Interaksi Pengguna** (*Wishlist* & *Cart*) | Wishlist & Shopping Cart | Wishlist & Shopping Cart | Tersinkronisasi melalui akun pengguna yang sama antara Web dan Mobile. |
| 7 | **Pengelolaan Data Produk** | Konsumsi Data API | Panel Admin (`Stocks` CRUD) | Menyediakan tabel stok beserta form *Tambah Produk* dan *Edit Produk* di Web Admin. |
| 8 | **Integrasi API Terpusat** | Terhubung REST API | Terhubung REST API | Seluruh data produk, autentikasi, favorit, keranjang, dan pesanan berasal dari satu database MySQL melalui REST API. |

### 2.2 Aturan Konsistensi Antarmuka & Non-Ideal State
1. **Standardisasi Mata Uang:** Seluruh harga produk, keranjang, dan transaksi diseragamkan menggunakan **Rupiah (`IDR` / `Rp`)**.
2. **Penanganan State Non-Ideal:** Aplikasi Web dan Mobile wajib menampilkan *Loading State* (skeleton/spinner), *Empty State* (pencarian tidak ditemukan / keranjang kosong), dan *Error State* (gagal memuat API).
3. **Pencegahan *Dead Button*:**
   - **Kategori Utama:** Ditetapkan menjadi **`Mecha`, `Anime`, `Heroes`, dan `Kaiju`** agar setiap kategori langsung menampilkan produk nyata.
   - **Menu Halaman Profil:** Fokus pada menu aktif: **Alamat Pengiriman, Order History, Keamanan (Ganti Kata Sandi), dan Help & Support (FAQ)**.
   - **Rating Produk:** Ditampilkan menggunakan atribut `rating` bawaan produk (misal `4.8`–`5.0`).

---

## 3. Arsitektur Sistem & Tech Stack

```mermaid
flowchart LR
    subgraph Clients["Aplikasi Klien"]
        FE["Front-End Web (React.js + Vite + TailwindCSS)"]
        MOB["Mobile App (Flutter + Provider/FutureBuilder)"]
    end

    subgraph Backend["Back-End Server (Railway / Render)"]
        API["RESTful API (Node.js + Express.js)"]
        AUTH["Middleware Auth (JWT + bcrypt + RBAC)"]
        ORM["Prisma ORM"]
    end

    subgraph Storage["Penyimpanan Data & Media"]
        DB[("MySQL Database (Railway / Aiven)")]
        IMG["Media Storage (Cloudinary / Multer Uploads)"]
    end

    FE -->|"HTTPS REST (Axios)"| API
    MOB -->|"HTTPS REST (HTTP / Dio)"| API
    API --> AUTH
    API --> ORM
    ORM --> DB
    API --> IMG
```

### Rincian Stack Teknologi

| Lapisan | Teknologi Utama | Library & Tools Pendukung | Deployment / Output |
| :--- | :--- | :--- | :--- |
| **Front-End (Web)** | React.js (JavaScript ES6+), Vite, TailwindCSS | `react-router-dom` (routing & protected route), `axios` (API client + interceptor JWT), Context API / `zustand` (auth & cart state), `lucide-react` (ikon) | **Vercel** atau **Netlify** (Live URL) |
| **Back-End (API)** | Node.js, Express.js, Prisma ORM | `mysql2` / Prisma MySQL, `jsonwebtoken` (JWT), `bcrypt` (password hashing), `cors`, `multer` + `cloudinary` (atau static `/uploads`), `zod` / `express-validator`, **Postman** (dokumentasi koleksi API) | **Railway** atau **Render** + MySQL Cloud (**Railway / Aiven**) |
| **Mobile App** | Flutter, Dart | `http` atau `dio` (networking), `provider` / `FutureBuilder` (state & async UI), `shared_preferences` (simpan token JWT sesi lokal) | **File APK Release** & **Android Emulator** |

---

## 4. Ruang Lingkup & Prioritas Fitur (MoSCoW)

### Prioritas P0 — Fitur Inti Wajib
1. **Autentikasi & Otorisasi (FE, Mobile, BE):** Register pelanggan, Login (Pelanggan & Admin), Logout, proteksi rute menggunakan JWT, dan pembedaan role `CUSTOMER` vs `ADMIN`.
2. **Beranda Pelanggan (FE & Mobile):** Banner promosi, daftar kategori utama (*Anime, Mecha, Heroes, Kaiju*), dan daftar *Featured Products*.
3. **Katalog & Pencarian Produk (FE & Mobile):** Menampilkan seluruh produk aktif dengan pagination/grid, disertai pencarian berdasarkan kata kunci nama produk.
4. **Detail Produk & Pilihan Varian (FE & Mobile):** Galeri gambar produk, nama, kategori, harga (`Rp`), deskripsi/spesifikasi figur, stok tersedia, dan pemilihan varian edisi (misal: `Standard` / `Deluxe`).
5. **Interaksi Favorit / Wishlist (FE & Mobile):** Tambah/hapus produk ke daftar *Wishlist*, halaman daftar *Wishlist* pengguna.
6. **Keranjang Belanja Dasar (FE & Mobile):** Tambah produk beserta variannya ke keranjang dan lihat isi keranjang.
7. **API & Database Produk (BE):** Skema MySQL terintegrasi Prisma dengan data awal minimal 12–15 produk *action figure*.

### Prioritas P1 — Fitur MVP Lanjutan
1. **Filter & Sort Katalog (FE & Mobile):** Filter berdasarkan kategori & ketersediaan stok (*In Stock*), urutkan berdasarkan harga terendah/tertinggi dan produk terbaru.
2. **Pengelolaan Keranjang Penuh (FE & Mobile):** Ubah kuantitas (`+` / `-`) dengan validasi batas stok, hapus item, dan kalkulasi *Order Summary* otomatis (Subtotal + Ongkos Kirim tetap/simulasi + Total).
3. **Profil Pengguna & Buku Alamat Pengiriman (FE & Mobile):** Edit nama/nomor telepon, ganti password, serta CRUD daftar alamat pengiriman dengan penanda alamat utama (*default*).
4. **Simulasi Checkout & Konfirmasi Pembayaran (FE & Mobile):** Pilih alamat pengiriman, pilih metode pembayaran simulasi (*Transfer Bank / QRIS / E-Wallet* tanpa *payment gateway* pihak ketiga), buat pesanan (`Place Order`), pengurangan stok otomatis di BE, dan halaman *Payment Successful* beserta nomor pesanan.
5. **Riwayat Pesanan / Order History (FE & Mobile):** Melihat daftar transaksi milik pengguna beserta status pesanan (`PENDING`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`) dan rincian itemnya.
6. **Web Admin Panel (FE Khusus Role `ADMIN` & BE):**
   - **Dashboard:** Kartu ringkasan (*Orders Completed, Total Revenue, Total Customers/Products*) dan daftar *Top Products*.
   - **Manajemen Produk (`Stocks`):** Tabel daftar produk, filter stok (*All, Highest, Lowest, Out of Stock*), pencarian, serta form Tambah, Edit, dan Hapus/Nonaktifkan produk + varian.
   - **Manajemen Pesanan (`Orders`):** Tabel seluruh pesanan masuk, lihat detail pesanan & alamat pembeli, serta ubah status pesanan.
   - **Daftar Pelanggan (`Customers`):** Tabel data pelanggan terdaftar & pencarian.
   - **Pengaturan Admin (`Settings`):** Ubah nama, email, dan password akun admin.

### Prioritas P2 — Backlog Opsional
- **Custom Order 3D Figure:** Form pengajuan figur kustom 3 langkah (spesifikasi ukuran/deskripsi + upload maks. 5 gambar referensi) untuk ditinjau Admin.
- **Notifikasi In-App Sederhana:** Riwayat perubahan status pesanan pengguna.

### Out-of-Scope
- Integrasi *Payment Gateway* finansial asli (Visa/MasterCard/PayPal/Midtrans produksi) dan fitur simpan kartu kredit.
- Sistem poin loyalitas (*VersePoints*), katalog tukar *Merchandise*, dan manajemen *Voucher*.
- Autentikasi OAuth pihak ketiga (Google/Facebook/Apple), *Two-Factor Authentication (2FA)*, dan log perangkat login (*Keamanan* cukup mencakup **Ganti Kata Sandi**).
- *Live Chat* agen CS real-time (*Help and Support* cukup menampilkan halaman FAQ statis & tautan kontak email/WhatsApp), POS kasir fisik offline, kalkulasi bahan baku resin/filamen otomatis, dan NFT.

---

## 5. Spesifikasi Fungsional & Alur Pengguna

### 5.1 Identitas Visual & Konsistensi Antarmuka
- **Palet Warna Utama:** Latar putih ke merah muda lembut (`#FFF5F8`), aksen utama gradasi Pink-Ungu (`#E06C88` hingga `#9B6B9E`), tombol aktif Admin magenta tegas (`#E11D74`), dan teks gelap (`#1A1A1A`).
