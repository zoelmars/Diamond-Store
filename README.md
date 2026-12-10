# Diamond Store

Toko online **diamond Mobile Legends: Bang Bang**. Harga selalu **Rp1.000 per
diamond**. Pembayaran dilakukan manual (transfer bank / e-wallet), lalu admin
memeriksa bukti pembayaran dan mengirim diamond secara manual. Semua pesanan
tercatat rapi di database.

> Ringkasnya: customer pesan diamond → bayar manual → upload bukti → admin
> verifikasi → admin kirim diamond → selesai.

---

## Daftar isi

1. [Apa saja fiturnya](#apa-saja-fiturnya)
2. [Teknologi yang dipakai](#teknologi-yang-dipakai)
3. [Cara menjalankan (paling cepat)](#cara-menjalankan-paling-cepat)
4. [Cara menjalankan dengan Docker](#cara-menjalankan-dengan-docker)
5. [Cara memakai aplikasinya](#cara-memakai-aplikasinya)
6. [Perintah yang sering dipakai](#perintah-yang-sering-dipakai)
7. [Arti status pesanan](#arti-status-pesanan)
8. [Struktur folder](#struktur-folder)
9. [Konfigurasi environment (.env)](#konfigurasi-environment-env)
10. [Menjalankan test](#menjalankan-test)
11. [Masalah umum & solusinya](#masalah-umum--solusinya)
12. [Catatan untuk production](#catatan-untuk-production)

---

## Apa saja fiturnya

**Untuk customer**
- Wajib daftar dan login dulu sebelum memesan.
- Hanya tersedia game Mobile Legends.
- Isi nominal diamond bebas (bilangan bulat, 1–100.000).
- Harga otomatis: nominal × Rp1.000. Dihitung ulang di server, jadi tidak bisa diakali dari browser.
- Halaman checkout jelas: total bayar, nomor rekening, nomor pesanan.
- Upload bukti pembayaran (JPG, PNG, WEBP, atau PDF, maksimal 5 MB).
- Lihat riwayat pesanan, status, dan catatan dari admin.
- Bisa batalkan pesanan selama belum dibayar atau setelah pembayaran ditolak.
- Bisa upload ulang bukti kalau pembayaran ditolak.

**Untuk admin**
- Dashboard: antrean verifikasi, antrean pengiriman, pendapatan, statistik.
- Cari dan filter semua pesanan.
- Lihat detail pesanan: data tujuan, bukti pembayaran, riwayat status.
- Verifikasi atau tolak pembayaran (dengan catatan).
- Tandai "sudah dikirim" setelah diamond benar-benar dikirim manual.
- Lihat daftar customer dan jumlah pesanannya.

**Aturan penting yang dijaga sistem**
- Status pembayaran **tidak pernah** jadi "berhasil" sebelum admin verifikasi.
- Harga dan total selalu dihitung ulang di server (tidak percaya data dari browser).
- Setiap perubahan status penting memakai transaksi database, jadi tidak bisa dobel proses.
- Semua perubahan status dicatat (siapa, kapan, jadi apa) sebagai jejak audit.

---

## Teknologi yang dipakai

| Bagian | Teknologi |
| --- | --- |
| Tampilan | Next.js (React) + TypeScript + Tailwind CSS + komponen ala shadcn/ui |
| Logika server | Next.js Server Actions + lapisan service terpisah |
| Database | MySQL / MariaDB + Prisma ORM |
| Login | Auth.js (NextAuth v5), password di-hash bcrypt |
| Validasi | Zod (dipakai ulang di server) |
| Test | Vitest (unit + integrasi database) |
| Deploy | Docker (multi-stage) + docker-compose |

---

## Cara menjalankan (paling cepat)

**Yang dibutuhkan:** Node.js 22+, MySQL 8 atau MariaDB 11, npm.

### 1. Masuk ke folder proyek
```bash
cd diamond-store
```

### 2. Install dependency
```bash
npm install
```

### 3. Siapkan database
Buat dua database (satu untuk aplikasi, satu untuk test):
```sql
CREATE DATABASE diamond_store CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE diamond_store_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 4. Siapkan file konfigurasi
```bash
cp .env.example .env
```
Buka `.env` lalu isi yang penting:
- `DATABASE_URL` → sesuaikan user/password MySQL kamu.
- `AUTH_SECRET` → isi string acak. Buat dengan:
  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```
- `ADMIN_EMAIL` dan `ADMIN_PASSWORD` → akun admin pertama.
- `PAYMENT_*` → nomor rekening/e-wallet tujuan transfer.

### 5. Buat tabel database + akun admin
```bash
npm run db:generate
npm run db:deploy
npm run db:seed
```

### 6. Jalankan aplikasi
```bash
npm run dev
```

Buka di browser: **http://localhost:3000**

Login admin memakai `ADMIN_EMAIL` dan `ADMIN_PASSWORD` yang kamu isi di `.env`.

### 7. (Opsional) Jalankan versi production
```bash
npm run build
npm start
```

> Catatan: karena proyek memakai `output: "standalone"`, `npm start` akan
> menampilkan peringatan. Untuk benar-benar menjalankan hasil build standalone:
> ```bash
> cp -r .next/static .next/standalone/.next/static
> node --env-file=.env .next/standalone/server.js
> ```
> Paling mudah tetap pakai `npm run dev` untuk pengembangan.

---

## Cara menjalankan dengan Docker

Cocok kalau tidak mau install MySQL manual. Docker akan menjalankan aplikasi +
database sekaligus.

### 1. Siapkan `.env` untuk Docker
Isi minimal variabel ini di `.env` (di samping file `docker-compose.yml`):
```env
AUTH_SECRET="string-acak-panjang"
ADMIN_NAME="Store Admin"
ADMIN_EMAIL="admin@emailkamu.com"
ADMIN_PASSWORD="PasswordKuat123!"
APP_URL="http://localhost:3000"

# Kredensial database Docker (boleh diganti)
MYSQL_DATABASE="diamond_store"
MYSQL_USER="diamond"
MYSQL_PASSWORD="password-database-kuat"
MYSQL_ROOT_PASSWORD="password-root-kuat"

# Rekening tujuan transfer
PAYMENT_BANK_NAME="BCA"
PAYMENT_BANK_ACCOUNT_NUMBER="1234567890"
PAYMENT_BANK_ACCOUNT_NAME="Nama Pemilik Rekening"
PAYMENT_EWALLET_NAME="DANA"
PAYMENT_EWALLET_NUMBER="081234567890"
PAYMENT_EWALLET_ACCOUNT_NAME="Nama Pemilik E-Wallet"
```

### 2. Build dan jalankan
```bash
docker compose up -d --build
```

### 3. Buat akun admin
```bash
docker compose exec app node scripts/create-admin.mjs
```

### 4. Cek aplikasi
- Buka: http://localhost:3000
- Cek kesehatan: http://localhost:3000/api/health

### 5. Hentikan
```bash
docker compose down
```

Data database dan bukti pembayaran disimpan di volume Docker (`db-data` dan
`proofs`), jadi tidak hilang saat container dimatikan.

---

## Cara memakai aplikasinya

### Sisi customer
1. Buka `/register`, daftar akun baru.
2. Login, lalu buka menu **Top Up**.
3. Isi **User ID**, **Server ID** (lihat di profil Mobile Legends), dan **nominal diamond**.
4. Klik **Buat Pesanan**. Kamu akan diarahkan ke halaman detail pesanan.
5. Transfer sesuai **total** ke rekening yang tertera.
6. Upload **bukti pembayaran** di halaman yang sama.
7. Tunggu admin verifikasi. Status akan berubah sendiri.
8. Setelah admin kirim diamond, status jadi **Diamond Terkirim**.

### Sisi admin
1. Login dengan akun admin.
2. Buka **Admin → Pesanan**.
3. Cari pesanan yang statusnya **Menunggu Verifikasi**.
4. Buka detail, periksa bukti transfer.
5. Klik **Verifikasi Pembayaran** (atau **Tolak** dengan alasan).
6. Setelah diamond dikirim manual ke akun game customer, klik **Tandai Sudah Dikirim**.

---

## Perintah yang sering dipakai

| Perintah | Kegunaan |
| --- | --- |
| `npm run dev` | Jalankan untuk development (auto reload) |
| `npm run build` | Build versi production |
| `npm start` | Jalankan hasil build |
| `npm run lint` | Cek gaya penulisan kode |
| `npm run typecheck` | Cek tipe TypeScript |
| `npm test` | Jalankan semua test |
| `npm run test:unit` | Test cepat tanpa database |
| `npm run test:integration` | Test alur pesanan (pakai database test) |
| `npm run db:generate` | Buat Prisma Client |
| `npm run db:deploy` | Terapkan migrasi database |
| `npm run db:migrate` | Buat migrasi baru (saat ubah schema) |
| `npm run db:seed` | Buat akun admin awal |
| `npm run db:studio` | Buka GUI untuk melihat isi database |
| `npm run admin:create` | Buat akun admin tambahan |

---

## Arti status pesanan

```
Menunggu Pembayaran  →  Menunggu Verifikasi  →  Pembayaran Terverifikasi  →  Diamond Terkirim
        │                        │
        │                        └── (ditolak) Pembayaran Ditolak ──(upload ulang)──┐
        │                                                                          │
        └──────────────── Dibatalkan (oleh customer) ──────────────────────────────┘
```

| Status | Artinya |
| --- | --- |
| **Menunggu Pembayaran** | Pesanan dibuat, customer belum upload bukti. |
| **Menunggu Verifikasi** | Bukti sudah diupload, menunggu diperiksa admin. |
| **Pembayaran Ditolak** | Bukti tidak valid. Customer bisa upload ulang. |
| **Pembayaran Terverifikasi** | Admin sudah cek pembayaran. Diamond siap dikirim. |
| **Diamond Terkirim** | Selesai. Diamond sudah dikirim ke akun game. |
| **Dibatalkan** | Pesanan dibatalkan, tidak diproses. |

---

## Struktur folder

```
diamond-store/
├── prisma/
│   ├── schema.prisma        # Struktur tabel database
│   ├── migrations/          # Riwayat perubahan database
│   └── seed.ts              # Membuat akun admin awal
├── src/
│   ├── app/                 # Halaman & routing (Next.js App Router)
│   │   ├── (auth)/          # Halaman login & register
│   │   ├── (customer)/      # Dashboard, top up, pesanan (customer)
│   │   ├── admin/           # Dashboard & kelola (admin)
│   │   └── api/             # Endpoint: auth, bukti pembayaran, health
│   ├── components/          # Komponen tampilan yang bisa dipakai ulang
│   │   ├── ui/              # Komponen dasar (tombol, kartu, input, dll)
│   │   ├── forms/           # Form customer & admin
│   │   ├── orders/          # Tabel, badge status, timeline, preview bukti
│   │   └── layout/          # Header, footer, sidebar admin
│   ├── lib/                 # Utilitas & aturan (harga, status, validasi)
│   ├── server/              # Logika server (service, aksi, penjaga akses)
│   ├── auth.ts              # Konfigurasi login (Auth.js)
│   └── middleware.ts        # Penjaga halaman (redirect & role)
├── tests/
│   ├── unit/                # Test cepat (harga, validasi, status)
│   └── integration/         # Test alur pesanan dengan database
├── scripts/
│   └── create-admin.mjs     # Script buat admin (dipakai di Docker)
├── Dockerfile
├── docker-compose.yml
└── .env.example
```

**Prinsip pentingnya:** halaman (UI) tidak menyentuh database langsung. Halaman
memanggil *service* di `src/server/services`, dan service itu yang memvalidasi
input, menghitung harga, dan menyimpan dengan transaksi.

---

## Konfigurasi environment (.env)

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `DATABASE_URL` | Ya | Alamat koneksi MySQL untuk Prisma |
| `AUTH_SECRET` | Ya | Kunci rahasia login. Minimal 32 karakter acak |
| `AUTH_TRUST_HOST` | Saat deploy | Set `true` kalau di belakang reverse proxy |
| `NEXTAUTH_URL` | Saat deploy | URL publik aplikasi (mis. `https://tokoku.com`) |
| `ADMIN_NAME` | Seed | Nama admin awal |
| `ADMIN_EMAIL` | Seed | Email admin awal |
| `ADMIN_PASSWORD` | Seed | Password admin awal (min. 8 karakter) |
| `PAYMENT_BANK_*` | Ya | Nama bank, nomor rekening, nama pemilik |
| `PAYMENT_EWALLET_*` | Ya | Nama e-wallet, nomor, nama pemilik |
| `UPLOAD_DIR` | Ya | Folder simpan bukti pembayaran |
| `APP_NAME`, `APP_URL` | Ya | Nama dan URL aplikasi |
| `TEST_DATABASE_URL` | Opsional | Database untuk test (default `diamond_store_test`) |

---

## Menjalankan test

```bash
npm test                 # semua test (butuh MySQL test DB)
npm run test:unit        # hanya test cepat, tanpa database
npm run test:integration # test alur pesanan (database test akan di-reset)
```

> **Penting:** test integrasi akan **mengosongkan database test**
> (`TEST_DATABASE_URL`). Jangan arahkan ke database production!

Yang diuji antara lain: perhitungan harga, validasi input, aturan perubahan
status, pembuatan pesanan, validasi file bukti, verifikasi/penolakan/pengiriman,
pengecekan hak akses, pembatalan, dan statistik dashboard.

---

## Masalah umum & solusinya

**"Can't connect to local server" saat `npm run db:deploy`**
→ MySQL/MariaDB belum jalan. Nyalakan dulu:
```bash
sudo systemctl start mariadb    # atau: sudo systemctl start mysql
```

**"Authentication failed" waktu konek database**
→ Cek `DATABASE_URL` di `.env`. Pastikan user, password, dan nama database benar.

**Login gagal terus padahal password benar**
→ Pastikan akun admin sudah dibuat (`npm run db:seed`) dan `AUTH_SECRET` di `.env` terisi.

**Gambar bukti pembayaran tidak muncul**
→ Cek folder `UPLOAD_DIR` ada dan bisa ditulis aplikasi.

**Halaman admin malah balik ke dashboard**
→ Akun yang dipakai bukan admin. Pastikan role-nya `ADMIN` (cek lewat `npm run db:studio`).

**Test integrasi error soal database**
→ Pastikan database `diamond_store_test` sudah dibuat dan user punya izin membuat database (untuk reset).

---

## Catatan untuk production

Sebelum dipakai sungguhan:

- [ ] Ganti `AUTH_SECRET` dengan nilai acak baru dan simpan di secret manager.
- [ ] Ganti password admin default dengan yang kuat.
- [ ] Isi rekening pembayaran yang benar dan aktif.
- [ ] Pasang HTTPS, set `AUTH_TRUST_HOST=true` dan `NEXTAUTH_URL` ke domain asli.
- [ ] Backup rutin database dan folder bukti pembayaran.
- [ ] Pantau `/api/health` dan log aplikasi.
- [ ] Jangan buka akses database ke internet.
- [ ] Uji alur pesanan lengkap di staging sebelum go-live.

**Yang belum ada (bisa ditambah nanti):**
- Rate limiting untuk login/register.
- Notifikasi email/WhatsApp saat status berubah.
- Penyimpanan bukti pembayaran di object storage (S3) untuk banyak server.
- Payment gateway otomatis / API supplier (memang sengaja tidak dibuat — semua manual sesuai kebutuhan).

---

Dibuat dengan Next.js, Prisma, MySQL, dan Auth.js.
