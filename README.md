# Eky Baroon — Personal Portfolio

Starter project Next.js + TypeScript + Tailwind CSS + Supabase. Desain mengikuti referensi visual: dark editorial, violet accents, hero asimetris, section portfolio, dan admin CMS.

## 1. Persyaratan
- Node.js 18.17+ (disarankan Node 20 LTS)
- Akun Supabase
- Akun GitHub dan Vercel untuk deployment (opsional)

## 2. Instalasi
```bash
npm install
cp .env.example .env.local
npm run dev
```
Buka http://localhost:3000.

## 3. Konfigurasi Supabase
1. Buat project baru di Supabase.
2. Buka SQL Editor dan jalankan isi `supabase/schema.sql`.
3. Buka Project Settings > API, salin Project URL dan anon/publishable key.
4. Isi `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_OR_PUBLISHABLE_KEY
```
5. Restart server (`Ctrl+C`, lalu `npm run dev`).

Jangan pernah memasukkan `service_role` key ke file frontend atau GitHub.

## 4. Membuat akun admin
1. Di Supabase > Authentication > Users, buat user dengan email dan password admin.
2. Salin UUID user.
3. Di SQL Editor jalankan:
```sql
insert into public.admin_users(user_id)
values ('UUID-DARI-AUTH-USERS');
```
4. Login melalui `http://localhost:3000/admin`.
5. Admin dashboard dilindungi Supabase Auth dan RLS; bukan sekadar halaman yang disembunyikan.

## 5. Menyiapkan dashboard admin
Setelah `schema.sql` dan admin user siap, jalankan `supabase/dashboard.sql` di Supabase SQL Editor. Jika schema dasar sudah pernah dijalankan, jalankan file tambahan ini saja. Jalankan ulang file ini untuk menerapkan pembaruan izin dashboard, termasuk izin admin mengubah profil dan pelebaran kapasitas transaksi keuangan hingga sekitar Rp99 triliun.

Dashboard `/admin` menyediakan:
- Ringkasan website dan keuangan bulan terpilih.
- Editor profil, foto, pendidikan, skill, pencapaian, proyek, artikel, dan tautan sosial.
- Pencatatan pemasukan/pengeluaran pribadi dengan grafik saldo bulanan.
- Pengelolaan sertifikat dan backup/restore JSON.

Data transaksi keuangan hanya bisa dibaca/diubah admin melalui Supabase RLS. Grafik mencatat arus kas yang dimasukkan sendiri, bukan harga crypto atau saran investasi.

## 6. Sinkronisasi portfolio
`index.html`, `style.css`, dan `script.js` di root project adalah sumber tampilan portfolio. Perintah `npm run dev` dan `npm run build` menyalin aset ini ke `public/portfolio`; halaman Next.js `/` mengarah ke versi tersebut agar desain dan foto sama. Versi Next.js sebelumnya tetap tersedia di `/modern`.

Pada Next.js, konfigurasi portfolio disediakan dari environment `.env.local`. Untuk membuka `index.html` secara terpisah (bukan melalui Next.js), isi Project URL, **anon/publishable key**, dan `adminUrl` pada `supabase-config.js`, lalu sajikan lewat HTTP/hosting. Jangan membuka file langsung dengan `file:///` untuk sinkronisasi Supabase.

Anon/publishable key memang digunakan di browser dan dibatasi oleh RLS. Jangan pernah menaruh `service_role` key di `supabase-config.js` atau file frontend. Jika HTML statis dipasang di domain berbeda, atur `adminUrl` ke URL dashboard production.

## 7. Sertifikat dan foto
Di `/admin`, unggah foto profil atau gambar sertifikat (JPG, PNG, WebP hingga 10 MB). Sertifikat draft tidak tampil di halaman publik. File disimpan di bucket `portfolio`.

## 8. Backup
Tab **Backup data** mengunduh profil, konten website, sertifikat, transaksi, dan pesan masuk ke JSON. Memulihkan file akan mengganti data saat ini secara atomik; database menolak file yang tidak valid. File JSON dapat berisi pesan pribadi, jadi simpan di lokasi aman.

Backup JSON menyimpan URL foto, bukan file gambarnya. Untuk salinan file foto, unduh juga isi bucket `portfolio` dari Supabase Storage.

## 9. Build dan deployment
```bash
npm run build
```
Push project ke GitHub, import repository ke Vercel, lalu tambahkan environment variables yang sama di Vercel Project Settings > Environment Variables. Deploy.
