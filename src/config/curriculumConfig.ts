/**
 * KONFIGURASI GURU & MODEL ILMIAH
 * Guru dapat mengubah teks misi, parameter simulasi, soal, serta rujukan
 * secara terpusat di objek CONFIG_GURU di bawah ini.
 */

export interface MaterialSpec {
  id: string;
  name: string;
  density: number; // g/cm^3 (nilai acuan realistis suhu kamar 25 C)
  colorTop: string;
  colorFront: string;
  colorSide: string;
  originNote: string;
}

export interface IrregularSpecimen {
  id: string;
  name: string;
  density: number; // g/cm^3 (> 1.00 g/cm^3 agar tenggelam sempurna dalam simulasi)
  colorPrimary: string;
  colorHighlight: string;
  shapeType: 'rock' | 'bean' | 'limestone' | 'shell';
  originNote: string;
}

export interface ConceptCard {
  id: string;
  category: 'pokok' | 'turunan' | 'baku' | 'alat';
  title: string;
  symbol: string;
  unitSI: string;
  toolName: string;
  precision: string;
  summary: string;
  misconceptionFix: string;
}

export interface EvalQuestion {
  id: string;
  tpTag: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  hint1: string;
  hint2: string;
  explanation: string;
}

export interface MissionMeta {
  index: number;
  shortTitle: string;
  fullTitle: string;
  badgeName: string;
  tpRefs: string;
}

