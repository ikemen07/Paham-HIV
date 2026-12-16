# Panduan Membuat PAHAM HIV Online

Ada dua bagian: (A) database untuk leaderboard bersama dan data responden, (B) hosting agar website selalu online.

## A. Database (Supabase, gratis)
> Sudah terpasang untuk project "Pencegahan HIV/AIDS": tabel dibuat dan `config.js` sudah terisi. Langkah 1-4 di bawah hanya perlu jika kamu pindah ke project Supabase lain.

1. Daftar di supabase.com, klik **New project** (pilih region terdekat, mis. Singapore), tunggu selesai.
2. Buka **SQL Editor > New query**, tempel seluruh isi `supabase-setup.sql`, klik **Run**.
3. Buka **Project Settings > API**. Salin **Project URL** dan kunci **anon public**.
4. Buka `assets/js/config.js`, isi bagian `CLOUD`:
   ```js
   CLOUD: {
     url: "https://xxxx.supabase.co",
     anonKey: "eyJ...kunci anon public..."
   }
   ```
   Hanya kunci **anon public** yang boleh dipakai di sini. Jangan pernah menaruh kunci **service_role** di website.
5. Data responden dilihat di **Table Editor** (tabel `participants`, `scores`, `posttests`) dan bisa diunduh sebagai CSV.

Kalau `url` dan `anonKey` dikosongkan, website tetap jalan tetapi data hanya tersimpan di browser masing-masing.

## B. Hosting (pilih salah satu)
- **Netlify**: buka app.netlify.com/drop, seret folder `antigravity` ke halaman itu. Link langsung jadi.
- **Cloudflare Pages**: Workers & Pages > Create > Pages > Upload assets.
- **GitHub Pages**: unggah folder ke repository, lalu Settings > Pages.

Pastikan `index.html` berada di folder paling luar bersama folder `assets`.
Domain sendiri (mis. pahamhiv.id) dibeli di registrar, lalu disambungkan lewat menu Custom domain.

## Yang perlu diperhatikan
- Nama di leaderboard terlihat oleh semua pengunjung. Jika perlu, minta peserta memakai nama panggilan.
- Karena website dibuka tanpa login, skor yang dikirim dari browser bisa dipalsukan oleh orang yang paham teknis. Untuk lomba berhadiah atau penelitian yang ketat, validasi skor perlu dilakukan di server.
- Data identitas (nama, umur, domisili) termasuk data pribadi. Untuk penelitian, siapkan lembar persetujuan (informed consent) dan, bila melibatkan peserta di bawah 18 tahun, persetujuan orang tua/wali serta izin etik dari institusimu.
