import React, { useState } from 'react';
import { CONFIG_GURU } from '../config/curriculumConfig';
import { AppState, LabRecord } from '../types/appState';
import { MascotBubble } from './MascotBubble';
import { VirtualLabCanvas } from './VirtualLabCanvas';
import { DataChartCanvas } from './DataChartCanvas';
import { exportLkpdToPdf, getLevelTitle } from '../utils/pdfExporter';
import { soundEngine } from '../utils/audioEngine';
import {
  ArrowRight,
  ArrowLeft,
  Award,
  CheckCircle2,
  Download,
  FileText,
  Sparkles,
  Trash2,
  AlertCircle,
  BookOpen,
} from 'lucide-react';

interface MissionsProps {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
  onStartMission0: () => void;
  chartCanvasRef: React.MutableRefObject<HTMLCanvasElement | null>;
}

const MATCH_ITEMS = [
  {
    id: 'm_panjang',
    label: 'Panjang daun tembakau (Besaran Pokok)',
    correct: 'meter (m) · Mistar',
    options: ['meter (m) · Mistar', 'kilogram (kg) · Neraca', 'cm³ · Gelas Ukur', 'mm · Mikrometer Sekrup'],
  },
  {
    id: 'm_massa',
    label: 'Massa biji kopi robusta (Besaran Pokok)',
    correct: 'kilogram (kg) · Neraca',
    options: ['meter (m) · Mistar', 'kilogram (kg) · Neraca', 'sekon (s) · Stopwatch', 'kelvin (K) · Termometer'],
  },
  {
    id: 'm_batu',
    label: 'Volume batu kali tak beraturan (Besaran Turunan)',
    correct: 'm³ (atau mL/cm³) · Gelas Ukur',
    options: ['m² · Mistar', 'm³ (atau mL/cm³) · Gelas Ukur', 'sekon (s) · Stopwatch', 'meter (m) · Jangka Sorong'],
  },
  {
    id: 'm_kawat',
    label: 'Ketebalan lempeng tembaga tipis (Ketelitian 0,01 mm)',
    correct: 'mm · Mikrometer Sekrup',
    options: ['meter (m) · Mistar', 'cm · Jangka Sorong', 'mm · Mikrometer Sekrup', 'kilogram (kg) · Neraca'],
  },
];

