# Website Padepokan Putra Tunggal

Website katalog hibrida (*paket kategori + ready stock per ekor*) dengan konversi utama ke **WhatsApp**, **Dark Mode tersinkronisasi**, **Chatbot Asisten Publik**, serta **Panel Admin terpisah** untuk pengelolaan stok dan **Dashboard KPI** (`cta_logs`).

**Stack:** Next.js 15 (App Router) &bull; TypeScript &bull; Tailwind CSS &bull; GSAP &bull; Drizzle ORM &bull; Neon PostgreSQL &bull; Zod &bull; `lucide-react` &bull; Cloudinary (opsional upload foto).

---

## 1. Persiapan Lokal

1. Salin `.env.example` menjadi `.env.local`:
   ```powershell
   Copy-Item .env.example .env.local
   ```
2. Isi variabel wajib di `.env.local`:
   - `DATABASE_URL` — connection string dari **Neon PostgreSQL**.
   - `AUTH_SECRET` — string acak minimal 32 karakter (contoh: `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`).
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` — dipakai sekali saat menjalankan seed akun admin.
   - *(Opsional untuk upload foto langsung dari panel admin)*: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
3. Install & inisialisasi database:
   ```powershell
   npm install
   npm run db:push
   npm run db:seed
   ```
4. Jalankan server pengembangan:
   ```powershell
   npm run dev
   ```

> **Catatan:** Selama `DATABASE_URL` belum diisi, halaman publik otomatis menampilkan **data preview contoh** (`is_sample_data = true`) agar tampilan katalog, filter, detail, keranjang minat, dan dark mode tetap dapat diuji.

---

## 2. Script Utama

| Perintah | Fungsi |
| :--- | :--- |
| `npm run dev` | Menjalankan server pengembangan lokal (`http://localhost:3000`) |
| `npm run lint` | Pemeriksaan ESLint Next.js |
| `npm run build` | Build produksi Next.js + validasi TypeScript |
| `npm run db:generate` | Menghasilkan migrasi Drizzle |
| `npm run db:push` | Mendorong skema ke Neon PostgreSQL |
| `npm run db:seed` | Mengisi akun admin, 3 kategori, dan 4 contoh domba |
| `npm run db:studio` | Membuka Drizzle Studio untuk inspeksi tabel |

---

## 3. Struktur Zona

- **Zona Publik:** `/`, `/katalog`, `/katalog/[slug]`, `/tentang`, `/kontak` (tanpa tautan login admin di navbar).
- **Zona Admin (`noindex, nofollow` & diblokir di `robots.txt`):** `/admin/login`, `/admin` (Dashboard KPI + Top 5 Domba + 10 Aktivitas CTA Terbaru), `/admin/domba` (Tambah/Edit domba, upload foto, ubah status cepat tanpa hard delete).
- **SEO Otomatis:** `/robots.txt` dan `/sitemap.xml` (menyertakan URL domba aktif & berstatus `sold` agar tidak menjadi 404).

---

## 4. Checklist Pengujian QA (`AGENTS.md`)

- **TC-01 (Preloader & GSAP):** Preloader tampil ≤ `1.0s`, hanya 1× per sesi (`sessionStorage`), cleanup `gsap.context()`.
- **TC-02 (Responsivitas Mobile):** Rapi di `360px`–`1440px` tanpa *horizontal scroll*.
- **TC-03 (Keranjang Minat → WA):** Tambah ≥ 2 item, isi kota tujuan, kirim WA → tercatat di `cta_logs` (`wa_cart`).
- **TC-04 (Chatbot Publik):** Quick reply lokasi, kirim luar kota (Banten), pembayaran COD/DANA, serta eskalasi WA (`wa_chatbot`).
- **TC-05 (Keamanan Rute Admin):** Akses `/admin` atau `/api/admin/*` tanpa login dialihkan ke `/admin/login` / `401`.
- **TC-06 (Status Terjual & Anti-404):** Status `sold` tetap bisa dibuka dengan badge `Terjual` dan tombol keranjang nonaktif.
- **TC-07 (SEO On-Page):** Metadata dinamis unik, `sitemap.xml` aktif, `/admin` terblokir di `robots.txt`.
- **TC-08 (Build & Static Check):** `npm run lint` dan `npm run build` lulus tanpa error.
