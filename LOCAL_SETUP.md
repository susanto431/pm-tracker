# Local Setup — Step 1 & 2

Panduan ini fokus ke setup lokal backend dan frontend dulu, tanpa GitHub, Railway deploy, atau Vercel deploy.

## 1. Backend

Masuk ke folder backend:

```bash
cd backend
```

File `backend/.env` sudah disiapkan dengan default lokal:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/pm_tracker"
JWT_SECRET="..."
MAIL_MODE="console"
RESEND_API_KEY=""
FROM_EMAIL="onboarding@resend.dev"
FRONTEND_URL="http://localhost:3000"
PORT=3001
```

Kalau Anda pakai PostgreSQL dari Railway untuk development, cukup ganti `DATABASE_URL` di `backend/.env` dengan URL dari Railway.

Install dependency lalu sinkronkan schema ke database:

```bash
npm install
npx prisma db push
```

Jalankan backend:

```bash
npm run dev
```

Backend akan aktif di `http://localhost:3001`.

## 2. Frontend

Masuk ke folder frontend:

```bash
cd frontend
```

File `frontend/.env.local` juga sudah disiapkan:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

Install dependency lalu jalankan frontend:

```bash
npm install
npm run dev
```

Frontend akan aktif di `http://localhost:3000`.

## 3. Test login lokal tanpa Resend

Selama `MAIL_MODE="console"`, backend tidak kirim email sungguhan. Sebagai gantinya:

1. Buka `http://localhost:3000/auth`
2. Masukkan email
3. Klik `Kirim Magic Link`
4. Akan muncul tombol `Buka Magic Link Dev`

Flow ini dipakai supaya backend + frontend bisa dites dulu sebelum setup Resend.

## 4. Nanti saat mau deploy

Saat masuk ke Railway/Vercel/Resend:

- ubah `MAIL_MODE` menjadi `resend`
- isi `RESEND_API_KEY`
- ganti `FROM_EMAIL` ke email/domain terverifikasi
- ganti `FRONTEND_URL` ke URL frontend Vercel
- ganti `NEXT_PUBLIC_API_URL` ke URL backend Railway
