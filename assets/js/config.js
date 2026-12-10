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
    src: "assets/media/video-animasi-odhiv.mp4",
    poster: "",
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
  GUESS_TIMER_SECONDS: 15
};
