# EKY BAROON — Personal Branding Platform

Platform personal branding Rezky Aditya (Eky Baroon): portfolio publik, dashboard admin, dan dashboard keuangan pribadi.

> Status: **Fase 1 (fondasi) selesai.** Aplikasi belum memiliki konten, database, atau autentikasi. Halaman saat ini hanya placeholder.

## Stack

- Next.js 16.4.6 (App Router) + React 19.3 + TypeScript (strict)
- Tailwind CSS 4.3.3
- Framer Motion, Lucide React
- Supabase (`@supabase/ssr`) — belum dikonfigurasi
- Zod (validasi), Lenis (smooth scroll) — terpasang, belum dipakai

### Catatan Tailwind

Tailwind v4 dikompilasi lewat loader Turbopack resmi (`@tailwindcss/turbopack`), bukan PostCSS. Konfigurasinya ada di `next.config.ts`:

```ts
turbopack: {
  rules: {
    "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
  },
}
```

Jangan hapus aturan itu. Tanpa aturan tersebut `@import "tailwindcss"` tidak diproses dan seluruh styling hilang.

## Requirements

- Node.js 22 LTS (lihat `.nvmrc`; environment saat ini memakai v26.14.0)
- npm 10+

## Setup

```bash
npm install
cp .env.example .env.local   # isi saat kredensial tersedia
npm run dev
```

Buka http://localhost:3000.

## Environment variables

Lihat `.env.example`. Jangan pernah commit nilai asli.

| Variabel | Cakupan |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | publik (browser) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | publik (browser) |
| `SUPABASE_SERVICE_ROLE_KEY` | **server-only**, jangan pernah diekspos ke client |
| `NEXT_PUBLIC_SITE_URL` | publik |

Supabase belum dikonfigurasi. Fitur Fase 4+ tidak dapat diverifikasi sebelum kredensial asli tersedia.

## Struktur

```
src/
  app/            # App Router: layout, page, globals.css
  components/     # ui, layout, portfolio, admin, finance
  fixtures/       # data contoh khusus development (belum dipakai)
  hooks/
  lib/            # auth, supabase, validations, utils
  types/
supabase/         # migrations + seed (placeholder, diisi di Fase 4)
tests/            # diisi di Fase 7
```

## Scripts

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | dev server |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run build` | production build |
| `npm run start` | jalankan hasil build |

Hentikan dev server sebelum `npm run build`: keduanya memakai folder `.next` yang sama.

## Roadmap

| Fase | Isi | Status |
| --- | --- | --- |
| 1 | Fondasi & audit | selesai |
| 2 | Design system (token, tipografi, motion, UI kit) | berikutnya |
| 3 | Website publik multi-route | belum |
| 4 | Supabase: schema, RLS, auth, storage | butuh kredensial |
| 5 | Dashboard admin (CRUD) | belum |
| 6 | Dashboard keuangan | belum |
| 7 | Testing & QA | belum |
| 8 | Deployment (Debian + Apache2) | belum |
| 9 | Dokumentasi lengkap | belum |

## Aturan data

- Tidak ada data pribadi, sertifikat, pencapaian, atau angka keuangan yang dikarang.
- Konten yang belum terverifikasi disimpan sebagai draft (`published = false`) dan tidak tampil publik.
- Informasi sensitif (alamat, nomor identitas, kredensial) tidak pernah dipublikasikan.
- Nilai uang disimpan sebagai integer rupiah, bukan floating point.

## Keamanan

- Tidak ada autentikasi frontend-only; semua operasi sensitif diverifikasi di server.
- RLS wajib aktif pada seluruh tabel yang relevan (Fase 4).
- `SUPABASE_SERVICE_ROLE_KEY` hanya boleh dipakai di server.
