# FTIK UNISMU — Website Full-Stack v7

## Struktur Folder
```
ftik-unismu-v7/
├── frontend/     → Next.js 15 (App Router)
└── backend/      → Node.js + Express + Prisma + MySQL
```

## Cara Menjalankan (Development)

### Backend
```bash
cd backend
npm install
cp .env.example .env          # isi DATABASE_URL dan JWT secrets
npx prisma db push
npm run db:seed
npm run dev                   # → http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
# .env.local sudah ada, sesuaikan jika perlu
npm run dev                   # → http://localhost:3000
# Admin: http://localhost:3000/admin/login
```

## Akun Default
| Role | Username | Password |
|------|----------|----------|
| SUPERADMIN | superadmin | SuperAdmin@2025 |
| ADMIN | admin | Admin@FTIK2025 |
| EDITOR | editor | Editor@FTIK2025 |

> Lihat `ftik-unismu-dokumentasi-final-v7.docx` untuk panduan deployment lengkap.
