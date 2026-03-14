# FTIK UNISMU — Backend API

REST API lengkap untuk CMS website FTIK UNISMU, dibangun dengan **Node.js + Express + TypeScript + Prisma ORM + MySQL**.

---

## 🏗 Arsitektur

```
ftik-backend/
├── src/
│   ├── controllers/
│   │   ├── auth.controller.ts        # Login, logout, refresh token, ganti password
│   │   ├── news.controller.ts        # CRUD berita & artikel
│   │   ├── announcement.controller.ts # CRUD pengumuman
│   │   ├── media.controller.ts       # Upload, kelola media library
│   │   ├── menu.controller.ts        # CRUD menu navigasi + tree
│   │   └── misc.controller.ts        # Links, Programs, Settings, Gallery, Dashboard, Users
│   ├── middleware/
│   │   ├── auth.ts                   # JWT authenticate + authorize(role)
│   │   ├── upload.ts                 # Multer config (diskStorage, filter)
│   │   └── errorHandler.ts           # Global error + Prisma error handler
│   ├── routes/
│   │   └── index.ts                  # Semua route (public + admin)
│   ├── utils/
│   │   ├── prisma.ts                 # Prisma client singleton
│   │   ├── jwt.ts                    # Sign/verify access & refresh token
│   │   └── helpers.ts                # Response helpers, paginate, slugify
│   ├── app.ts                        # Express setup (CORS, Helmet, RateLimit)
│   └── server.ts                     # Entry point, DB connect, graceful shutdown
├── prisma/
│   ├── schema.prisma                 # 11 model: User, News, Announcement, Media...
│   └── seed.ts                       # Seed data lengkap
├── database/
│   └── schema.sql                    # Raw MySQL DDL + Views + Stored Procedures
├── uploads/                          # File upload directory (gitignored)
├── .env.example                      # Template environment variables
└── package.json
```

---

## ⚙️ Instalasi & Setup

### 1. Prasyarat
- **Node.js** ≥ 18.x
- **MySQL** ≥ 8.0
- **npm** ≥ 9.x

### 2. Clone & Install

```bash
# Ekstrak ZIP
unzip ftik-unismu-backend.zip
cd ftik-backend

# Install dependencies
npm install
```

### 3. Konfigurasi Environment

```bash
# Copy template
cp .env.example .env

# Edit .env — sesuaikan koneksi database
nano .env
```

**Isi wajib di `.env`:**
```env
DATABASE_URL="mysql://root:PASSWORD@localhost:3306/ftik_unismu"
JWT_SECRET="ganti-dengan-string-acak-min-32-karakter"
JWT_REFRESH_SECRET="ganti-dengan-string-acak-lain-min-32-karakter"
BASE_URL="http://localhost:5000"
```

### 4. Setup Database

**Opsi A — via Prisma (Recommended):**
```bash
# Generate Prisma client
npm run prisma:generate

# Buat semua tabel di MySQL
npm run db:push
# atau: npx prisma migrate dev --name init

# Isi data awal (seed)
npm run db:seed
```

**Opsi B — via SQL langsung:**
```bash
# Import schema SQL ke MySQL
mysql -u root -p < database/schema.sql

# Kemudian seed via Prisma
npm run db:seed
```

### 5. Jalankan Server

```bash
# Development (hot-reload)
npm run dev

# Production
npm run build
npm start
```

Server berjalan di: `http://localhost:5000`

---

## 🔑 Kredensial Default

Setelah seed:

| Username    | Password      | Role        |
|-------------|---------------|-------------|
| superadmin  | Admin@1234    | SUPERADMIN  |
| admin       | Admin@1234    | ADMIN       |
| editor      | Editor@1234   | EDITOR      |

---

## 📡 API Endpoints

### Base URL: `http://localhost:5000/api`

---

### 🔓 Auth (Public)

| Method | Endpoint                  | Keterangan                    |
|--------|---------------------------|-------------------------------|
| GET    | `/health`                 | Cek status server             |
| POST   | `/auth/login`             | Login, dapat accessToken      |
| POST   | `/auth/refresh`           | Perbarui accessToken          |
| POST   | `/auth/logout`            | Logout, hapus refreshToken    |
| GET    | `/auth/me`                | Data user yang login          |
| PUT    | `/auth/change-password`   | Ubah password                 |