export const Missions: React.FC<MissionsProps> = ({
  state,
  setState,
  onStartMission0,
  chartCanvasRef,
}) => {
  const [validationError, setValidationError] = useState<string | null>(null);
  const [conceptTab, setConceptTab] = useState<'all' | 'pokok' | 'turunan' | 'baku' | 'alat'>('all');
  const [showConfetti, setShowConfetti] = useState(false);

  const showError = (msg: string) => {
    soundEngine.playHint();
    setValidationError(msg);
    setTimeout(() => setValidationError(null), 4500);
  };

  const awardBadgeAndAdvance = (missionCompleted: number, nextMission: number, pointsGain: number) => {
    const badge = CONFIG_GURU.misiAlur[missionCompleted]?.badgeName;
    soundEngine.playSuccess();
    setValidationError(null);
    setState((prev) => {
      const hasBadge = badge ? prev.badges.includes(badge) : true;
      return {
        ...prev,
        currentMission: nextMission,
        unlockedMission: Math.max(prev.unlockedMission, nextMission),
        points: !hasBadge ? prev.points + pointsGain : prev.points,
        badges: badge && !hasBadge ? [...prev.badges, badge] : prev.badges,
      };
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = (target: number) => {
    soundEngine.playClick();
    setValidationError(null);
    setState((prev) => ({ ...prev, currentMission: target }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Misi 0: Identitas Siswa & Pembuka
  if (state.currentMission === 0) {
    const handleStart = () => {
      if (!state.identity.nama.trim()) {
        showError('Tuliskan nama lengkapmu terlebih dahulu sebelum memulai misi.');
        return;
      }
      if (!state.identity.absen.trim()) {
        showError('Isikan nomor absenmu agar tercatat di laporan LKPD PDF.');
        return;
      }
      onStartMission0();
      awardBadgeAndAdvance(0, 1, 30);
    };

    return (
      <div className="space-y-6 animate-pop">
        <div className="bg-white border border-[#D6E2D9] rounded-2xl overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Kolom Kiri: Foto Laboratorium & Maskot */}
          <div className="lg:col-span-6 relative min-h-[280px] lg:min-h-[420px] bg-emerald-950">
            <img
              src={CONFIG_GURU.maskot.fotoUrl}
              alt="Detektif Sains Jennaira Rivani Habibah bersama tim siswa di Laboratorium IPA"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center lg:absolute lg:inset-0"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent flex flex-col justify-end p-6 text-white">
              <div className="text-xs font-medium text-emerald-200 mb-1">
                {CONFIG_GURU.sekolah} · {CONFIG_GURU.jenjang}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold leading-tight text-balance">
                Misi Detektif Sains: Mengungkap Rahasia Besaran &amp; Pengukuran
              </h1>
              <p className="text-sm text-slate-200 mt-2">
                Bersama {CONFIG_GURU.maskot.nama} · Durasi {CONFIG_GURU.durasi}
              </p>
            </div>
          </div>

          {/* Kolom Kanan: Formulir Identitas */}
          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Kartu Identitas Detektif</h2>
              <p className="text-sm text-slate-600 mt-1">
                Lengkapi data dirimu agar seluruh hasil eksperimen dan analisis terekam otomatis ke LKPD PDF. Musik latar alam akan mulai berputar saat kamu memulai misi.
              </p>

              <div className="mt-5 space-y-4">
                <div>
                  <label htmlFor="id-nama" className="block text-sm font-semibold text-slate-800 mb-1">
                    Nama Lengkap Siswa <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="id-nama"
                    type="text"
                    value={state.identity.nama}
                    onChange={(e) =>
                      setState((p) => ({ ...p, identity: { ...p.identity, nama: e.target.value } }))
                    }
                    placeholder="Contoh: Aisyah Putri Ramadhani"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6E2D9] text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="id-kelas" className="block text-sm font-semibold text-slate-800 mb-1">
                      Kelas <span className="text-red-600">*</span>
                    </label>
                    <select
                      id="id-kelas"
                      value={state.identity.kelas}
                      onChange={(e) =>
                        setState((p) => ({ ...p, identity: { ...p.identity, kelas: e.target.value } }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6E2D9] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    >
                      {CONFIG_GURU.daftarKelas.map((k) => (
                        <option key={k} value={k}>
                          {k}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="id-absen" className="block text-sm font-semibold text-slate-800 mb-1">
                      Nomor Absen <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="id-absen"
                      type="text"
                      value={state.identity.absen}
                      onChange={(e) =>
                        setState((p) => ({ ...p, identity: { ...p.identity, absen: e.target.value } }))
                      }
                      placeholder="Contoh: 14"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6E2D9] text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-slate-500">Tanggal Praktikum (Otomatis)</span>
                  <div className="text-sm font-semibold text-slate-800 mt-0.5">{state.identity.tanggal}</div>
                </div>
              </div>
            </div>

            {validationError && <ErrorNotice message={validationError} />}

            <button
              type="button"
              onClick={handleStart}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-base transition-colors shadow-sm cursor-pointer"
            >
              Mulai Misi 1 &amp; Putar Musik Latar
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Ringkasan Tujuan Pembelajaran */}
        <div className="bg-white border border-[#D6E2D9] rounded-2xl p-5 sm:p-6">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-3">
            <BookOpen className="w-4 h-4 text-emerald-700" />
            Target Misi (Tujuan Pembelajaran Kelas VII)
          </h3>
          <ol className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-sm text-slate-700 list-decimal pl-5">
            {CONFIG_GURU.tujuanPembelajaran.map((tp, idx) => (
              <li key={idx} className="leading-relaxed">
                {tp}
              </li>
            ))}
          </ol>
        </div>
      </div>
    );
  }

  // Misi 1: Temukan Masalah
  if (state.currentMission === 1) {
    const handleNext = () => {
      if (state.misi1.pertanyaanSiswa.trim().length < 8) {
        showError('Tuliskan minimal satu pertanyaan investigasi ilmiah (minimal 8 karakter).');
        return;
      }
      if (state.misi1.dugaanAwal.trim().length < 10) {
        showError('Tuliskan dugaan awal (hipotesis) kamu tentang cara mengukur kedua benda tersebut.');
        return;
      }
      awardBadgeAndAdvance(1, 2, 50);
    };

    return (
      <div className="space-y-6 animate-pop">
        <MascotBubble
          message="Selamat bergabung di tim investigasi! Hari ini kita mendapat dua sampel benda dari pengrajin kayu Jember dan aliran Sungai Bedadung. Amati perbedaan bentuknya, lalu rumuskan pertanyaan dan dugaan awalmu!"
          hint1="Benda beraturan punya panjang, lebar, dan tinggi yang rata, sedangkan batu sungai bentuknya tidak beraturan."
          hint2="Bagaimana cara mengetahui volume batu yang tidak memiliki panjang × lebar × tinggi yang rata? Pikirkan apa yang terjadi saat batu dimasukkan ke dalam wadah berisi air!"
        />

        <div className="bg-white border border-[#D6E2D9] rounded-2xl p-6 space-y-5">
          <div>
            <div className="text-xs font-medium text-emerald-800 mb-1">
              Misi 1 · Konteks Lokal Jember · TP 1 &amp; TP 2
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              Kasus 1: Misteri Balok Kayu Jati dan Batu Sungai Bedadung
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-2">
            <div className="p-4 rounded-xl bg-[#FAFDFB] border border-[#D6E2D9] space-y-2">
              <h3 className="font-bold text-slate-900">Sampel A: Balok Kayu Jati (Beraturan)</h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                Pengrajin mebel di Jember memotong balok kayu jati dengan sisi-sisi siku yang rapi. Seorang anak mencoba mengukurnya memakai jengkal tangan, namun hasilnya berbeda dengan jengkal kakaknya.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F4FAFD] border border-[#CBE3F0] space-y-2">
              <h3 className="font-bold text-slate-900">Sampel B: Batu Kali Bedadung &amp; Biji Kakao (Tak Beraturan)</h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                Di tepi Sungai Bedadung dan kebun kakao Jember, kita menemukan batu kali dan biji kakao yang permukaannya melengkung tak beraturan. Mistar tidak bisa langsung mengukur volumenya!
              </p>
            </div>
          </div>

          <div className="space-y-4 pt-2 border-t border-[#E6EFE8]">
            <div>
              <label htmlFor="m1-tanya" className="block text-sm font-semibold text-slate-800 mb-1">
                1. Pertanyaan Investigasi: Apa yang ingin kamu selidiki tentang cara mengukur kedua jenis benda tersebut? <span className="text-red-600">*</span>
              </label>
              <textarea
                id="m1-tanya"
                rows={3}
                value={state.misi1.pertanyaanSiswa}
                onChange={(e) =>
                  setState((p) => ({ ...p, misi1: { ...p.misi1, pertanyaanSiswa: e.target.value } }))
                }
                placeholder="Contoh: Mengapa satuan jengkal menghasilkan ukuran berbeda, dan alat apa yang tepat untuk mengukur volume batu tak beraturan?"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6E2D9] text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label htmlFor="m1-dugaan" className="block text-sm font-semibold text-slate-800 mb-1">
                2. Dugaan Awal (Hipotesis): Menurutmu, bagaimana cara mengukur volume benda beraturan dan tak beraturan dengan satuan baku? <span className="text-red-600">*</span>
              </label>
              <textarea
                id="m1-dugaan"
                rows={3}
                value={state.misi1.dugaanAwal}
                onChange={(e) =>
                  setState((p) => ({ ...p, misi1: { ...p.misi1, dugaanAwal: e.target.value } }))
                }
                placeholder="Contoh: Volume balok diukur panjang × lebar × tinggi dengan mistar, sedangkan batu dimasukkan ke gelas ukur berisi air untuk melihat selisih ketinggian air."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6E2D9] text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          {validationError && <ErrorNotice message={validationError} />}

          <MissionNavButtons
            onBack={() => goBack(0)}
            onNext={handleNext}
            nextLabel="Simpan & Lanjut ke Misi 2"
          />
        </div>
      </div>
    );
  }

  // Misi 2: Pelajari Konsep & Uji Alat
  if (state.currentMission === 2) {
    const filteredCards =
      conceptTab === 'all'
        ? CONFIG_GURU.kartuKonsep
        : CONFIG_GURU.kartuKonsep.filter((c) => c.category === conceptTab);

    const allMatched = MATCH_ITEMS.every((item) => state.misi2.matchAnswers[item.id] === item.correct);

    const handleCheckMatch = () => {
      const unanswered = MATCH_ITEMS.some((i) => !state.misi2.matchAnswers[i.id]);
      if (unanswered) {
        showError('Lengkapi seluruh 4 pilihan pasangan besaran dan alat ukur terlebih dahulu.');
        return;
      }
      if (!allMatched) {
        showError('Masih ada pasangan yang kurang tepat. Periksa kembali satuan SI dan ketelitian alat di kartu konsep!');
        return;
      }
      soundEngine.playSuccess();
      setState((p) => ({ ...p, misi2: { ...p.misi2, miniQuizDone: true } }));
      awardBadgeAndAdvance(2, 3, 60);
    };

    return (
      <div className="space-y-6 animate-pop">
        <MascotBubble
          message="Sebelum masuk ke Lab Maya, pelajari dulu kartu konsep besaran pokok, besaran turunan, serta tips menghindari jebakan miskonsepsi. Setelah itu selesaikan misi menjodohkan di bagian bawah!"
          hint1="Ingat: 1 m² = 10.000 cm² dan 1 m³ = 1.000.000 cm³. Mikrometer sekrup memiliki ketelitian 0,01 mm untuk benda sangat tipis."
          hint2="Batu kali tidak beraturan diukur volumenya menggunakan gelas ukur (satuan mL atau cm³), bukan mistar!"
        />

        {/* Kartu Konsep Interaktif */}
        <div className="bg-white border border-[#D6E2D9] rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-medium text-emerald-800 mb-1">
                Misi 2 · Materi Visual Interaktif · TP 1, TP 2, TP 3, TP 4
              </div>
              <h2 className="text-xl font-bold text-slate-900">Pustaka Konsep Pengukuran &amp; Anti-Miskonsepsi</h2>
            </div>

            <div className="flex flex-wrap gap-1 p-1 bg-[#F4F7F4] rounded-xl border border-[#D6E2D9]">
              {(
                [
                  ['all', 'Semua'],
                  ['pokok', 'Besaran Pokok'],
                  ['turunan', 'Besaran Turunan'],
                  ['baku', 'Baku vs Tak Baku'],
                  ['alat', 'Alat Presisi'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setConceptTab(key);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    conceptTab === key
                      ? 'bg-emerald-700 text-white'
                      : 'text-slate-700 hover:bg-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCards.map((card) => (
              <div
                key={card.id}
                className="p-4 rounded-xl border border-[#D6E2D9] bg-[#FAFDFB] flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-bold text-slate-900 text-base">{card.title}</h3>
                    <span className="text-xs font-mono-num font-semibold text-emerald-800">
                      SI: {card.unitSI}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Alat: {card.toolName} · Ketelitian: {card.precision}
                  </p>
                  <p className="text-sm text-slate-700 mt-2 leading-relaxed">{card.summary}</p>
                </div>
                <div className="mt-2 pt-2 border-t border-[#E6EFE8] text-xs text-amber-900">
                  <strong>Waspada Miskonsepsi:</strong> {card.misconceptionFix}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Aktivitas Menjodohkan Konsep & Alat */}
        <div className="bg-white border border-[#D6E2D9] rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-slate-900">
            Aktivitas Misi 2: Pasangkan Objek dengan Satuan SI &amp; Alat Ukur Tepat
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {MATCH_ITEMS.map((item) => {
              const selected = state.misi2.matchAnswers[item.id] || '';
              const isCorrect = selected === item.correct;
              return (
                <div key={item.id} className="space-y-1.5">
                  <label htmlFor={item.id} className="block text-sm font-semibold text-slate-800">
                    {item.label}
                  </label>
                  <select
                    id={item.id}
                    value={selected}
                    onChange={(e) => {
                      soundEngine.playClick();
                      setState((p) => ({
                        ...p,
                        misi2: {
                          ...p.misi2,
                          matchAnswers: { ...p.misi2.matchAnswers, [item.id]: e.target.value },
                        },
                      }));
                    }}
                    className={`w-full px-3 py-2.5 rounded-xl border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 ${
                      selected
                        ? isCorrect
                          ? 'border-emerald-500 text-emerald-950'
                          : 'border-amber-500 text-amber-950'
                        : 'border-[#D6E2D9]'
                    }`}
                  >
                    <option value="">-- Pilih satuan &amp; alat ukur --</option>
                    {item.options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  {selected && (
                    <div className={`text-xs font-medium ${isCorrect ? 'text-emerald-700' : 'text-amber-700'}`}>
                      {isCorrect ? 'Cocok! Jawaban tepat.' : 'Belum tepat, cek kartu konsep di atas.'}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {validationError && <ErrorNotice message={validationError} />}

          <MissionNavButtons
            onBack={() => goBack(1)}
            onNext={handleCheckMatch}
            nextLabel="Verifikasi & Masuk ke Lab Maya"
          />
        </div>
      </div>
    );
  }

  // Misi 3: LAB MAYA 3D
  if (state.currentMission === 3) {
    const handleAddRecord = (rec: LabRecord) => {
      setState((p) => ({
        ...p,
        misi3: {
          ...p.misi3,
          records: [...p.misi3.records, rec],
        },
      }));
    };

    const handleDeleteRecord = (id: string) => {
      soundEngine.playClick();
      setState((p) => ({
        ...p,
        misi3: {
          ...p.misi3,
          records: p.misi3.records.filter((r) => r.id !== id),
        },
      }));
    };

    const handleNext = () => {
      if (
        !state.misi3.variabelBebas.trim() ||
        !state.misi3.variabelTerikat.trim() ||
        !state.misi3.variabelKontrol.trim()
      ) {
        showError('Isi terlebih dahulu identifikasi Variabel Bebas, Terikat, dan Kontrol.');
        return;
      }
      if (state.misi3.records.length < 3) {
        showError('Rekam minimal 3 data percobaan simulasi ke tabel (disarankan mencoba benda beraturan & tak beraturan).');
        return;
      }
      awardBadgeAndAdvance(3, 4, 80);
    };

    return (
      <div className="space-y-6 animate-pop">
        <MascotBubble
          message="Selamat datang di Lab Maya 3D! Uji coba benda beraturan, benda tak beraturan dengan slider celup gelas ukur, dan alat presisi. Jangan lupa rekam minimal 3 data percobaan ke tabel di bawah!"
          hint1="Variabel bebas = hal yang sengaja kamu ubah (ukuran/jenis bahan). Variabel terikat = hasil yang diukur (volume & massa)."
          hint2="Variabel kontrol = hal yang dibuat tetap (misalnya suhu ruang 25 °C dan volume air awal V₀ saat membandingkan benda)."
        />

        <VirtualLabCanvas
          onRecordData={handleAddRecord}
          recordsCount={state.misi3.records.length}
        />

        {/* Identifikasi Variabel & Catatan Lab */}
        <div className="bg-white border border-[#D6E2D9] rounded-2xl p-6 space-y-5">
          <h3 className="text-lg font-bold text-slate-900">
            Lembar Pengamatan Lab Maya (Variabel &amp; Data Simulasi)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="m3-bebas" className="block text-sm font-semibold text-slate-800 mb-1">
                Variabel Bebas (yang diubah) <span className="text-red-600">*</span>
              </label>
              <input
                id="m3-bebas"
                type="text"
                value={state.misi3.variabelBebas}
                onChange={(e) =>
                  setState((p) => ({ ...p, misi3: { ...p.misi3, variabelBebas: e.target.value } }))
                }
                placeholder="Misal: Ukuran panjang & jenis bahan"
                className="w-full px-3 py-2 rounded-xl border border-[#D6E2D9] text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
            <div>
              <label htmlFor="m3-terikat" className="block text-sm font-semibold text-slate-800 mb-1">
                Variabel Terikat (yang diukur) <span className="text-red-600">*</span>
              </label>
              <input
                id="m3-terikat"
                type="text"
                value={state.misi3.variabelTerikat}
                onChange={(e) =>
                  setState((p) => ({ ...p, misi3: { ...p.misi3, variabelTerikat: e.target.value } }))
                }
                placeholder="Misal: Volume (cm³) dan massa (g)"
                className="w-full px-3 py-2 rounded-xl border border-[#D6E2D9] text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
            <div>
              <label htmlFor="m3-kontrol" className="block text-sm font-semibold text-slate-800 mb-1">
                Variabel Kontrol (dibuat tetap) <span className="text-red-600">*</span>
              </label>
              <input
                id="m3-kontrol"
                type="text"
                value={state.misi3.variabelKontrol}
                onChange={(e) =>
                  setState((p) => ({ ...p, misi3: { ...p.misi3, variabelKontrol: e.target.value } }))
                }
                placeholder="Misal: Suhu ruang 25 °C & ketelitian alat"
                className="w-full px-3 py-2 rounded-xl border border-[#D6E2D9] text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          {/* Tabel Data Simulasi */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900">
                Tabel Data Simulasi Percobaan ({state.misi3.records.length} data terekam)
              </h4>
              <span className="text-xs text-slate-500">Data Simulasi · Minimal 3 percobaan</span>
            </div>

            <div className="overflow-x-auto border border-[#D6E2D9] rounded-xl">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead className="bg-[#F4F7F4] text-slate-700 border-b border-[#D6E2D9]">
                  <tr>
                    <th className="py-2.5 px-3">No</th>
                    <th className="py-2.5 px-3">Jenis</th>
                    <th className="py-2.5 px-3">Benda / Spesimen</th>
                    <th className="py-2.5 px-3">Hasil Ukur</th>
                    <th className="py-2.5 px-3 text-right">Volume (cm³)</th>
                    <th className="py-2.5 px-3 text-right">Massa (g)</th>
                    <th className="py-2.5 px-3 text-center">Hapus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6EFE8]">
                  {state.misi3.records.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-6 text-center text-slate-500">
                        Belum ada data. Gunakan Lab Maya di atas lalu klik &ldquo;Rekam Data Percobaan&rdquo;.
                      </td>
                    </tr>
                  ) : (
                    state.misi3.records.map((rec, idx) => (
                      <tr key={rec.id} className="hover:bg-[#FAFDFB]">
                        <td className="py-2 px-3 font-mono-num">{idx + 1}</td>
                        <td className="py-2 px-3 font-medium">{rec.jenis}</td>
                        <td className="py-2 px-3">{rec.namaBenda}</td>
                        <td className="py-2 px-3 font-mono-num text-xs">{rec.dimensiKet}</td>
                        <td className="py-2 px-3 font-mono-num text-right font-semibold text-emerald-800">
                          {rec.volumeCm3.toFixed(2)}
                        </td>
                        <td className="py-2 px-3 font-mono-num text-right font-semibold text-amber-800">
                          {rec.massaGram.toFixed(1)}
                        </td>
                        <td className="py-2 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleDeleteRecord(rec.id)}
                            aria-label={`Hapus data ke-${idx + 1}`}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <label htmlFor="m3-catatan" className="block text-sm font-semibold text-slate-800 mb-1">
              Catatan Pengamatan Selama Simulasi (Opsional)
            </label>
            <textarea
              id="m3-catatan"
              rows={2}
              value={state.misi3.catatanLab}
              onChange={(e) =>
                setState((p) => ({ ...p, misi3: { ...p.misi3, catatanLab: e.target.value } }))
              }
              placeholder="Catat perubahan permukaan meniskus air atau perbandingan massa balok kayu vs kuningan..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6E2D9] text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          {validationError && <ErrorNotice message={validationError} />}

          <MissionNavButtons
            onBack={() => goBack(2)}
            onNext={handleNext}
            nextLabel="Olah Data ke Misi 4"
          />
        </div>
      </div>
    );
  }

  // Misi 4: Olah Data & Grafik Otomatis
  if (state.currentMission === 4) {
    const totalRecords = state.misi3.records.length;
    const avgVol =
      totalRecords > 0
        ? state.misi3.records.reduce((acc, r) => acc + r.volumeCm3, 0) / totalRecords
        : 0;
    const avgMass =
      totalRecords > 0
        ? state.misi3.records.reduce((acc, r) => acc + r.massaGram, 0) / totalRecords
        : 0;

    const handleNext = () => {
      const normalizedConv = state.misi4.konversiJawabCm3.replace(',', '.').trim();
      if (!normalizedConv || Math.abs(parseFloat(normalizedConv) - 0.00025) > 0.00001) {
        showError('Periksa kembali latihan konversi: 250 cm³ = 250 / 1.000.000 m³ = 0,00025 m³.');
        return;
      }
      if (state.misi4.interpretasiPola.trim().length < 12) {
        showError('Tuliskan interpretasi pola grafik dari data percobaanmu (minimal 12 karakter).');
        return;
      }
      awardBadgeAndAdvance(4, 5, 60);
    };

    return (
      <div className="space-y-6 animate-pop">
        <MascotBubble
          message="Sekarang kita olah data simulasi kamu secara matematis! Perhatikan hasil konversi otomatis ke satuan SI (m³ dan kg) serta grafik hubungan Volume dan Massa di bawah ini."
          hint1="Untuk mengonversi cm³ ke m³, ingat 1 m = 100 cm, sehingga 1 m³ = 100 × 100 × 100 = 1.000.000 cm³."
          hint2="Pada bahan yang sama, jika volume benda semakin besar, maka massa benda juga ikut meningkat secara sebanding."
        />

        {/* Ringkasan Konversi SI Otomatis */}
        <div className="bg-white border border-[#D6E2D9] rounded-2xl p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-4 border-b border-[#E6EFE8]">
            <div>
              <div className="text-xs text-slate-500">Jumlah Percobaan Simulasi</div>
              <div className="text-xl font-bold text-slate-900 font-mono-num">{totalRecords} Data</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Rata-rata Volume</div>
              <div className="text-xl font-bold text-emerald-700 font-mono-num">
                {avgVol.toFixed(2)} cm³ ({(avgVol * 1e-6).toExponential(2)} m³)
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Rata-rata Massa</div>
              <div className="text-xl font-bold text-amber-700 font-mono-num">
                {avgMass.toFixed(1)} g ({(avgMass / 1000).toFixed(4)} kg)
              </div>
            </div>
          </div>

          {/* Tabel Konversi SI Otomatis */}
          <div className="overflow-x-auto border border-[#D6E2D9] rounded-xl">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead className="bg-[#F4F7F4] text-slate-700 border-b border-[#D6E2D9]">
                <tr>
                  <th className="py-2 px-3">Benda (Data Simulasi)</th>
                  <th className="py-2 px-3 text-right">V (cm³)</th>
                  <th className="py-2 px-3 text-right">V (SI: m³)</th>
                  <th className="py-2 px-3 text-right">m (g)</th>
                  <th className="py-2 px-3 text-right">m (SI: kg)</th>
                  <th className="py-2 px-3 text-right">ρ = m/V (g/cm³)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6EFE8]">
                {state.misi3.records.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2 px-3 font-medium">{r.namaBenda}</td>
                    <td className="py-2 px-3 text-right font-mono-num">{r.volumeCm3.toFixed(2)}</td>
                    <td className="py-2 px-3 text-right font-mono-num">{r.volumeM3.toExponential(2)}</td>
                    <td className="py-2 px-3 text-right font-mono-num">{r.massaGram.toFixed(1)}</td>
                    <td className="py-2 px-3 text-right font-mono-num">{r.massaKg.toFixed(4)}</td>
                    <td className="py-2 px-3 text-right font-mono-num font-bold text-emerald-800">
                      {r.massaJenisGCm3.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <DataChartCanvas
            records={state.misi3.records}
            onCanvasReady={(c) => {
              chartCanvasRef.current = c;
            }}
          />

          {/* Latihan Konversi & Interpretasi */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div>
              <label htmlFor="m4-conv" className="block text-sm font-semibold text-slate-800 mb-1">
                Uji Konversi Satuan SI: 250 cm³ = ....... m³ <span className="text-red-600">*</span>
              </label>
              <input
                id="m4-conv"
                type="text"
                value={state.misi4.konversiJawabCm3}
                onChange={(e) =>
                  setState((p) => ({ ...p, misi4: { ...p.misi4, konversiJawabCm3: e.target.value } }))
                }
                placeholder="Ketik angka desimal, misal: 0.00025"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6E2D9] text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label htmlFor="m4-pola" className="block text-sm font-semibold text-slate-800 mb-1">
                Interpretasi Pola Grafik &amp; Data <span className="text-red-600">*</span>
              </label>
              <textarea
                id="m4-pola"
                rows={3}
                value={state.misi4.interpretasiPola}
                onChange={(e) =>
                  setState((p) => ({ ...p, misi4: { ...p.misi4, interpretasiPola: e.target.value } }))
                }
                placeholder="Jelaskan hubungan antara bertambahnya volume dengan massa benda, serta perbandingan logam vs kayu..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6E2D9] text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          {validationError && <ErrorNotice message={validationError} />}

          <MissionNavButtons
            onBack={() => goBack(3)}
            onNext={handleNext}
            nextLabel="Lanjut ke Misi 5 (Rekayasa STEM)"
          />
        </div>
      </div>
    );
  }

  // Misi 5: Rancang Solusi (STEM)
  if (state.currentMission === 5) {
    const handleNext = () => {
      if (!state.misi5.alatPilihan) {
        showError('Pilih kombinasi alat ukur paling tepat untuk tantangan desain ini.');
        return;
      }
      if (state.misi5.rancanganLangkah.trim().length < 10) {
        showError('Tuliskan rancangan langkah kerja pengukuranmu.');
        return;
      }
      if (state.misi5.alasanIlmiah.trim().length < 10 || state.misi5.prediksiHasil.trim().length < 6) {
        showError('Lengkapi alasan ilmiah pemilihan alat dan prediksi hasil pengukuran.');
        return;
      }
      awardBadgeAndAdvance(5, 6, 60);
    };

    return (
      <div className="space-y-6 animate-pop">
        <MascotBubble
          message="Waktunya tantangan Rekayasa STEM! Pengrajin suvenir Jember ingin mengirimkan paket berisi hiasan batu Pantai Papuma (tak beraturan) dan kotak kayu ukir (beraturan) sekaligus memastikan ketebalan kawat pengikatnya presisi."
          hint1="Gunakan alat sesuai objek: benda tipis butuh ketelitian 0,01 mm, kotak beraturan diukur panjang sisinya, dan batu hias diukur dengan pemindahan air."
        />

        <div className="bg-white border border-[#D6E2D9] rounded-2xl p-6 space-y-5">
          <div>
            <div className="text-xs font-medium text-emerald-800 mb-1">
              Misi 5 · Tantangan Rekayasa STEM · TP 2, TP 4, TP 5
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Rancang Sistem Pengukuran Kontrol Kualitas Paket Suvenir Jember
            </h2>
            <p className="text-sm text-slate-700 mt-1">
              Paket terdiri dari: (1) Kotak kayu jati, (2) Batu hias Pantai Papuma berbentuk tak beraturan, dan (3) Kawat tembaga pengikat berdiameter sekitar 1,25 mm. Susun rancangan pengukuranmu!
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="m5-alat" className="block text-sm font-semibold text-slate-800 mb-1">
                1. Kombinasi Alat Ukur Paling Tepat <span className="text-red-600">*</span>
              </label>
              <select
                id="m5-alat"
                value={state.misi5.alatPilihan}
                onChange={(e) =>
                  setState((p) => ({ ...p, misi5: { ...p.misi5, alatPilihan: e.target.value } }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6E2D9] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                <option value="">-- Pilih paket alat ukur --</option>
                <option value="Mistar + Gelas Ukur + Mikrometer Sekrup + Neraca Digital">
                  Mistar (kotak) + Gelas Ukur (batu) + Mikrometer Sekrup (kawat) + Neraca Digital (massa total)
                </option>
                <option value="Jengkal Tangan + Stopwatch + Termometer">
                  Jengkal Tangan + Stopwatch + Termometer
                </option>
                <option value="Mistar Plastik saja untuk ketiga benda">
                  Mistar Plastik saja untuk ketiga benda
                </option>
              </select>
            </div>

            <div>
              <label htmlFor="m5-langkah" className="block text-sm font-semibold text-slate-800 mb-1">
                2. Rancangan Langkah Kerja Pengukuran <span className="text-red-600">*</span>
              </label>
              <textarea
                id="m5-langkah"
                rows={3}
                value={state.misi5.rancanganLangkah}
                onChange={(e) =>
                  setState((p) => ({ ...p, misi5: { ...p.misi5, rancanganLangkah: e.target.value } }))
                }
                placeholder="Urutkan langkah mengukur kotak kayu, batu tak beraturan, kawat tipis, hingga menimbang massa total paket..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6E2D9] text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="m5-alasan" className="block text-sm font-semibold text-slate-800 mb-1">
                  3. Alasan Ilmiah Pemilihan Alat <span className="text-red-600">*</span>
                </label>
                <textarea
                  id="m5-alasan"
                  rows={3}
                  value={state.misi5.alasanIlmiah}
                  onChange={(e) =>
                    setState((p) => ({ ...p, misi5: { ...p.misi5, alasanIlmiah: e.target.value } }))
                  }
                  placeholder="Jelaskan mengapa kawat butuh mikrometer sekrup dan batu butuh gelas ukur..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6E2D9] text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label htmlFor="m5-prediksi" className="block text-sm font-semibold text-slate-800 mb-1">
                  4. Prediksi Hasil &amp; Manfaat bagi Pengrajin <span className="text-red-600">*</span>
                </label>
                <textarea
                  id="m5-prediksi"
                  rows={3}
                  value={state.misi5.prediksiHasil}
                  onChange={(e) =>
                    setState((p) => ({ ...p, misi5: { ...p.misi5, prediksiHasil: e.target.value } }))
                  }
                  placeholder="Prediksikan keakuratan ukuran kemasan dan kesesuaian ongkos kirim massa paket..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6E2D9] text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            </div>
          </div>

          {validationError && <ErrorNotice message={validationError} />}

          <MissionNavButtons
            onBack={() => goBack(4)}
            onNext={handleNext}
            nextLabel="Lanjut ke Misi 6 (Simpulan)"
          />
        </div>
      </div>
    );
  }

  // Misi 6: Simpulkan & Refleksi
  if (state.currentMission === 6) {
    const handleNext = () => {
      if (
        state.misi6.kesimpulanHipotesis.trim().length < 12 ||
        state.misi6.kaitanSehariHari.trim().length < 10 ||
        state.misi6.refleksiDiri.trim().length < 8
      ) {
        showError('Lengkapi simpulan hipotesis, kaitan sehari-hari, dan refleksi diri sebelum menuju evaluasi.');
        return;
      }
      awardBadgeAndAdvance(6, 7, 50);
    };

    return (
      <div className="space-y-6 animate-pop">
        <MascotBubble
          message="Hebat! Sekarang bandingkan dugaan awalmu di Misi 1 dengan hasil percobaan Lab Maya yang sudah kamu lakukan, lalu kaitkan dengan kehidupan di sekitar kita."
        />

        <div className="bg-white border border-[#D6E2D9] rounded-2xl p-6 space-y-5">
          <div className="p-4 rounded-xl bg-[#F4F7F4] border border-[#D6E2D9]">
            <div className="text-xs font-semibold text-slate-500 mb-1">Pengingat Dugaan Awalmu (Misi 1):</div>
            <p className="text-sm text-slate-800 italic">&ldquo;{state.misi1.dugaanAwal || '-'}&rdquo;</p>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="m6-simpulan" className="block text-sm font-semibold text-slate-800 mb-1">
                1. Simpulan terhadap Hipotesis Awal <span className="text-red-600">*</span>
              </label>
              <textarea
                id="m6-simpulan"
                rows={3}
                value={state.misi6.kesimpulanHipotesis}
                onChange={(e) =>
                  setState((p) => ({ ...p, misi6: { ...p.misi6, kesimpulanHipotesis: e.target.value } }))
                }
                placeholder="Apakah dugaan awalmu terbukti? Jelaskan cara mengukur benda beraturan vs tak beraturan serta pentingnya satuan baku..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6E2D9] text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label htmlFor="m6-kaitan" className="block text-sm font-semibold text-slate-800 mb-1">
                2. Kaitan dengan Kehidupan Sehari-hari / Budaya Lokal <span className="text-red-600">*</span>
              </label>
              <textarea
                id="m6-kaitan"
                rows={3}
                value={state.misi6.kaitanSehariHari}
                onChange={(e) =>
                  setState((p) => ({ ...p, misi6: { ...p.misi6, kaitanSehariHari: e.target.value } }))
                }
                placeholder="Contoh: Menimbang beras/kopi di pasar dengan neraca digital, mengukur tinggi pertumbuhan tanaman cabai, atau menakar air resep..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6E2D9] text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label htmlFor="m6-refleksi" className="block text-sm font-semibold text-slate-800 mb-1">
                3. Refleksi Diri: Hal paling menarik yang kamu pelajari &amp; bagian yang masih ingin dilatih <span className="text-red-600">*</span>
              </label>
              <textarea
                id="m6-refleksi"
                rows={2}
                value={state.misi6.refleksiDiri}
                onChange={(e) =>
                  setState((p) => ({ ...p, misi6: { ...p.misi6, refleksiDiri: e.target.value } }))
                }
                placeholder="Tuliskan perasaan dan pengalaman belajarmu selama menjalankan Lab Maya..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D6E2D9] text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          {validationError && <ErrorNotice message={validationError} />}

          <MissionNavButtons
            onBack={() => goBack(5)}
            onNext={handleNext}
            nextLabel="Masuk ke Evaluasi Akhir (Misi 7)"
          />
        </div>
      </div>
    );
  }

  // Misi 7: Evaluasi Akhir (5 Soal dengan Skor & Penjelasan)
  if (state.currentMission === 7) {
    const handleSubmitEval = () => {
      const unanswered = CONFIG_GURU.evaluasiSoal.some((q) => state.misi7.answers[q.id] === undefined);
      if (unanswered) {
        showError('Jawab seluruh 5 soal evaluasi terlebih dahulu sebelum memeriksa skor.');
        return;
      }

      let correctCount = 0;
      CONFIG_GURU.evaluasiSoal.forEach((q) => {
        if (state.misi7.answers[q.id] === q.correctIndex) correctCount += 1;
      });
      const finalScore = Math.round((correctCount / CONFIG_GURU.evaluasiSoal.length) * 100);

      soundEngine.playSuccess();
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3500);

      const evalBadge = CONFIG_GURU.misiAlur[7].badgeName;
      setState((p) => {
        const hasEvalBadge = p.badges.includes(evalBadge);
        return {
          ...p,
          misi7: { ...p.misi7, submitted: true, score: finalScore },
          points: !hasEvalBadge ? p.points + finalScore : p.points,
          badges: !hasEvalBadge ? [...p.badges, evalBadge] : p.badges,
        };
      });
    };

    const handleToSummary = () => {
      if (!state.misi7.submitted) {
        showError('Klik tombol "Periksa Jawaban & Hitung Skor" terlebih dahulu.');
        return;
      }
      awardBadgeAndAdvance(7, 8, 40);
    };

    return (
      <div className="space-y-6 animate-pop">
        <MascotBubble
          message="Inilah Uji Ketuntasan Detektif Sains! Baca setiap kasus dengan teliti. Kamu dapat membuka petunjuk bertingkat sebelum menjawab, dan setelah dikumpulkan akan muncul penjelasan lengkap setiap nomor."
        />

        <div className="space-y-4">
          {CONFIG_GURU.evaluasiSoal.map((q, qIdx) => (
            <EvalQuestionCard
              key={q.id}
              index={qIdx}
              question={q}
              selectedOption={state.misi7.answers[q.id]}
              submitted={state.misi7.submitted}
              onSelect={(optIdx) => {
                if (state.misi7.submitted) return;
                soundEngine.playClick();
                setState((p) => ({
                  ...p,
                  misi7: { ...p.misi7, answers: { ...p.misi7.answers, [q.id]: optIdx } },
                }));
              }}
            />
          ))}
        </div>

        {state.misi7.submitted && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-semibold text-emerald-800">Hasil Uji Ketuntasan Detektif</div>
              <div className="text-2xl font-bold text-emerald-950 font-mono-num">
                Skor Akhir: {state.misi7.score} / 100
              </div>
              <p className="text-sm text-emerald-900 mt-0.5">
                {state.misi7.score >= 80
                  ? 'Luar biasa! Kamu sudah menguasai konsep besaran, satuan SI, dan pengukuran benda beraturan maupun tak beraturan.'
                  : 'Bagus! Pelajari penjelasan pada soal yang masih keliru di atas untuk memperkuat pemahamanmu.'}
              </p>
            </div>
            {showConfetti && (
              <div className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-800">
                <Sparkles className="w-5 h-5 text-amber-600" />
                Misi Selesai!
              </div>
            )}
          </div>
        )}

        {validationError && <ErrorNotice message={validationError} />}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => goBack(6)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#D6E2D9] bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Misi 6
          </button>

          <div className="flex flex-wrap items-center gap-3">
            {!state.misi7.submitted ? (
              <button
                type="button"
                onClick={handleSubmitEval}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm shadow-sm cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Periksa Jawaban &amp; Hitung Skor
              </button>
            ) : (
              <button
                type="button"
                onClick={handleToSummary}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm shadow-sm cursor-pointer"
              >
                Lihat Rekap &amp; Unduh LKPD PDF
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Misi 8: Rekap, Lencana & Unduh PDF
  const finalBadges = state.badges.includes(CONFIG_GURU.misiAlur[8].badgeName)
    ? state.badges
    : [...state.badges, CONFIG_GURU.misiAlur[8].badgeName];

  const handleDownloadPdf = () => {
    soundEngine.playSuccess();
    const stateWithFinalBadge: AppState = {
      ...state,
      badges: finalBadges,
    };
    exportLkpdToPdf(stateWithFinalBadge, chartCanvasRef.current);
  };

  return (
    <div className="space-y-6 animate-pop">
      <MascotBubble
        message={`Selamat, Detektif ${state.identity.nama}! Seluruh misi penyelidikan besaran dan pengukuran di ${CONFIG_GURU.sekolah} telah selesai. Unduh laporan LKPD PDF lengkapmu sebagai bukti capaian belajar!`}
      />

      {/* Sertifikat Ringkas & Tombol Unduh PDF */}
      <div className="bg-white border border-[#D6E2D9] rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E6EFE8]">
          <div>
            <div className="text-xs font-medium text-emerald-800 mb-1">
              Rekap Akhir · {CONFIG_GURU.sekolah} · {state.identity.tanggal}
            </div>
            <h2 className="text-2xl font-bold text-slate-900">
              {state.identity.nama} ({state.identity.kelas} · Absen {state.identity.absen})
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Peringkat: <strong className="text-emerald-800">{getLevelTitle(state.points)}</strong> · Total Poin:{' '}
              <strong className="font-mono-num">{state.points}</strong> · Skor Evaluasi:{' '}
              <strong className="font-mono-num">{state.misi7.score}/100</strong>
            </p>
          </div>

          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-sm transition-colors cursor-pointer"
          >
            <Download className="w-5 h-5" />
            Unduh LKPD PDF Lengkap
          </button>
        </div>

        {/* Lencana yang Diraih */}
        <div>
          <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-600" />
            Lencana Detektif Sains yang Diraih ({finalBadges.length} Lencana)
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {finalBadges.map((b) => (
              <div
                key={b}
                className="p-3 rounded-xl border border-amber-200 bg-amber-50/70 flex items-center gap-2 text-xs font-semibold text-amber-950"
              >
                <Award className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{b}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Grafik yang Siap Disematkan ke PDF */}
        <div>
          <h3 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-700" />
            Pratinjau Grafik &amp; Ringkasan Jawaban yang Masuk ke PDF
          </h3>
          <DataChartCanvas
            records={state.misi3.records}
            onCanvasReady={(c) => {
              chartCanvasRef.current = c;
            }}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm pt-2 border-t border-[#E6EFE8]">
          <div>
            <div className="font-semibold text-slate-900">Hipotesis Awal (Misi 1)</div>
            <p className="text-slate-600 mt-0.5">{state.misi1.dugaanAwal}</p>
          </div>
          <div>
            <div className="font-semibold text-slate-900">Simpulan Akhir (Misi 6)</div>
            <p className="text-slate-600 mt-0.5">{state.misi6.kesimpulanHipotesis}</p>
          </div>
          <div>
            <div className="font-semibold text-slate-900">Rancangan Alat Pilihan (Misi 5)</div>
            <p className="text-slate-600 mt-0.5">{state.misi5.alatPilihan}</p>
          </div>
          <div>
            <div className="font-semibold text-slate-900">Total Data Simulasi Terekam (Misi 3)</div>
            <p className="text-slate-600 mt-0.5 font-mono-num">{state.misi3.records.length} percobaan</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => goBack(7)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#D6E2D9] bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Tinjau Evaluasi
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Unduh LKPD_{state.identity.nama.trim().replace(/\s+/g, '_') || 'Siswa'}.pdf
          </button>
        </div>
      </div>
    </div>
  );
};

// Komponen Kartu Soal Evaluasi dengan Petunjuk Bertingkat
const EvalQuestionCard: React.FC<{
  index: number;
  question: (typeof CONFIG_GURU.evaluasiSoal)[number];
  selectedOption: number | undefined;
  submitted: boolean;
  onSelect: (idx: number) => void;
}> = ({ index, question, selectedOption, submitted, onSelect }) => {
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const isCorrect = selectedOption === question.correctIndex;

  return (
    <div className="bg-white border border-[#D6E2D9] rounded-2xl p-5 space-y-3">
      <div className="text-xs font-semibold text-emerald-800">
        Soal {index + 1} · {question.tpTag}
      </div>
      <p className="text-sm sm:text-base font-semibold text-slate-900 leading-relaxed">{question.prompt}</p>

      <div className="space-y-2">
        {question.options.map((opt, optIdx) => {
          const isChosen = selectedOption === optIdx;
          const isRightAns = optIdx === question.correctIndex;
          let optionStyle = 'border-[#D6E2D9] bg-white hover:bg-[#FAFDFB] text-slate-800';
          if (submitted) {
            if (isRightAns) optionStyle = 'border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold';
            else if (isChosen && !isRightAns) optionStyle = 'border-red-500 bg-red-50 text-red-950';
          } else if (isChosen) {
            optionStyle = 'border-emerald-700 bg-emerald-50 text-emerald-950 font-semibold';
          }

          return (
            <button
              key={optIdx}
              type="button"
              disabled={submitted}
              onClick={() => onSelect(optIdx)}
              className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-colors flex items-start gap-3 cursor-pointer disabled:cursor-default ${optionStyle}`}
            >
              <span className="font-mono-num font-bold shrink-0">
                {String.fromCharCode(65 + optIdx)}.
              </span>
              <span>{opt}</span>
            </button>
          );
        })}
      </div>

      {!submitted && (
        <div className="pt-1 space-y-2">
          <div className="flex gap-2">
            {hintLevel < 1 && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playHint();
                  setHintLevel(1);
                }}
                className="text-xs font-semibold text-amber-800 hover:underline cursor-pointer"
              >
                Butuh bantuan? Buka Petunjuk 1
              </button>
            )}
            {hintLevel === 1 && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playHint();
                  setHintLevel(2);
                }}
                className="text-xs font-semibold text-amber-900 hover:underline cursor-pointer"
              >
                Buka Petunjuk 2
              </button>
            )}
          </div>
          {hintLevel >= 1 && (
            <div className="text-xs text-amber-950 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              <strong>Petunjuk 1:</strong> {question.hint1}
            </div>
          )}
          {hintLevel >= 2 && (
            <div className="text-xs text-emerald-950 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
              <strong>Petunjuk 2:</strong> {question.hint2}
            </div>
          )}
        </div>
      )}

      {submitted && (
        <div
          className={`text-xs sm:text-sm rounded-xl px-4 py-3 border ${
            isCorrect
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-amber-50 border-amber-200 text-amber-950'
          }`}
        >
          <strong>{isCorrect ? 'Benar!' : 'Pembahasan:'}</strong> {question.explanation}
        </div>
      )}
    </div>
  );
};

const ErrorNotice: React.FC<{ message: string }> = ({ message }) => (
  <div
    role="alert"
    className="flex items-start gap-2.5 text-sm font-medium text-red-900 bg-red-50 border border-red-200 rounded-xl px-4 py-3"
  >
    <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
    <span>{message}</span>
  </div>
);

const MissionNavButtons: React.FC<{
  onBack: () => void;
  onNext: () => void;
  nextLabel: string;
}> = ({ onBack, onNext, nextLabel }) => (
  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
    <button
      type="button"
      onClick={onBack}
      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#D6E2D9] bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors cursor-pointer"
    >
      <ArrowLeft className="w-4 h-4" />
      Sebelumnya
    </button>
    <button
      type="button"
      onClick={onNext}
      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors shadow-sm cursor-pointer"
    >
      {nextLabel}
      <ArrowRight className="w-4 h-4" />
    </button>
  </div>
);
