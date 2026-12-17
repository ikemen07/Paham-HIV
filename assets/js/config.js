/**
 * Konfigurasi Utama PAHAM HIV
 * File ini sengaja dipisahkan agar peneliti/pengembang dapat mengubah pengaturan
 * tanpa menyentuh logika aplikasi.
 */
window.PAHAM_CONFIG = {
  /**
   * MODE PENELITIAN:
   * - true  : Responden hanya boleh memilih dan menyelesaikan 1 dari 3 game
   *           (SHINFACT, REQUIZ, atau MINDRUSH). Game lain terkunci dan tidak bisa diulang.
   * - false : Mode penggunaan umum. Pengguna bebas mencoba semua game.
   */
  RESEARCH_MODE: true,

  /**
   * KONFIGURASI VIDEO EDUKASI STIGMA (Halaman 6)
   * Ganti nilai `src` dengan path file video animasi Anda setelah selesai dibuat,
   * misalnya: "assets/media/video-animasi-odhiv.mp4"
   */
  VIDEO: {
    src: "assets/media/video-animasi-odhiv.mp4?v=2",
    poster: "assets/media/video-poster.jpg?v=2",
    // Jika file video lokal belum tersedia atau gagal dimuat,
    // tampilkan pemutar storyboard interaktif agar alur tetap bisa diuji.
    useStoryboardFallback: true,
    // Durasi simulasi per adegan pada storyboard fallback (milidetik)
    fallbackSceneDurationMs: 1400
  },

  /**
   * KONFIGURASI POST-TEST (Halaman 8)
   * 1. Jika menggunakan Google Form, masukkan URL lengkap ke `gformUrl`.
   * 2. Jika menggunakan kuis langsung di website, isi array `questions`.
   */
  POSTTEST: {
    gformUrl: "",
    gformButtonLabel: "Buka Kuesioner Post-Test (Google Form)",
    // Contoh format jika nanti ingin mengisi soal langsung di website:
    // {
    //   id: "pt-1",
    //   question: "Teks pertanyaan penelitian...",
    //   options: [
    //     { key: "A", text: "Pilihan A" },
    //     { key: "B", text: "Pilihan B" },
    //     { key: "C", text: "Pilihan C" }
    //   ],
    //   answer: "B" // Opsional: isi kunci jawaban untuk hitung skor otomatis
    // }
    questions: []
  },

  /**
   * TIMER GAME TEBAK-TEBAKAN (Halaman 4) dalam detik
   */
  GUESS_TIMER_SECONDS: 15,

  /**
   * PENYIMPANAN ONLINE (Supabase). Lihat PANDUAN-ONLINE.md.
   * Isi `url` dan `anonKey` agar leaderboard dipakai bersama semua pengguna dan
   * data responden (identitas, skor game, Post-Test) terkumpul untuk peneliti.
   * Dikosongkan = website tetap jalan, data hanya tersimpan di browser masing-masing.
   */
  CLOUD: {
    url: "https://ffkjimccxnwzhdyxxbzm.supabase.co",
    anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZma2ppbWNjeG53emhkeXh4YnptIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczNDIzODMsImV4cCI6MjExMjkxODM4M30.MCXWFWHixqvyRJpsysvySug4ta8826mJ2LRTUIOkvfA"
  },

  /**
   * KODE AKSES ADMIN LOKAL (mode offline / cadangan).
   * Untuk mode online Supabase, kode akses diverifikasi langsung di tabel `admin_config`
   * melalui fungsi SQL pada `supabase-setup.sql` (default: PAHAMHIV2026).
   */
  ADMIN: {
    localPasscode: "PAHAMHIV2026"
  }
};