**Login request:**
```json
POST /api/auth/login
{
  "username": "admin",
  "password": "Admin@1234"
}
```
**Response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGci...",
    "user": { "id": 2, "username": "admin", "role": "ADMIN", ... }
  }
}
```

---

### 📰 Berita (Public)

| Method | Endpoint               | Keterangan                         |
|--------|------------------------|------------------------------------|
| GET    | `/news`                | Daftar berita (filter, paginate)   |
| GET    | `/news/categories`     | Daftar kategori & jumlah           |
| GET    | `/news/:slug`          | Detail berita (auto-increment view)|

**Query params:** `?status=PUBLISH&category=Prestasi&featured=true&search=AI&page=1&limit=10`

---

### 📣 Pengumuman (Public)

| Method | Endpoint                 | Keterangan                        |
|--------|--------------------------|-----------------------------------|
| GET    | `/announcements`         | Daftar pengumuman                 |
| GET    | `/announcements/:id`     | Detail pengumuman                 |

---

### 🔒 Admin: Berita

| Method | Endpoint                      | Role          |
|--------|-------------------------------|---------------|
| POST   | `/admin/news`                 | ADMIN, EDITOR |
| PUT    | `/admin/news/:id`             | ADMIN, EDITOR |
| DELETE | `/admin/news/:id`             | ADMIN         |
| PATCH  | `/admin/news/:id/status`      | ADMIN         |

**Upload thumbnail:** `multipart/form-data`, field: `thumbnail`

---

### 🔒 Admin: Pengumuman

| Method | Endpoint                              | Role          |
|--------|---------------------------------------|---------------|
| POST   | `/admin/announcements`                | ADMIN, EDITOR |
| PUT    | `/admin/announcements/:id`            | ADMIN, EDITOR |
| DELETE | `/admin/announcements/:id`            | ADMIN         |
| PATCH  | `/admin/announcements/:id/status`     | ADMIN         |

---

### 🔒 Admin: Media Library

| Method | Endpoint                           | Keterangan                   |
|--------|------------------------------------|------------------------------|
| GET    | `/admin/media`                     | Daftar media (filter, paginate) |
| GET    | `/admin/media/stats`               | Statistik media              |
| GET    | `/admin/media/:id`                 | Detail media                 |
| POST   | `/admin/media/upload`              | Upload 1 file                |
| POST   | `/admin/media/upload-multiple`     | Upload hingga 20 file        |
| PUT    | `/admin/media/:id`                 | Update alt/caption           |
| DELETE | `/admin/media/:id`                 | Hapus 1 file                 |
| DELETE | `/admin/media/bulk`                | Hapus banyak file `{ids:[]}` |

**Query params upload:** `?folder=news` / `?folder=gallery` / `?folder=announcements`

---

### 🔒 Admin: Menu

| Method | Endpoint                     | Keterangan                    |
|--------|------------------------------|-------------------------------|
| GET    | `/menus`                     | Tree menu (public)            |
| GET    | `/admin/menus`               | Flat list (admin)             |
| POST   | `/admin/menus`               | Tambah menu baru              |
| PUT    | `/admin/menus/:id`           | Edit menu                     |
| DELETE | `/admin/menus/:id`           | Hapus menu + sub-menu         |
| PATCH  | `/admin/menus/:id/toggle`    | Toggle visible/hidden         |
| PATCH  | `/admin/menus/reorder`       | Ubah urutan `{items:[{id,sortOrder}]}` |

---

### 🔒 Admin: Lainnya

| Method | Endpoint                         | Keterangan                  |
|--------|----------------------------------|-----------------------------|
| GET    | `/admin/dashboard`               | Statistik dashboard         |
| GET    | `/admin/activity-log`            | Log aktivitas               |
| GET    | `/study-programs`                | Daftar program studi        |
| PUT    | `/admin/study-programs/:id`      | Edit program studi          |
| GET    | `/links`                         | Daftar hyperlink eksternal  |
| POST   | `/admin/links`                   | Tambah hyperlink            |
| PUT    | `/admin/links/:id`               | Edit hyperlink              |
| DELETE | `/admin/links/:id`               | Hapus hyperlink             |
| POST   | `/links/:id/click`               | Track klik (public)         |
| GET    | `/settings`                      | Baca pengaturan             |
| PUT    | `/admin/settings`                | Simpan pengaturan           |
| GET    | `/gallery`                       | Galeri foto                 |
| POST   | `/admin/gallery`                 | Tambah ke galeri            |
| DELETE | `/admin/gallery/:id`             | Hapus dari galeri           |
| GET    | `/admin/users`                   | Daftar user (SUPERADMIN)    |
| POST   | `/admin/users`                   | Tambah user (SUPERADMIN)    |
| PUT    | `/admin/users/:id`               | Edit user (SUPERADMIN)      |
| DELETE | `/admin/users/:id`               | Hapus user (SUPERADMIN)     |
| POST   | `/track`                         | Track page view             |

---

## 🔐 Autentikasi

Semua endpoint admin membutuhkan header:
```
Authorization: Bearer <accessToken>
```

Access token berlaku **15 menit**. Gunakan `/api/auth/refresh` dengan refresh token (httpOnly cookie) untuk mendapatkan token baru.

---

## 📂 File Upload

- Direktori: `uploads/` (otomatis dibuat)
- Subfolder: `news/`, `media/`, `gallery/`, `announcements/`, `general/`
- Format didukung: JPG, PNG, GIF, WEBP, MP4, MOV, PDF, DOC, XLSX, PPT
- Ukuran max: **50 MB**
- URL akses: `http://localhost:5000/uploads/<folder>/<filename>`

