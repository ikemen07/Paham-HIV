/**
 * Data Materi Edukasi & Bank Soal Game PAHAM HIV
 * Mengacu pada dokumen:
 * - website PAHAMHIV fix.pdf
 * - web.docx
 */
window.PAHAM_DATA = {
  PAGES: [
    { id: 1, short: "Identitas", title: "Identitas Pengguna" },
    { id: 2, short: "Jelajah", title: "Perjalanan Pengetahuan" },
    { id: 3, short: "Games", title: "Game Edukatif" },
    { id: 4, short: "Post-Test", title: "Post-Test" },
    { id: 5, short: "Penutup", title: "Kalimat Penutup" }
  ],

  FUN_FACTS: {
    timeline: [
      {
        year: "1920",
        label: "Kemunculan Awal HIV",
        desc: "HIV diperkirakan mulai terjadi dan menyebar sejak tahun 1920."
      },
      {
        year: "1981",
        label: "Penemuan AIDS",
        desc: "Pada tahun 1981, kondisi AIDS pertama kali ditemukan dan didokumentasikan secara medis."
      }
    ],
    sourceLabel: "Joint United Nations Programme on HIV and AIDS (UNAIDS, 2026), data tahun 2025",
    stats: [
      {
        id: "total",
        value: "35,3 - 47,5",
        unit: "juta orang",
        label: "Hidup dengan HIV secara keseluruhan",
        highlight: true
      },
      {
        id: "adult",
        value: "34,1 - 46,0",
        unit: "juta orang",
        label: "Hidup dengan HIV pada usia di atas 15 tahun",
        highlight: false
      },
      {
        id: "child",
        value: "1,0 - 1,7",
        unit: "juta anak",
        label: "Hidup dengan HIV pada usia 0 hingga 14 tahun",
        highlight: false
      },
      {
        id: "deaths",
        value: "430.000 - 780.000",
        unit: "jiwa",
        label: "Meninggal akibat penyakit terkait AIDS",
        highlight: true
      }
    ]
  },

  HIV_VS_AIDS: {
    hiv: {
      code: "HIV",
      expansion: "Human Immunodeficiency Virus",
      personTerm: "ODHIV (Orang dengan HIV)",
      summary:
        "Virus yang menyerang sistem kekebalan tubuh manusia, terutama sel darah putih jenis CD4.",
      impact:
        "Ketika kekebalan tubuh melemah, tubuh menjadi lebih mudah terserang berbagai infeksi dan penyakit."
    },
    aids: {
      code: "AIDS",
      expansion: "Acquired Immunodeficiency Syndrome",
      personTerm: "ODHA (istilah lama: Orang dengan HIV-AIDS; kini dianjurkan menggunakan ODHIV)",
      summary:
        "Tahap lanjut dari infeksi HIV yang tidak tertangani ketika sistem imun tubuh sudah mengalami kerusakan berat.",
      impact:
        "Pada tahap ini tubuh kehilangan daya tahan untuk melawan infeksi oportunistik yang seharusnya mudah diatasi."
    },
    arv: {
      question: "Jika seseorang sudah terkena HIV atau ODHIV, apakah ada obatnya?",
      answerHeadline: "Ya, ada. Pengobatannya disebut terapi Antiretroviral (ARV).",
      points: [
        "ARV bukan obat untuk menyembuhkan atau menghilangkan HIV secara total, melainkan dikonsumsi rutin (umumnya sehari sekali 1x1) seumur hidup sesuai petunjuk tenaga medis.",
        "Fungsi utama ARV adalah menekan jumlah virus (viral load) di dalam darah hingga sangat rendah dan tidak terdeteksi.",
        "Kepatuhan minum obat secara teratur sesuai ketentuan medis menjaga daya tahan tubuh ODHIV tetap kuat sehingga dapat hidup sehat dan produktif.",
        "Prinsip U=U (Undetectable = Untransmittable): ketika viral load tidak terdeteksi berkat pengobatan ARV rutin, ODHIV tidak menularkan HIV melalui hubungan seksual."
      ]
    }
  },

  GUESS_STAGES: [
    {
      id: 1,
      type: "letters",
      title: "Tahap 1: Menebak Huruf",
      question: "HIV menular melalui apa?",
      answer: "DARAH",
      answerDisplay: "DARAH",
      tiles: ["B", "D", "S", "R", "H", "A", "I", "M", "A"],
      explanation:
        "DARAH. Pada ODHIV yang belum menjalani terapi ARV, kadar virus dalam darah tergolong tinggi sehingga darah menjadi salah satu media penularan utama."
    },
    {
      id: 2,
      type: "words",
      title: "Tahap 2: Menyusun Kata",
      question: "HIV menular melalui apa?",
      answer: "HUBUNGAN SEKSUAL TANPA PENGAMAN",
      answerDisplay: "HUBUNGAN SEKSUAL TANPA PENGAMAN",
      tiles: [
        "konsentrasi",
        "setia",
        "hubungan",
        "seksual",
        "sayang",
        "tanpa",
        "pengaman"
      ],
      explanation:
        "Hubungan seksual tanpa pengaman memungkinkan pertukaran cairan sperma dan cairan vagina, termasuk melalui hubungan vaginal maupun anal."
    },
    {
      id: 3,
      type: "words",
      title: "Tahap 3: Menyusun Kata",
      question: "HIV dapat menular dari ibu kepada bayi melalui apa?",
      answer: "AIR SUSU IBU",
      answerDisplay: "AIR SUSU IBU (ASI)",
      tiles: ["susu", "keringat", "ibu", "air", "pelukan"],
      explanation:
        "Air Susu Ibu (ASI) dari ibu ke bayi. Secara medis, virus HIV memang dapat ditemukan dalam cairan ASI (baik kolostrum maupun ASI matur) apabila ibu belum mendapatkan terapi ARV yang menekan viral load. Selain itu, adanya luka atau darah pada puting payudara ibu juga semakin meningkatkan risiko penularan ke bayi."
    }
  ],

  ABCDE: [
    {
      letter: "A",
      title: "ABSTINENCE",
      subtitle: "Puasa seks berisiko",
      desc: "Tidak melakukan hubungan seksual sebelum menikah atau sebelum sah.",
      icon: "shield"
    },
    {
      letter: "B",
      title: "BE FAITHFUL",
      subtitle: "Setia pada pasangan",
      desc: "Setialah pada satu pasangan yang saling setia dan mengetahui status kesehatannya.",
      icon: "heart"
    },
    {
      letter: "C",
      title: "CONDOM",
      subtitle: "Gunakan kondom",
      desc: "Menggunakan kondom secara konsisten dan benar saat melakukan hubungan seksual yang berisiko.",
      icon: "barrier"
    },
    {
      letter: "D",
      title: "DON'T USE DRUGS",
      subtitle: "Jauhi narkoba",
      desc: "Tidak menyalahgunakan NAPZA atau narkoba, khususnya penggunaan jarum suntik secara bergantian atau tidak steril.",
      icon: "needle"
    },
    {
      letter: "E",
      title: "EDUCATION",
      subtitle: "Edukasi yang akurat",
      desc: "Mempelajari informasi yang akurat terkait HIV/AIDS dan membagikannya secara bijak.",
      icon: "book"
    }
  ],

  VIDEO_STORYBOARD: [
    {
      step: 1,
      title: "Masuk Ruang Kelas",
      text: "Seorang anak masuk ke ruang kelas seperti biasa untuk mengikuti pelajaran."
    },
    {
      step: 2,
      title: "Bisik-Bisik & Menjauh",
      text: "Sebagian teman yang melihat mulai menjauh dan membicarakannya karena mengetahui ia hidup dengan HIV."
    },
    {
      step: 3,
      title: "Terjatuh & Terluka",
      text: "Saat ia melangkah maju, seorang teman yang merasa jijik mendorongnya hingga terjatuh dan lututnya berdarah."
    },
    {
      step: 4,
      title: "Rasa Tersisih",
      text: "Teman-teman lainnya semakin menjauh dan anak tersebut merasa tersisih sendirian."
    },
    {
      step: 5,
      title: "Pertolongan Pertama",
      text: "Satu orang teman berinisiatif mengambil kotak P3K, memakai sarung tangan (handscoon), lalu membersihkan lukanya dengan tenang."
    },
    {
      step: 6,
      title: "Larangan Karena Takut",
      text: "Ada teman lain yang melarangnya mendekat karena takut tertular HIV."
    },
    {
      step: 7,
      title: "Tetap Peduli & Mengobati",
      text: "Teman yang menolong tidak terpengaruh stigma dan tetap mengobati luka hingga selesai."
    },
    {
      step: 8,
      title: "Pembuangan Limbah Medis Aman",
      text: "Setelah selesai, sarung tangan, kain kasa, dan kapas dimasukkan ke plastik tebal, diikat rapat, lalu dibuang di tempat sampah."
    },
    {
      step: 9,
      title: "Berbagi Bekal Kue",
      text: "Saat kembali duduk, anak dengan HIV menawarkan kue dari tempat bekalnya sebagai tanda terima kasih."
    },
    {
      step: 10,
      title: "Menerima dengan Senyuman",
      text: "Teman yang menolong menerima kue itu, memakannya sambil tersenyum, dan merangkul temannya."
    },
    {
      step: 11,
      title: "Teman-Teman Mulai Menerima",
      text: "Anak tersebut menawarkan kue kepada teman lainnya. Awalnya ragu, namun satu per satu mengambil, makan, dan tertawa bersama lagi."
    },
    {
      step: 12,
      title: "Pesan Utama",
      text: "Bersalaman, berpelukan, batuk, bersin, atau berbagi alat makan dengan ODHIV tidak akan menularkan HIV. Bukan menular, tapi peduli."
    }
  ],

  /**
   * Koordinat 11 pita merah pada gambar assets/media/shinfact-clinic.jpg (1024x576)
   * Pemain cukup menemukan 10 pita untuk menyelesaikan 10 soal SHINFACT.
   */
  SHINFACT_HOTSPOTS: [
    { id: 1, x: 4.9, y: 46.0, label: "Pita di kerangka anatomi" },
    { id: 2, x: 10.8, y: 86.7, label: "Pita di tiang timbangan" },
    { id: 3, x: 31.4, y: 30.7, label: "Pita di tirai jendela" },
    { id: 4, x: 46.7, y: 36.3, label: "Pita di pot tanaman gantung" },
    { id: 5, x: 51.7, y: 92.3, label: "Pita di meja resepsionis" },
    { id: 6, x: 55.5, y: 70.0, label: "Pita di keranjang mainan" },
    { id: 7, x: 66.9, y: 55.5, label: "Pita di meja konsultasi dokter" },
    { id: 8, x: 69.9, y: 31.4, label: "Pita di bawah jam dinding" },
    { id: 9, x: 78.2, y: 78.0, label: "Pita di kaki meja anak" },
    { id: 10, x: 85.7, y: 90.8, label: "Pita di meja depan kanan" },
    { id: 11, x: 98.6, y: 61.1, label: "Pita di lemari wastafel kanan" }
  ],

  SHINFACT_QUESTIONS: [
    {
      id: 1,
      statement: "Nyamuk dapat menularkan HIV melalui gigitannya.",
      answer: "Mitos",
      explanation:
        "Mitos. Nyamuk tidak menularkan HIV karena virus tidak bereplikasi di dalam tubuh nyamuk dan tidak terbawa dalam jumlah cukup saat menggigit."
    },
    {
      id: 2,
      statement: "HIV dan AIDS adalah dua hal yang berbeda.",
      answer: "Fakta",
      explanation:
        "Fakta. HIV adalah virusnya, sedangkan AIDS adalah kondisi tahap lanjut akibat kerusakan sistem kekebalan tubuh yang tidak ditangani."
    },
    {
      id: 3,
      statement: "Berbagi alat makan atau berpelukan dapat menularkan HIV.",
      answer: "Mitos",
      explanation:
        "Mitos. HIV tidak menular lewat kontak sosial sehari-hari, keringat, air liur (tanpa luka atau darah), pelukan, atau berbagi piring dan gelas."
    },
    {
      id: 4,
      statement: "Seseorang yang terlihat sehat dan bugar tetap bisa mengidap HIV dan menularkannya.",
      answer: "Fakta",
      explanation:
        "Fakta. Infeksi HIV sering kali tidak menimbulkan gejala selama bertahun-tahun (fase laten), sehingga status HIV hanya bisa diketahui lewat tes darah."
    },
    {
      id: 5,
      statement: "Seseorang pasti terlihat sakit atau kurus jika terinfeksi HIV.",
      answer: "Mitos",
      explanation:
        "Mitos. Pada tahap awal, ODHIV sering tampak sehat tanpa gejala fisik yang khas; satu-satunya cara pasti mengetahui status adalah melalui tes HIV."
    },
    {
      id: 6,
      statement: "HIV dapat menular melalui penggunaan jarum suntik yang dipakai bergantian.",
      answer: "Fakta",
      explanation:
        "Fakta. Berbagi jarum suntik atau alat tajam yang terkontaminasi darah penderita HIV merupakan jalur penularan yang berisiko tinggi."
    },
    {
      id: 7,
      statement: "Ibu hamil dengan HIV pasti menularkan virusnya kepada bayi.",
      answer: "Mitos",
      explanation:
        "Mitos. Dengan pemeriksaan antenatal, terapi ARV tepat waktu, persalinan sesuai indikasi medis, dan tata laksana nutrisi bayi yang sesuai, risiko penularan dapat ditekan sangat rendah."
    },
    {
      id: 8,
      statement: "HIV tidak dapat disembuhkan total secara medis hingga saat ini, tetapi bisa dikendalikan.",
      answer: "Fakta",
      explanation:
        "Fakta. Belum ada obat kuratif massal untuk mengeliminasi HIV sepenuhnya, namun terapi antiretroviral (ARV) memungkinkan ODHIV hidup sehat dan produktif."
    },
    {
      id: 9,
      statement: "Menggunakan kondom secara konsisten dan benar membantu menurunkan risiko penularan HIV.",
      answer: "Fakta",
      explanation:
        "Fakta. Kondom bertindak sebagai penghalang fisik yang efektif mencegah pertukaran cairan tubuh berisiko saat hubungan seksual."
    },
    {
      id: 10,
      statement: "Tes HIV hanya perlu dilakukan jika seseorang sudah mengalami gejala berat.",
      answer: "Mitos",
      explanation:
        "Mitos. Tes HIV dianjurkan segera setelah ada perilaku atau paparan berisiko agar diagnosis dan pengobatan bisa dimulai lebih dini."
    }
  ],

  /**
   * 10 Soal REQUIZ (Quizilla): disajikan menggunakan mekanik Carousel Kartu 3D dari proyek asli
   */
  REQUIZ_QUESTIONS: [
    {
      id: 1,
      short: "HIV vs AIDS",
      color: "bg-q1",
      question: "Apa perbedaan utama antara HIV dan AIDS?",
      options: {
        A: "HIV adalah stadium akhir dari penyakit AIDS",
        B: "HIV adalah virus penyebab infeksi, sedangkan AIDS adalah kondisi tahap lanjut saat sistem imun sangat melemah",
        C: "HIV hanya menyerang lansia, sedangkan AIDS menyerang semua usia"
      },
      answer: "B",
      explanation:
        "HIV adalah Human Immunodeficiency Virus (virusnya), sedangkan AIDS adalah tahap lanjut infeksi HIV ketika sistem kekebalan tubuh mengalami kerusakan berat."
    },
    {
      id: 2,
      short: "Cairan Berisiko",
      color: "bg-q2",
      question: "Cairan tubuh berikut yang berisiko menularkan HIV adalah...",
      options: {
        A: "Keringat, air mata, dan air liur",
        B: "Darah, cairan sperma, cairan vagina, dan ASI",
        C: "Air bekas mandi bersama atau air kolam renang"
      },
      answer: "B",
      explanation:
        "HIV hanya menular melalui cairan tubuh tertentu yang memiliki konsentrasi virus cukup tinggi, yaitu darah, cairan sperma, cairan vagina, dan ASI."
    },
    {
      id: 3,
      short: "Pencegahan Seksual",
      color: "bg-q3",
      question: "Cara pencegahan penularan HIV melalui hubungan seksual yang paling efektif selain pantang berhubungan seksual adalah...",
      options: {
        A: "Menggunakan kondom secara konsisten dan benar",
        B: "Buang air kecil segera setelah berhubungan seksual",
        C: "Minum antibiotik sebelum berhubungan seksual"
      },
      answer: "A",
      explanation:
        "Selain abstinence dan setia pada satu pasangan, penggunaan kondom secara konsisten dan benar merupakan penghalang fisik yang efektif mencegah penularan HIV."
    },
    {
      id: 4,
      short: "Prinsip U=U",
      color: "bg-q4",
      question: "Apa makna dari prinsip U=U (Undetectable = Untransmittable) dalam penanganan HIV?",
      options: {
        A: "Seseorang dengan HIV tidak perlu tes darah karena virus tidak bisa dideteksi",
        B: "Pengobatan ARV rutin menekan jumlah virus hingga tidak terdeteksi sehingga tidak menularkan HIV secara seksual",
        C: "HIV dapat sembuh total dalam satu minggu tanpa obat"
      },
      answer: "B",
      explanation:
        "Jika ODHIV rutin minum ARV sesuai ketentuan hingga viral load tidak terdeteksi (undetectable), maka virus tidak dapat ditularkan melalui hubungan seksual (untransmittable)."
    },
    {
      id: 5,
      short: "Jarum Suntik",
      color: "bg-q5",
      question: "Langkah yang tepat untuk mencegah penularan HIV akibat penggunaan jarum suntik adalah...",
      options: {
        A: "Membilas jarum suntik dengan air hangat sebelum dipakai bergantian",
        B: "Tidak berbagi jarum suntik, alat tindik, atau alat tato yang tidak steril",
        C: "Menggunakan jarum suntik yang sama maksimal dua kali"
      },
      answer: "B",
      explanation:
        "Jarum suntik maupun alat tajam (tindik/tato) harus steril dan sekali pakai atau tidak dipakai bergantian agar darah tidak berpindah."
    },
    {
      id: 6,
      short: "Bahaya Stigma",
      color: "bg-q6",
      question: "Mengapa stigma terhadap Orang dengan HIV (ODHIV) berbahaya bagi kesehatan masyarakat?",
      options: {
        A: "Karena stigma membuat virus HIV bermutasi lebih cepat di udara",
        B: "Karena rasa takut dihakimi atau dikucilkan membuat orang enggan tes HIV dan rutin berobat",
        C: "Karena stigma menyebabkan obat ARV menjadi tidak efektif"
      },
      answer: "B",
      explanation:
        "Stigma menghambat orang memeriksakan diri dan mengakses terapi ARV secara rutin, padahal deteksi dan pengobatan dini memutus rantai penularan."
    },
    {
      id: 7,
      short: "Bebas Stigma",
      color: "bg-q7",
      question: "Pernyataan berikut yang mencerminkan sikap bebas stigma terhadap ODHIV di tempat kerja adalah...",
      options: {
        A: "Meminta ODHIV mengundurkan diri dari bagian pelayanan publik",
        B: "Memisahkan peralatan makan khusus untuk ODHIV secara terbuka",
        C: "Menjaga kerahasiaan status kesehatan dan memperlakukan ODHIV secara adil serta setara"
      },
      answer: "C",
      explanation:
        "HIV tidak menular melalui interaksi kerja sehari-hari atau berbagi alat makan. Menjaga privasi serta memperlakukan ODHIV secara adil dan setara adalah sikap yang tepat."
    },
    {
      id: 8,
      short: "Kontak Sehari-Hari",
      color: "bg-q8",
      question: "Apakah HIV dapat menular melalui gigitan nyamuk atau berpelukan sehari-hari?",
      options: {
        A: "Ya, melalui gigitan nyamuk yang baru menggigit ODHIV",
        B: "Ya, jika berpelukan lebih dari lima menit",
        C: "Tidak, karena HIV tidak hidup atau berkembang biak di nyamuk dan tidak menular lewat kontak sosial biasa"
      },
      answer: "C",
      explanation:
        "Nyamuk tidak menularkan HIV, dan kontak sosial sehari-hari seperti berpelukan atau bersalaman sama sekali tidak menularkan HIV."
    },
    {
      id: 9,
      short: "Ibu & Bayi",
      color: "bg-q1",
      question: "Bagaimana upaya menekan risiko penularan HIV dari ibu hamil kepada bayinya?",
      options: {
        A: "Menunda pemeriksaan kehamilan hingga trimester ketiga",
        B: "Menjalani terapi ARV secara teratur selama kehamilan serta mengikuti panduan persalinan dan pemberian nutrisi bayi dari tenaga medis",
        C: "Menghindari seluruh kunjungan ke fasilitas kesehatan agar tidak diketahui orang lain"
      },
      answer: "B",
      explanation:
        "Pemeriksaan dini, terapi ARV teratur, persalinan sesuai indikasi medis, serta tata laksana nutrisi bayi mampu menekan risiko penularan ibu ke bayi secara signifikan."
    },
    {
      id: 10,
      short: "Sikap Empati",
      color: "bg-q3",
      question: "Sikap manakah yang paling tepat ketika seorang teman bercerita bahwa dirinya positif HIV?",
      options: {
        A: "Mendengarkan tanpa menghakimi, menjaga rahasianya, dan mendukungnya mengakses layanan kesehatan",
        B: "Menjauhinya dan menyebarkan ceritanya agar teman lain berhati-hati",
        C: "Memaksanya berhenti dari semua aktivitas sosial"
      },
      answer: "A",
      explanation:
        "Dukungan sosial tanpa menghakimi serta menjaga kerahasiaan status sangat membantu ODHIV berani menjalani pengobatan dan hidup sehat."
    }
  ],

  /**
   * 10 Soal MINDRUSH dari web.docx (susun huruf, susun kata, dan teka-teki kata)
   */
  MINDRUSH_QUESTIONS: [
    {
      id: 1,
      mode: "letters",
      badge: "Susun Huruf",
      prompt:
        "Aku adalah singkatan dari Acquired Immunodeficiency Syndrome, yaitu kondisi tahap lanjut ketika sistem imun tubuh melemah. Susun 4 huruf yang tepat dari huruf acak berikut (buang huruf jebakan).",
      tiles: ["S", "A", "D", "I", "A", "K", "L"],
      answer: "AIDS",
      acceptedAnswers: ["AIDS"],
      explanation:
        "AIDS (Acquired Immunodeficiency Syndrome) adalah tahap lanjut infeksi HIV ketika sistem kekebalan tubuh melemah berat."
    },
    {
      id: 2,
      mode: "text",
      badge: "Teka-Teki Kata",
      prompt:
        "Aku adalah obat yang dikonsumsi secara rutin oleh Orang dengan HIV (ODHIV) untuk menekan jumlah virus agar tetap rendah dan menjaga daya tahan tubuh. Huruf depanku A, tengahku R, dan huruf ketigaku V. Siapakah aku?",
      hint: "3 huruf (A _ V)",
      placeholder: "Ketik jawabanmu (contoh: ARV)",
      answer: "ARV",
      acceptedAnswers: ["ARV", "ANTIRETROVIRAL"],
      explanation:
        "ARV (Antiretroviral) berfungsi menekan jumlah virus HIV hingga tidak terdeteksi apabila dikonsumsi rutin sesuai petunjuk tenaga medis."
    },
    {
      id: 3,
      mode: "words",
      badge: "Susun Kata Acak",
      prompt:
        "Prinsip medis yang artinya 'jumlah virus di darah ditekan hingga tidak terdeteksi, maka tidak akan menularkan HIV secara seksual'. Susun kata berikut menjadi kalimat yang benar:",
      tiles: ["TERDETEKSI", "TIDAK", "MENULAR", "TIDAK"],
      answer: "TIDAK TERDETEKSI TIDAK MENULAR",
      acceptedAnswers: [
        "TIDAK TERDETEKSI TIDAK MENULAR",
        "TIDAK TERDETEKSI = TIDAK MENULAR",
        "U=U"
      ],
      explanation:
        "TIDAK TERDETEKSI = TIDAK MENULAR (prinsip U=U: Undetectable = Untransmittable) berlaku saat ODHIV patuh terapi ARV."
    },
    {
      id: 4,
      mode: "text",
      badge: "Teka-Teki Pencegahan",
      prompt:
        "Aku digunakan saat berhubungan seksual untuk menjadi penghalang fisik dari pertukaran cairan tubuh yang berisiko. Aku sering disimpan di kotak kecil dan punya ujung pelindung. Apakah aku?",
      hint: "6 huruf, diawali K",
      placeholder: "Ketik jawabanmu...",
      answer: "KONDOM",
      acceptedAnswers: ["KONDOM"],
      explanation:
        "KONDOM yang digunakan secara konsisten dan benar membantu mencegah pertukaran cairan tubuh berisiko saat berhubungan seksual."
    },
    {
      id: 5,
      mode: "letters",
      badge: "Susun Huruf",
      prompt:
        "Aku adalah sikap negatif, prasangka buruk, atau pelabelan keliru yang membuat ODHIV merasa malu atau takut dihakimi. Susun 6 huruf yang tepat dari huruf acak berikut (buang huruf jebakan).",
      tiles: ["G", "M", "T", "I", "S", "A", "A", "K"],
      answer: "STIGMA",
      acceptedAnswers: ["STIGMA"],
      explanation:
        "STIGMA membuat orang takut melakukan tes HIV dan enggan menjalani pengobatan secara rutin."
    },
    {
      id: 6,
      mode: "text",
      badge: "Teka-Teki Logika",
      prompt:
        "Aku serangga penghisap darah yang sering berdengung di dekat telinga saat malam hari, tetapi aku BUKAN penyebab penularan HIV lewat gigitan. Siapakah aku?",
      hint: "6 huruf, diawali N",
      placeholder: "Ketik jawabanmu...",
      answer: "NYAMUK",
      acceptedAnswers: ["NYAMUK"],
      explanation:
        "NYAMUK. Gigitan nyamuk tidak menularkan HIV karena virus HIV tidak dapat hidup dan berkembang biak di dalam tubuh nyamuk."
    },
    {
      id: 7,
      mode: "letters",
      badge: "Susun Huruf",
      prompt:
        "Tindakan memperlakukan seseorang secara tidak adil, membatasi hak, atau mengucilkannya hanya karena status kesehatannya. Susun huruf acak berikut menjadi 1 kata yang tepat:",
      tiles: ["K", "D", "I", "R", "S", "I", "M", "N", "I", "A", "S", "I"],
      answer: "DISKRIMINASI",
      acceptedAnswers: ["DISKRIMINASI"],
      explanation:
        "DISKRIMINASI terhadap ODHIV melanggar hak asasi dan menghambat upaya kesehatan masyarakat."
    },
    {
      id: 8,
      mode: "text",
      badge: "Teka-Teki Pencegahan",
      prompt:
        "Aku adalah alat tajam yang tidak boleh dipakai bergantian, baik untuk keperluan medis, tindik, maupun tato, agar darah tidak saling berpindah. Aku punya lubang di ujungnya untuk menyedot atau menyuntikkan cairan. Apakah aku?",
      hint: "2 kata (J _ _ _ _  S _ _ _ _ _)",
      placeholder: "Ketik jawabanmu...",
      answer: "JARUM SUNTIK",
      acceptedAnswers: ["JARUM SUNTIK", "JARUMSUNTIK"],
      explanation:
        "JARUM SUNTIK yang digunakan bergantian berisiko tinggi memindahkan darah yang terkontaminasi HIV."
    },
    {
      id: 9,
      mode: "letters",
      badge: "Susun Huruf",
      prompt:
        "Aku adalah virus yang menyerang sel darah putih (CD4) sehingga menurunkan kekebalan tubuh manusia. Susun 3 huruf berikut:",
      tiles: ["I", "V", "H"],
      answer: "HIV",
      acceptedAnswers: ["HIV"],
      explanation:
        "HIV (Human Immunodeficiency Virus) adalah virus yang menyerang sel CD4 dalam sistem kekebalan tubuh."
    },
    {
      id: 10,
      mode: "text",
      badge: "Teka-Teki Sikap & Dukungan",
      prompt:
        "Aku adalah kunci utama agar seseorang berani melakukan tes HIV dan patuh minum obat tanpa rasa takut dikucilkan oleh keluarga maupun lingkungan. Awalnya D, akhirnya N, dan di tengah ada U - K - U - N - G. Apakah aku?",
      hint: "8 huruf (D _ _ _ _ _ _ N)",
      placeholder: "Ketik jawabanmu...",
      answer: "DUKUNGAN",
      acceptedAnswers: ["DUKUNGAN"],
      explanation:
        "DUKUNGAN dari keluarga, teman, dan masyarakat membuat ODHIV tetap semangat menjalani pengobatan dan hidup sehat."
    }
  ]
};
