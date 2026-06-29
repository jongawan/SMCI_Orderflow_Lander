# Orderflow Mastery Secrets — Landing Page (Webinar Edukasi SMCI)

Landing page standalone untuk webinar gratis **"Orderflow Mastery Secrets"** oleh SMCI Community, dibawakan oleh **Oscar, James & Wahyudi**. KPI tunggal: pendaftaran webinar gratis. Project **frontend murni** — satu landing page, tanpa admin, tanpa database. Lead masuk langsung ke Google Sheets via Apps Script Web App.

Ini adalah **repo terpisah** dari landing page SMCI Tips & Trick — dibangun ulang dari design system & komponen yang sama, tetapi dengan konten, copy, tema warna, dan deployment-nya sendiri agar bisa di-host di subdomain sendiri (`orderflow.smci.co.id`) tanpa bercampur dengan campaign lain.

## Stack
- **Vite + React 18 + TypeScript**
- **Tailwind CSS v4** (plugin `@tailwindcss/vite`, theme via CSS variables di `src/index.css`)
- **shadcn/ui** (new-york) — form, input, checkbox, label, toast, tooltip
- **Framer Motion** — animasi reveal & transisi
- **react-hook-form + zod** — validasi form

## Tema warna — Deep Navy / Teal Glow
Mengikuti identitas brand smci.co.id: navy gelap dengan illuminasi teal-green, bukan lagi gold/onyx.
- `G` (#2DD4A7 teal-green), `GB` (#4FE8C2 hover), `MUTE` (#8FA3B8 cool blue-gray), `PAGE_BG` (#0B1E3A deep navy) — konstanta di atas `src/pages/landing.tsx`.
- Token shadcn (`--primary`, `--accent`, `--ring`, dst) di `src/index.css` sudah disesuaikan ke HSL yang sama.
- Logo: `src/assets/logo-smci.png` (sama dengan logo di smci.co.id).

## Pemateri
Foto asli (bukan avatar inisial) untuk ketiga mentor, urutan **Oscar → James → Wahyudi** konsisten di seluruh halaman (hero, section Pemateri, copy materi):
- `src/assets/mentors/oscar.jpg`
- `src/assets/mentors/james.jpg`
- `src/assets/mentors/wahyudi.jpg`

Semua foto sudah dikompres (resize + JPEG) dari upload asli untuk performa loading.

## Status konten — ⚠️ masih ada yang perlu diisi sebelum publish

1. ~~**Tanggal & jam webinar**~~ — ✅ sudah dikunci: **Jumat, 3 Juli 2026 · 19:30 WIB**. Diset di dua tempat di `src/pages/landing.tsx`: `WEBINAR_DATE_LABEL` (label tampilan) dan `WEBINAR_BATCH_DATE` (nilai yang dikirim ke Google Sheets tiap submit). Kalau lander ini dipakai lagi untuk batch berikutnya, update kedua konstanta ini.
2. **Link Google Calendar RSVP** — konstanta `CALENDAR_RSVP_LINK` di `landing.tsx`, masih placeholder. Ini link yang muncul di popup Thank You setelah submit form, supaya peserta bisa langsung add-to-calendar & RSVP (link Google Meet ditaruh di dalam event Calendar-nya, bukan di landing page).
3. **Bonus "One Day Bootcamp"** — partner resmi belum bisa diumumkan, copy section `#bonus` sudah sengaja dibuat general ("partner resmi kami", diumumkan saat webinar). Update kalau sudah siap diumumkan.
4. **Bonus lainnya** — card ke-3 di section bonus sengaja masih "Stay Tuned" / dirahasiakan. Isi detailnya begitu sudah fix.
5. **Meta Pixel ID** — sudah diisi dengan **"SMCI Pixel Feb 2026"** (`930442532667130`), sengaja sama dengan pixel di smci.co.id (lihat catatan di `index.html`). Karena dataset digabung, gunakan kolom `Tanggal Webinar`/`Source`/`Page` di Google Sheets untuk membedakan campaign saat analisis.
6. **og-image.png** — di `public/`, masih perlu gambar share khusus webinar ini (saat ini masih dari project lama).

## Section di halaman
Navbar → Hero (judul + foto 3 mentor + chip tanggal/Zoom-Gmeets) → Materi Webinar → **Bukti Nyata** (3 chart real: order flow S&D, footprint/delta, CVD divergence before/after — tiap satu pasangan masalah → solusi) → Pemateri (Oscar, James, Wahyudi dengan foto asli) → Bonus (PDF cheat sheet, bootcamp via partner, bonus rahasia) → Form Pendaftaran → FAQ → CTA akhir → Footer. Plus sticky CTA mobile + widget WhatsApp + popup Thank You (RSVP Calendar + Telegram) setelah submit.

## Menjalankan
```bash
npm install
npm run dev          # http://localhost:5173 — BUKA URL INI, jangan double-click index.html
npm run build        # output ke dist/
npm run preview      # preview hasil build
npm run typecheck    # opsional, cek TypeScript (tidak memblok build)
```

> **Penting:** project ini pakai Vite + React + TypeScript. `index.html` tidak akan tampil apa-apa kalau dibuka langsung lewat `file://` (double-click) — harus lewat `npm run dev` supaya `/src/main.tsx` di-compile dan disajikan oleh dev server.

## Lead capture — Google Sheets
Setiap submit form dikirim ke Google Sheet via Google Apps Script Web App. Script ada di `google-apps-script.gs`.

**Sheet tujuan untuk campaign ini sudah ditentukan:**
https://docs.google.com/spreadsheets/d/1F5cf1NR7B4xisYvF_7TDvZv_3V2nquu2ZG8TSv_8gcA/edit

Setup:
1. Buka sheet di atas (pastikan kamu punya akses edit).
2. Extensions → Apps Script → hapus isi default, tempel isi `google-apps-script.gs`.
3. Deploy → New deployment → **Web app**, Execute as: **Me**, Who has access: **Anyone**. Authorize saat diminta.
4. Salin URL `/exec`, taruh di `.env` sebagai `VITE_SHEETS_ENDPOINT` (copy dari `.env.example` lalu rename jadi `.env`).

Tiap lead jadi 1 baris di sheet `Leads`: `Timestamp, Nama, WhatsApp, Email, Pengalaman, Tanggal Webinar, Source, Page`.

**Kolom "Tanggal Webinar"** otomatis terisi dari `WEBINAR_BATCH_DATE` yang di-hardcode di `landing.tsx` (lihat bagian "Status konten" di atas) — bukan input dari user. Tujuannya supaya kalau lander ini dipakai lagi untuk batch/gelombang webinar berikutnya, leads dari tiap batch tetap bisa dibedakan di sheet yang sama tanpa harus bikin sheet baru tiap kali.

Catatan: request dikirim `mode: "no-cors"` (Apps Script tidak mengirim header CORS) — baris tetap masuk tapi front-end tidak membaca response. Sukses diasumsikan selama tidak ada error jaringan.

## Alur setelah submit form
1. Lead masuk ke Google Sheets (lihat di atas).
2. Meta Pixel `Lead` event langsung terkirim (pakai Pixel "SMCI Pixel Feb 2026").
3. Popup Thank You muncul dengan 2 CTA:
   - **RSVP & Tambah ke Calendar** (utama) — mengarah ke `CALENDAR_RSVP_LINK`. Isi link Google Calendar event yang sudah berisi link Google Meet di dalamnya, supaya peserta bisa RSVP & auto-tersimpan di kalender mereka.
   - **Gabung Telegram SMCI** (sekunder) — mengarah ke `TELEGRAM_LINK`, juga mengirim event custom `JoinTelegram` ke Pixel saat diklik.

## Struktur
```
src/
  main.tsx              # entry
  App.tsx               # TooltipProvider + Landing + Toaster
  index.css             # Tailwind v4 + token tema navy/teal + class kustom (glass, glow, dll)
  lib/
    sheets.ts           # kirim lead ke Google Sheets (termasuk field webinarDate)
    utils.ts            # cn()
  hooks/use-toast.ts
  components/ui/         # shadcn: form, input, checkbox, label, toast, toaster, tooltip
  pages/landing.tsx      # seluruh isi landing page
  assets/
    logo-smci.png        # logo SMCI
    mentors/              # foto Oscar, James, Wahyudi (sudah dikompres)
    proof/                 # 4 screenshot chart untuk section "Bukti Nyata" (sudah dikompres)
public/                  # favicon.svg, og-image.png (perlu diganti)
google-apps-script.gs    # endpoint Google Sheets (deploy di sheet yang sudah ditentukan)
```

## Deploy — Vercel + subdomain terpisah
Static SPA, deploy independen dari project SMCI yang sudah ada:

1. Push repo ini ke GitHub/GitLab sendiri (terpisah dari repo SMCI Tips & Trick).
2. Di Vercel: **New Project** → import repo ini → preset **Vite** terdeteksi otomatis, tidak perlu rewrite config (single page).
3. Set environment variable `VITE_SHEETS_ENDPOINT` di Vercel dashboard (Settings → Environment Variables) — isi dengan URL `/exec` dari Apps Script di atas.
4. Deploy. Vercel akan kasih URL sementara (mis. `orderflow-masterclass.vercel.app`) untuk verifikasi dulu sebelum domain custom dipasang.
5. Setelah siap, di Vercel **Settings → Domains**, tambahkan `orderflow.smci.co.id`. Vercel akan memberi target DNS (biasanya CNAME ke `cname.vercel-dns.com`, atau A record kalau itu domain apex).
6. Minta tim yang pegang DNS `smci.co.id` menambahkan CNAME record sesuai instruksi Vercel untuk subdomain `orderflow`. Setelah propagasi DNS, domain custom aktif otomatis dengan SSL dari Vercel.