---

## 🗄 Database MySQL

### Tabel Utama

| Tabel             | Keterangan                        |
|-------------------|-----------------------------------|
| `users`           | Akun admin (SUPERADMIN/ADMIN/EDITOR) |
| `refresh_tokens`  | JWT refresh token store           |
| `news`            | Berita & artikel                  |
| `announcements`   | Pengumuman kampus                 |
| `media`           | Media library (upload files)      |
| `menus`           | Navigasi website (self-referencing) |
| `external_links`  | Hyperlink eksternal               |
| `study_programs`  | Data program studi                |
| `settings`        | Konfigurasi website               |
| `gallery`         | Foto galeri                       |
| `activity_logs`   | Log aktivitas admin               |
| `page_views`      | Counter kunjungan halaman         |

### Views

| View                    | Keterangan                        |
|-------------------------|-----------------------------------|
| `v_published_news`      | Berita publish + info author      |
| `v_active_announcements`| Pengumuman aktif + belum expired  |
| `v_dashboard_stats`     | Ringkasan statistik dashboard     |

### Stored Procedures

| Prosedur                   | Keterangan                    |
|----------------------------|-------------------------------|
| `sp_increment_news_view`   | Tambah view count berita      |
| `sp_track_link_click`      | Tambah click count link       |
| `sp_clean_expired_tokens`  | Hapus refresh token expired   |
| `sp_get_menu_tree`         | Ambil menu sebagai tree       |

---

## 🔌 Integrasi dengan Frontend Next.js

Di `ftik-unismu` (frontend), update API calls untuk mengarah ke backend:

```typescript
// lib/api.ts
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const fetchNews = async (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  const res = await fetch(`${API_BASE}/news?${qs}`);
  return res.json();
};

export const adminPost = async (endpoint: string, data: unknown, token: string) => {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  return res.json();
};
```

---

## 🚀 Deployment

### Menggunakan PM2
```bash
npm run build
npm install -g pm2
pm2 start dist/server.js --name ftik-api
pm2 save
pm2 startup
```

### Environment Production
```env
NODE_ENV=production
DATABASE_URL="mysql://user:pass@host:3306/ftik_unismu"
JWT_SECRET="<32+ random chars>"
JWT_REFRESH_SECRET="<32+ random chars>"
FRONTEND_URL="https://ftik.unismu.ac.id"
BASE_URL="https://api.ftik.unismu.ac.id"
```

---

## 📋 Prisma Commands Cheatsheet

```bash
npx prisma studio          # GUI database browser (localhost:5555)
npx prisma migrate dev     # Buat & apply migration baru
npx prisma migrate deploy  # Deploy migration (production)
npx prisma db push         # Sync schema tanpa migration (dev)
npx prisma generate        # Regenerate client setelah schema berubah
npx prisma db seed         # Jalankan seed
```
