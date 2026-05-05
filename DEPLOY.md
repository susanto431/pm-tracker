# Deploy Guide — PM & BA Tracker

## Struktur repo

```
pm-tracker/
├── backend/    → deploy ke Railway
└── frontend/   → deploy ke Vercel
```

Repo GitHub yang dipakai:
- `https://github.com/susanto431/pm-tracker.git`

Repo ini adalah **monorepo**, jadi:
- Railway connect ke repo yang sama, lalu set **Root Directory** ke `/backend`
- Vercel connect ke repo yang sama, lalu set **Root Directory** ke `/frontend`

Tidak perlu buat 2 repo GitHub terpisah.

---

## STEP 1 — Setup Railway (Backend + PostgreSQL)

### 1a. Buat PostgreSQL di Railway

1. Buka [railway.app](https://railway.app) → New Project
2. Pilih **Provision PostgreSQL**
3. Klik database yang terbuat → tab **Variables**
4. Copy nilai `DATABASE_URL` (format: `postgresql://...`)

### 1b. Deploy Backend ke Railway

1. Di project yang sama → **New Service → GitHub Repo**
2. Pilih repo `susanto431/pm-tracker`
3. Buka service backend → **Settings**
4. Set **Root Directory** = `/backend`
5. Railway akan auto-detect Node.js untuk service backend
6. Opsional: set **Watch Paths** ke `/backend/**` supaya perubahan frontend tidak ikut trigger deploy backend

### 1c. Set Environment Variables di Railway

Buka service backend → tab **Variables** → tambahkan:

```
DATABASE_URL        = (dari PostgreSQL di atas)
JWT_SECRET          = (generate: openssl rand -base64 32)
RESEND_API_KEY      = re_xxxxxxxxxx (dari dashboard Resend)
FROM_EMAIL          = noreply@yourdomain.com
FRONTEND_URL        = https://your-app.vercel.app (isi setelah Vercel deploy)
```

Catatan:
- `PORT` **tidak perlu** diisi manual. Railway akan menyediakan `PORT` sendiri.
- Kalau mau eksplisit, boleh tambahkan `MAIL_MODE=resend`, tapi di kode sekarang itu tidak wajib selama `RESEND_API_KEY` sudah ada.

### 1d. Jalankan Prisma schema sync

Di Railway terminal atau local dengan DATABASE_URL yang benar:

```bash
cd backend
npm install
npx prisma db push
npx prisma generate
```

### 1e. Catat Railway URL

Buka service → **Settings → Domains** → generate domain.
Contoh: `https://pm-tracker-backend.up.railway.app`

---

## STEP 2 — Setup Resend

1. Daftar di [resend.com](https://resend.com)
2. **API Keys** → Create API Key → copy `re_xxx...`
3. **Domains** → Add Domain → masukkan domain kamu → verifikasi DNS
4. Kalau belum punya domain, pakai email `onboarding@resend.dev` untuk test

---

## STEP 3 — Deploy Frontend ke Vercel

### 3a. Import repo monorepo ke Vercel

Tidak perlu push repo frontend terpisah. Gunakan repo yang sama:

`https://github.com/susanto431/pm-tracker.git`

### 3b. Deploy di Vercel

1. Buka [vercel.com](https://vercel.com) → New Project
2. Import repo `susanto431/pm-tracker`
3. Pada saat import, set **Root Directory** = `frontend`
4. Framework: **Next.js** (auto-detect)
5. **Environment Variables** → tambahkan:

```
NEXT_PUBLIC_API_URL = https://pm-tracker-backend.up.railway.app
```

6. Deploy → Vercel akan generate URL seperti `https://pm-tracker-frontend.vercel.app`

Opsional:
- Karena ini monorepo, setiap push bisa memicu deploy untuk project Vercel yang terhubung ke repo ini.
- Kalau nanti ingin lebih hemat build, aktifkan pengaturan build hanya saat ada perubahan di folder frontend.

### 3c. Update FRONTEND_URL di Railway

Setelah dapat Vercel URL, kembali ke Railway → Variables:

```
FRONTEND_URL = https://pm-tracker-frontend.vercel.app
```

Trigger redeploy Railway.

Catatan:
- Setelah mengubah `NEXT_PUBLIC_API_URL` di Vercel atau `FRONTEND_URL` di Railway, lakukan redeploy agar environment variable baru terpakai.

---

## STEP 4 — Verifikasi

### Cek backend berjalan:
```
GET https://your-backend.railway.app/health
→ {"status":"ok","ts":"..."}
```

### Test magic link:
1. Buka app Vercel
2. Masukkan email kamu
3. Cek inbox → klik magic link
4. Harusnya masuk ke dashboard

### Cek daily digest:
Kirim manual via Railway console:
```bash
node -e "require('./src/services/cron').runDailyDigest()"
```

---

## Struktur File Backend

```
backend/
├── src/
│   ├── index.js              # Express entry point
│   ├── middleware/
│   │   └── auth.js           # JWT middleware
│   ├── routes/
│   │   ├── auth.js           # POST /api/auth/request, /verify, GET /api/auth/me
│   │   ├── tasks.js          # CRUD template & custom tasks
│   │   └── checks.js         # Daily checks + history
│   ├── services/
│   │   ├── email.js          # Resend: magic link + daily digest
│   │   └── cron.js           # node-cron: 08:00 WIB digest
│   └── lib/
│       └── defaultTasks.js   # 16 task template default
└── prisma/
    └── schema.prisma         # DB schema: users, tasks, checks
```

## Struktur File Frontend

```
frontend/
├── app/
│   ├── page.js               # Redirect ke /dashboard atau /auth
│   ├── layout.js             # Root layout
│   ├── globals.css           # Tailwind + custom vars
│   ├── auth/
│   │   ├── page.js           # Form input email → magic link
│   │   └── verify/page.js    # Callback handler dari email link
│   ├── dashboard/page.js     # Dashboard: stats, progress, pending
│   ├── checklist/page.js     # Checklist harian dengan toggle
│   ├── history/page.js       # Riwayat harian
│   └── tasks/page.js         # Kelola template + custom task
├── components/
│   └── Navbar.js             # Navigation bar
└── lib/
    └── api.js                # API client wrapper (fetch + JWT)
```

---

## Troubleshoot Umum

| Problem | Solusi |
|---|---|
| CORS error | Pastikan `FRONTEND_URL` di Railway sesuai URL Vercel |
| Magic link 401 | Cek `JWT_SECRET` sama antara generate dan verify |
| Email tidak masuk | Cek Resend domain verified, `FROM_EMAIL` pakai domain terverifikasi |
| Prisma error | Jalankan `npx prisma db push` lagi setelah schema berubah |
| Railway crash | Cek logs di Railway → biasanya missing env variable |