export const CONFIG_GURU = {
  sekolah: 'SMP Negeri 10 Jember',
  mataPelajaran: 'IPA / Fisika',
  jenjang: 'SMP / Kelas VII / Fase D',
  topik: 'Besaran dan Pengukuran pada Makhluk Hidup dan Benda Lainnya',
  durasi: '3 JP (± 120 menit)',
  maskot: {
    nama: 'Detektif Sains Jennaira Rivani Habibah',
    peran: 'Mentor & Ketua Tim Investigasi Sains SMPN 10 Jember',
    fotoUrl: '/assets/aistudio/Laboratorium_IPA_Besaran_7c2b4d76.webp',
  },
  backsoundUrl: '/assets/aistudio/LAGU_MUSIK_HARI_MERDEKA__17-AGUSTUS-1945_KARAOKE__UNTUK_UPACARA_17_AGUSTUS_IRANGAN_MUSIK_AGUSTUS_737d7313.mp3',
  tujuanPembelajaran: [
    'Mengidentifikasi besaran pokok dan besaran turunan, menggunakan satuan SI, serta mengonversi satuan dengan tepat.',
    'Membedakan pengukuran menggunakan satuan baku dan tak baku serta memilih alat ukur yang sesuai.',
    'Mengukur besaran panjang, massa, waktu, dan suhu menggunakan alat ukur yang sesuai.',
    'Mengukur besaran panjang dan massa dengan ketelitian tinggi menggunakan jangka sorong, mikrometer sekrup, dan neraca.',
    'Mengukur besaran turunan (luas dan volume benda beraturan maupun tak beraturan) dalam satuan baku.',
  ],
  daftarKelas: ['VII A', 'VII B', 'VII C', 'VII D', 'VII E', 'VII F', 'VII G', 'VII H'],
  misiAlur: [
    { index: 0, shortTitle: 'Identitas', fullTitle: 'Misi 0: Pembuka & Identitas Detektif', badgeName: 'Kartu Detektif', tpRefs: 'Persiapan' },
    { index: 1, shortTitle: 'Masalah', fullTitle: 'Misi 1: Temukan Masalah di Jember', badgeName: 'Pengamat Jeli', tpRefs: 'TP 1, TP 2' },
    { index: 2, shortTitle: 'Konsep', fullTitle: 'Misi 2: Pelajari Konsep & Uji Alat', badgeName: 'Pustakawan Sains', tpRefs: 'TP 1, TP 2, TP 3, TP 4' },
    { index: 3, shortTitle: 'Lab Maya', fullTitle: 'Misi 3: Eksperimen Lab Maya 3D', badgeName: 'Peneliti Lab Maya', tpRefs: 'TP 3, TP 4, TP 5' },
    { index: 4, shortTitle: 'Olah Data', fullTitle: 'Misi 4: Olah Data & Grafik Otomatis', badgeName: 'Analis Data', tpRefs: 'TP 1, TP 5' },
    { index: 5, shortTitle: 'Rekayasa', fullTitle: 'Misi 5: Rancang Solusi STEM', badgeName: 'Insinyur Muda', tpRefs: 'TP 2, TP 4, TP 5' },
    { index: 6, shortTitle: 'Simpulan', fullTitle: 'Misi 6: Simpulkan & Refleksi', badgeName: 'Pemikir Kritis', tpRefs: 'TP 1–5' },
    { index: 7, shortTitle: 'Evaluasi', fullTitle: 'Misi 7: Uji Ketuntasan Detektif', badgeName: 'Master Evaluasi', tpRefs: 'TP 1–5' },
    { index: 8, shortTitle: 'Rekap PDF', fullTitle: 'Misi 8: Rekap, Lencana & Unduh PDF', badgeName: 'Detektif Utama', tpRefs: 'Semua TP' },
  ] as MissionMeta[],

  // Parameter Ilmiah Benda Beraturan (Balok 3D)
  // Rumus: Luas alas A = p * l (cm^2), Volume V = p * l * t (cm^3), Massa m = rho * V (g)
  // Rentang realistis meja lab SMP: panjang 1.0 - 10.0 cm, lebar 1.0 - 8.0 cm, tinggi 1.0 - 8.0 cm
  bahanBeraturan: [
    {
      id: 'kayu_jati',
      name: 'Balok Kayu Jati Jember',
      density: 0.70,
      colorTop: '#D9A066',
      colorFront: '#B67A42',
      colorSide: '#8C5828',
      originNote: 'Kerajinan kayu jati lokal wilayah Jember selatan',
    },
    {
      id: 'bambu_petung',
      name: 'Balok Bambu Padat',
      density: 0.80,
      colorTop: '#D8CC88',
      colorFront: '#B8AA5E',
      colorSide: '#8E8240',
      originNote: 'Material anyaman bambu tradisional lereng Argopuro',
    },
    {
      id: 'aluminium',
      name: 'Balok Aluminium',
      density: 2.70,
      colorTop: '#E2E8F0',
      colorFront: '#CBD5E1',
      colorSide: '#94A3B8',
      originNote: 'Logam standar praktikum laboratorium IPA SMP',
    },
    {
      id: 'kuningan',
      name: 'Balok Kuningan',
      density: 8.40,
      colorTop: '#FCD34D',
      colorFront: '#D97706',
      colorSide: '#92400E',
      originNote: 'Logam padat untuk perbandingan massa jenis tinggi',
    },
  ] as MaterialSpec[],

  // Parameter Ilmiah Benda Tak Beraturan (Metode Pemindahan Air Gelas Ukur)
  // Rumus: V_benda = V_akhir - V_awal (1 mL = 1 cm^3), Massa m = rho * V_benda (g)
  // Rentang realistis: V_awal = 50 - 120 mL, V_benda = 10 - 80 cm^3 (gelas ukur kapasitas 250 mL)
  spesimenTakBeraturan: [
    {
      id: 'batu_bedadung',
      name: 'Batu Kali Sungai Bedadung',
      density: 2.60,
      colorPrimary: '#64748B',
      colorHighlight: '#94A3B8',
      shapeType: 'rock',
      originNote: 'Batuan andesit halus dari aliran Sungai Bedadung, Jember',
    },
    {
      id: 'kapur_puger',
      name: 'Batu Kapur Gunung Sadeng (Puger)',
      density: 2.20,
      colorPrimary: '#E5E0D0',
      colorHighlight: '#F7F4EB',
      shapeType: 'limestone',
      originNote: 'Batuan karst khas kawasan Puger, Kabupaten Jember',
    },
    {
      id: 'kerang_papuma',
      name: 'Cangkang Kerang Pantai Papuma',
      density: 2.40,
      colorPrimary: '#D6B89C',
      colorHighlight: '#F3DFCC',
      shapeType: 'shell',
      originNote: 'Spesimen hayati laut pesisir selatan Jember',
    },
    {
      id: 'biji_kakao',
      name: 'Biji Kakao Padat (Perkebunan)',
      density: 1.15,
      colorPrimary: '#7C4A2D',
      colorHighlight: '#A36642',
      shapeType: 'bean',
      originNote: 'Hasil perkebunan kakao Jember (tenggelam perlahan dalam simulasi)',
    },
  ] as IrregularSpecimen[],

  asumsiSimulasi: [
    'Semua benda pada uji gelas ukur diasumsikan tenggelam sempurna (massa jenis benda > massa jenis air 1,00 g/cm³), kedap air, dan tidak ada air yang tumpah.',
    'Suhu ruangan laboratorium dijaga tetap 25 °C sehingga pemuaian benda, air, maupun alat ukur diabaikan.',
    'Pembacaan skala mistar dan dasar meniskus cekung air dilakukan sejajar mata sehingga bebas dari kesalahan paralaks.',
    'Seluruh angka hasil percobaan di Lab Maya adalah DATA SIMULASI matematis untuk memahami hubungan antar besaran.',
  ],

  kartuKonsep: [
    {
      id: 'panjang',
      category: 'pokok',
      title: 'Panjang',
      symbol: 'l',
      unitSI: 'meter (m)',
      toolName: 'Mistar, Jangka Sorong, Mikrometer Sekrup',
      precision: 'Mistar 0,1 cm · Jangka Sorong 0,01 cm · Mikrometer 0,01 mm',
      summary: 'Jarak antara dua titik. Pada makhluk hidup misalnya mengukur tinggi batang bibit kopi atau panjang daun.',
      misconceptionFix: 'Mulailah mengukur dari garis angka 0 cm, bukan dari ujung tepi plastik penggaris yang sering sedikit berjarak.',
    },
    {
      id: 'massa',
      category: 'pokok',
      title: 'Massa',
      symbol: 'm',
      unitSI: 'kilogram (kg)',
      toolName: 'Neraca Ohauss / Neraca Lengan / Neraca Digital',
      precision: 'Neraca digital sekolah umumnya 0,1 g atau 0,01 g',
      summary: 'Jumlah materi yang terkandung dalam suatu benda. Nilainya tetap sama di mana pun benda berada.',
      misconceptionFix: 'Massa berbeda dengan berat! Massa bersatuan kg dan tetap di Bulan maupun Bumi; berat adalah gaya gravitasi bersatuan newton (N).',
    },
    {
      id: 'waktu',
      category: 'pokok',
      title: 'Waktu',
      symbol: 't',
      unitSI: 'sekon (s)',
      toolName: 'Stopwatch Digital / Analog',
      precision: '0,01 s hingga 0,1 s',
      summary: 'Selang antara dua kejadian, misalnya lama pertumbuhan kecambah atau waktu lari siswa saat praktik.',
      misconceptionFix: '1 menit bukan 100 detik, melainkan 60 sekon; 1 jam = 3.600 sekon.',
    },
    {
      id: 'suhu',
      category: 'pokok',
      title: 'Suhu',
      symbol: 'T',
      unitSI: 'kelvin (K)',
      toolName: 'Termometer Raksa / Alkohol / Digital',
      precision: 'Umumnya 0,5 °C hingga 1 °C',
      summary: 'Derajat panas atau dingin suatu benda atau lingkungan (misal suhu tanah perkebunan).',
      misconceptionFix: 'Satuan sehari-hari di Indonesia adalah °C, namun dalam Sistem Internasional (SI) satuan pokok suhu adalah Kelvin (K = °C + 273,15).',
    },
    {
      id: 'luas',
      category: 'turunan',
      title: 'Luas (Besaran Turunan)',
      symbol: 'A',
      unitSI: 'm² (cm² untuk benda lab)',
      toolName: 'Dihitung dari panjang × lebar',
      precision: 'Mengikuti ketelitian alat ukur panjang',
      summary: 'Besaran turunan dari panjang × panjang. Untuk persegi panjang: A = p × l.',
      misconceptionFix: '1 m² bukan 100 cm², melainkan 100 cm × 100 cm = 10.000 cm² (10⁴ cm²)!',
    },
    {
      id: 'volume',
      category: 'turunan',
      title: 'Volume (Besaran Turunan)',
      symbol: 'V',
      unitSI: 'm³ (cm³ atau mL di lab)',
      toolName: 'Mistar/Jangka Sorong (beraturan) · Gelas Ukur (tak beraturan)',
      precision: 'Gelas ukur lab umumnya 1 mL (1 mL = 1 cm³)',
      summary: 'Ruang yang ditempati benda. Benda beraturan: V = p × l × t. Benda tak beraturan: V = V_akhir - V_awal.',
      misconceptionFix: 'Bacalah skala gelas ukur tepat pada dasar lengkungan bawah (meniskus cekung air) sejajar garis pandang mata! Dan 1 m³ = 1.000.000 cm³.',
    },
    {
      id: 'baku_tak_baku',
      category: 'baku',
      title: 'Satuan Baku vs Tak Baku',
      symbol: '—',
      unitSI: 'Standar Internasional (SI)',
      toolName: 'Jengkal/hasta/depa (tak baku) vs Mistar/Meteran (baku)',
      precision: 'Satuan baku konsisten di seluruh dunia',
      summary: 'Satuan tak baku bergantung ukuran tubuh pengukur sehingga hasilnya berbeda-beda antar siswa.',
      misconceptionFix: 'Satuan tak baku tetap berguna untuk perkiraan cepat, tetapi transaksi perdagangan dan sains wajib memakai satuan baku.',
    },
    {
      id: 'alat_presisi',
      category: 'alat',
      title: 'Jangka Sorong & Mikrometer',
      symbol: 'NST',
      unitSI: 'cm (Jangka Sorong) · mm (Mikrometer)',
      toolName: 'Jangka Sorong (0,01 cm) & Mikrometer Sekrup (0,01 mm)',
      precision: '10× hingga 100× lebih teliti daripada mistar biasa',
      summary: 'Jangka sorong mengukur diameter luar/dalam dan kedalaman; mikrometer mengukur ketebalan sangat tipis (kertas, kawat).',
      misconceptionFix: 'Pada jangka sorong, nilai skala nonius harus dikalikan 0,01 cm lalu ditambahkan ke skala utama sebelum angka nol nonius.',
    },
  ] as ConceptCard[],

  evaluasiSoal: [
    {
      id: 'q1',
      tpTag: 'TP 1 · Besaran & Satuan SI',
      prompt: 'Seorang siswa mengukur panjang daun tembakau Jember (25 cm), massa biji kopi (150 g), dan waktu penyeduhan (2 menit). Manakah pasangan besaran pokok dan satuan SI yang paling tepat?',
      options: [
        'Panjang (0,25 m), Massa (0,15 kg), Waktu (120 s)',
        'Panjang (2,5 m), Massa (1,5 kg), Waktu (200 s)',
        'Panjang (0,25 m), Massa (15 kg), Waktu (120 s)',
        'Panjang (25 m), Massa (0,15 kg), Waktu (60 s)',
      ],
      correctIndex: 0,
      hint1: 'Ingat konversi dasar: 1 m = 100 cm, 1 kg = 1.000 g, dan 1 menit = 60 sekon.',
      hint2: '25 cm dibagi 100 = 0,25 m; 150 g dibagi 1.000 = 0,15 kg; 2 × 60 = 120 s.',
      explanation: 'Tepat! Dalam SI, panjang bersatuan meter (25/100 = 0,25 m), massa bersatuan kilogram (150/1.000 = 0,15 kg), dan waktu bersatuan sekon (2 × 60 = 120 s).',
    },
    {
      id: 'q2',
      tpTag: 'TP 2 · Satuan Baku & Tak Baku',
      prompt: 'Siti dan Budi mengukur panjang meja laboratorium yang sama menggunakan jengkal tangan masing-masing. Siti mendapat 6 jengkal, sedangkan Budi mendapat 5,5 jengkal. Mengapa hasilnya berbeda?',
      options: [
        'Karena meja memuai saat diukur oleh Budi',
        'Karena jengkal adalah satuan tak baku yang panjangnya berbeda pada tiap orang',
        'Karena Budi salah menempatkan titik nol jengkal',
        'Karena panjang meja hanya bisa diukur dengan gelas ukur',
      ],
      correctIndex: 1,
      hint1: 'Bandingkan jenis satuan yang digunakan Siti dan Budi dengan definisi satuan baku.',
      hint2: 'Ukuran telapak tangan tiap siswa berbeda, sehingga jengkal tidak memiliki standar tetap.',
      explanation: 'Benar! Jengkal termasuk satuan tak baku karena tidak terstandar secara internasional dan bergantung pada ukuran tubuh masing-masing pengukur.',
    },
    {
      id: 'q3',
      tpTag: 'TP 4 · Pembacaan Jangka Sorong',
      prompt: 'Saat mengukur diameter buah kopi dengan jangka sorong, garis nol skala nonius terletak tepat setelah angka 2,3 cm pada skala utama. Garis ke-6 pada skala nonius berimpit lurus dengan garis skala utama. Berapakah hasil pengukurannya?',
      options: ['2,30 cm', '2,36 cm', '2,90 cm', '8,30 cm'],
      correctIndex: 1,
      hint1: 'Rumus jangka sorong: Skala Utama + (Angka Nonius berimpit × 0,01 cm).',
      hint2: 'Skala utama = 2,3 cm. Nonius = 6 × 0,01 cm = 0,06 cm. Tinggal dijumlahkan!',
      explanation: 'Mantap! Hasil pengukuran = 2,3 cm + (6 × 0,01 cm) = 2,36 cm. Jangan langsung menjumlahkan 2,3 + 6!',
    },
    {
      id: 'q4',
      tpTag: 'TP 5 · Pengukuran Volume Benda Tak Beraturan',
      prompt: 'Sebuah gelas ukur diisi air hingga tepat 60 mL. Ketika batu Sungai Bedadung dimasukkan hingga tenggelam penuh, permukaan air naik ke angka 88 mL. Berapa volume batu tersebut dalam satuan cm³ dan m³?',
      options: [
        '28 cm³ dan 0,028 m³',
        '148 cm³ dan 0,000148 m³',
        '28 cm³ dan 0,000028 m³',
        '88 cm³ dan 0,000088 m³',
      ],
      correctIndex: 2,
      hint1: 'Volume batu = V_akhir - V_awal. Ingat 1 mL = 1 cm³.',
      hint2: '88 - 60 = 28 cm³. Untuk mengubah cm³ ke m³, bagi dengan 1.000.000 (10⁶).',
      explanation: 'Cerdas! V_batu = 88 mL - 60 mL = 28 mL = 28 cm³. Karena 1 m³ = 1.000.000 cm³, maka 28 cm³ = 28 / 1.000.000 = 0,000028 m³.',
    },
    {
      id: 'q5',
      tpTag: 'TP 3 & TP 5 · Besaran Turunan & Alat Ukur',
      prompt: 'Balok kayu jati berukuran panjang 5,0 cm, lebar 4,0 cm, dan tinggi 2,0 cm ditimbang menghasilkan massa 28,0 g. Manakah pernyataan yang benar mengenai besaran dan alat ukurnya?',
      options: [
        'Volume balok 40,0 cm³ merupakan besaran turunan, diukur dimensinya dengan mistar dan massanya dengan neraca',
        'Volume balok 11,0 cm³ merupakan besaran pokok yang diukur menggunakan stopwatch',
        'Massa 28,0 g termasuk besaran turunan karena diperoleh dari perkalian sisi balok',
        'Luas alas balok 20,0 cm² diukur langsung memakai termometer',
      ],
      correctIndex: 0,
      hint1: 'Hitung volume balok: V = p × l × t. Cek apakah volume besaran pokok atau turunan.',
      hint2: 'V = 5,0 × 4,0 × 2,0 = 40,0 cm³. Volume diturunkan dari besaran panjang.',
      explanation: 'Tepat sekali! Volume (p × l × t = 40,0 cm³) adalah besaran turunan dari panjang, dimensi panjang diukur memakai mistar, dan massa diukur memakai neraca.',
    },
  ] as EvalQuestion[],

  langkah0: {
    petaKonsep: [
      'Besaran Pokok (7 besaran standar SI: Panjang [m], Massa [kg], Waktu [s], Suhu [K], Kuat Arus [A], Intensitas Cahaya [cd], Jumlah Zat [mol]) → diturunkan menjadi Besaran Turunan (Luas [m²], Volume [m³], Massa Jenis [kg/m³]).',
      'Satuan Baku (konsisten, standar SI) vs Satuan Tak Baku (jengkal, hasta, depa — berbeda tiap pengukur).',
      'Alat Ukur & Ketelitian (NST): Mistar (0,1 cm), Jangka Sorong (0,01 cm), Mikrometer Sekrup (0,01 mm), Neraca (0,1 g), Gelas Ukur (1 mL = 1 cm³), Stopwatch, Termometer.',
      'Pengukuran Volume Benda Beraturan (rumus geometri V = p × l × t) vs Benda Tak Beraturan (metode pemindahan air V = V_akhir − V_awal).',
    ],
    miskonsepsiUmum: [
      'Menganggap massa sama dengan berat (massa bersatuan kg dan tetap; berat adalah gaya gravitasi bersatuan N).',
      'Membaca skala gelas ukur dari tepi atas meniskus, bukan dasar meniskus cekung sejajar mata (kesalahan paralaks).',
      'Mengonversi 1 m² = 100 cm² atau 1 m³ = 1.000 cm³ (seharusnya 1 m² = 10.000 cm² dan 1 m³ = 1.000.000 cm³).',
      'Langsung menjumlahkan angka skala nonius jangka sorong tanpa dikali ketelitian 0,01 cm.',
    ],
    modelIlmiah: [
      'Benda Beraturan: A = p × l (cm²); V = p × l × t (cm³); m = ρ × V (g). Rentang p: 1,0–10,0 cm; l & t: 1,0–8,0 cm.',
      'Benda Tak Beraturan: V_akhir = V_awal + (%celup × V_benda); saat 100% tercelup, V_benda = V_akhir − V_awal (mL = cm³); m = ρ × V_benda (g).',
      'Jangka Sorong (0,50–6,00 cm, NST 0,01 cm): Hasil = Skala Utama + (Nonius × 0,01 cm).',
      'Mikrometer Sekrup (0,50–15,00 mm, NST 0,01 mm): Hasil = Skala Utama + (Skala Putar × 0,01 mm).',
    ],
    alasanLabMaya: 'Dipilih Lab Maya berbasis HTML5 Canvas interaktif bernuansa 3D alam dengan slider aktivitas real-time karena siswa Kelas 7 memerlukan visualisasi konkret perubahan dimensi balok, naiknya meniskus air saat benda tak beraturan dicelupkan, serta pergerakan rahang jangka sorong & mikrometer.',
  },

  rujukan: [
    'Kemendikbudristek RI — Buku Siswa & Buku Guru Ilmu Pengetahuan Alam SMP/MTs Kelas VII (Kurikulum Merdeka).',
    'Bureau International des Poids et Mesures (BIPM) — Sistem Satuan Internasional (SI).',
    'Materi Praktikum Pengukuran Dasar Fisika SMP Laboratorium IPA Sekolah Indonesia.',
  ],
};
