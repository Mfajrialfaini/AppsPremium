# AppVault 🚀

**AppVault** adalah platform marketplace Premium B2C (Business to Consumer) untuk menjual produk lisensi digital dan *software keys* secara otomatis dan instan.

> **LEGAL DISCLAIMER**
> Platform ini dibangun untuk memfasilitasi transaksi legal. **AppVault BUKAN tempat untuk menjual crack, mod, software bajakan, atau "akun sharing" ilegal.** Semua lisensi yang diperjualbelikan harus merupakan *retail key*, *OEM key*, atau lisensi berbayar resmi yang sah menurut hukum dan *Terms of Service* vendor terkait (misal: Microsoft, Adobe, dll).

---

## 🌟 Fitur Utama
### 🧑 Customer Side
- **Katalog Produk Dinamis**: Pencarian, filter kategori, sorting (terbaru, harga), filter sistem operasi & jenis lisensi.
- **Cart & Checkout Instan**: Alur *checkout* cepat. Jika produk memiliki ketersediaan "License Key", produk akan langsung dikirim sesaat setelah admin meyetujui (*Approve*) pembayaran.
- **My Licenses Dashboard**: Pelanggan dapat melihat semua riwayat *License Key* yang berhasil dibeli. Kode *License Key* dimasking sebagian (misal: `W11-****-****-DDDD`) dan dapat disalin langsung.
- **Support Ticket System**: Customer dapat mengajukan tiket bantuan jika ada kendala aktivasi atau transaksi. Admin dapat merespons dan melacak progresnya.

### 🛡️ Admin Side
- **Statistik Dashboard**: Melihat laporan harian dan bulanan penjualan, order pending, stok menipis, hingga *audit logs*.
- **Manajemen Order & Pembayaran**: Admin (atau tim Finance) dapat menyetujui transaksi (mengubah status ke PAID), yang secara *under the hood* akan otomatis menugaskan ketersediaan stok lisensi kepada pelanggan, lalu mengubah status order menjadi `LICENSE_SENT`.
- **Manajemen Produk & Kategori**: Create/Update produk lengkap dengan harga diskon, status publikasi, dll.
- **Tickets Inbox**: Admin membalas komplain atau permintaan pelanggan dengan fitur **Internal Note** agar staf support lain dapat berkoordinasi tanpa terlihat oleh pelanggan.

---

## 🛠️ Tech Stack
**Frontend:**
- React (Vite)
- TypeScript
- Tailwind CSS v4 (with PostCSS)
- React Router DOM
- TanStack Query (React Query)
- Lucide React (Icons)
- Recharts (Admin Charts)

**Backend:**
- NestJS (TypeScript)
- Prisma ORM
- MySQL
- JWT Auth (Passport)
- Bcrypt
- Swagger (API Documentation)

---

## 📂 Struktur Folder
```text
AppVault/
├── frontend/             # Aplikasi frontend (React Vite)
│   ├── src/
│   │   ├── components/   # Reusable UI components (Button, Input, dll)
│   │   ├── layouts/      # Layout (PublicLayout, AdminLayout, CustomerLayout)
│   │   ├── pages/        # File Pages berdasarkan roles
│   │   ├── services/     # API Axios integrations
│   │   ├── stores/       # React Context state management
│   │   └── types/        # TypeScript Interfaces
│   └── .env.example      # File env example
│
└── backend/              # Aplikasi backend (NestJS)
    ├── src/
    │   ├── auth/         # Module Autentikasi
    │   ├── products/     # Module Produk & Kategori
    │   ├── orders/       # Module Pesanan (Carts, Payments, dll)
    │   ├── tickets/      # Module Support Ticket
    │   ├── common/       # Interceptors, Filters, Guards, Decorators
    │   └── main.ts       # Entry point backend
    ├── prisma/
    │   ├── schema.prisma # Definisi Database
    │   └── seed.ts       # Script Data Seeding
    └── .env.example      # File env example
```

---

## 🚀 Instalasi & Menjalankan Project

### 1. Prasyarat
- Node.js (v18 atau ke atas disarankan)
- MySQL (Bisa menggunakan XAMPP, Laragon, dll)

### 2. Setup Backend
Masuk ke direktori `backend`:
```bash
cd backend
```
Install dependencies:
```bash
npm install
```
Konfigurasi Environment:
Copy file `.env.example` menjadi `.env`.
```bash
cp .env.example .env
```
Pastikan `DATABASE_URL` di dalam file `.env` mengarah ke database lokal Anda. Contoh jika Anda menggunakan Laragon tanpa password untuk user root:
`DATABASE_URL="mysql://root:@localhost:3306/appvault"`

Migrasi & Seed Database:
```bash
npx prisma db push
npx prisma db seed
```
*(Proses seed ini akan membuat dummy categories, products, license keys, serta akun admin dan customer).*

Jalankan Server Backend:
```bash
npm run start:dev
```
Server backend akan menyala di `http://localhost:3000`. 
Dokumentasi API (Swagger) dapat diakses di `http://localhost:3000/api/docs`.

### 3. Setup Frontend
Buka terminal baru, masuk ke direktori `frontend`:
```bash
cd frontend
```
Install dependencies:
```bash
npm install
```
Konfigurasi Environment:
Copy file `.env.example` menjadi `.env`.
```bash
cp .env.example .env
```
*(Pastikan VITE_API_URL mengarah ke backend, default: http://localhost:3000/api)*

Jalankan Server Frontend:
```bash
npm run dev
```
Buka browser pada alamat yang diberikan Vite (biasanya `http://localhost:5173`).

---

## 👥 Akun Dummy Login (Dari Seeder)
Gunakan akun di bawah ini untuk menguji fitur:

- **Admin Account**: 
  - Email: `admin@appvault.id`
  - Pass: `password123`
- **Customer Account**:
  - Email: `customer@appvault.id`
  - Pass: `password123`
- **Finance Account**:
  - Email: `finance@appvault.id`
  - Pass: `password123`
- **Support Account**:
  - Email: `support@appvault.id`
  - Pass: `password123`
- **Product Manager Account**:
  - Email: `pm@appvault.id`
  - Pass: `password123`

---

## 📖 Dokumentasi API (Swagger)
Setelah menjalankan backend (`npm run start:dev`), silakan akses Swagger Dashboard untuk mencoba seluruh Endpoint API di:
👉 **[http://localhost:3000/api/docs](http://localhost:3000/api/docs)**

---
*Created by Muhammad Fajri - Agentic Coding Assistance - 2026*
# AppsPremium
