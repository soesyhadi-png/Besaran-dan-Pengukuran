import React from 'react';
import { CONFIG_GURU } from '../config/curriculumConfig';
import { downloadStandaloneHtml } from '../utils/standaloneHtmlBuilder';
import { X, Download, BookOpen, CheckSquare, FlaskConical } from 'lucide-react';

interface TeacherGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export const TeacherGuideModal: React.FC<TeacherGuideModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-modal-title"
    >
      <div className="bg-white border border-[#D6E2D9] rounded-2xl max-w-3xl w-full max-h-[88vh] flex flex-col shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#D6E2D9] bg-[#F4F7F4]">
          <div>
            <h2 id="teacher-modal-title" className="text-lg font-bold text-slate-900">
              Panduan Guru, Desain Ilmiah (Langkah 0) &amp; Checklist Kualitas
            </h2>
            <p className="text-xs text-slate-600">
              {CONFIG_GURU.sekolah} · {CONFIG_GURU.jenjang} · {CONFIG_GURU.durasi}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan guru"
            className="p-2 rounded-xl text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6 text-sm text-slate-700">
          {/* Langkah 0 */}
          <section className="space-y-3">
            <h3 className="text-base font-bold text-emerald-900 flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-emerald-700" />
              Langkah 0: Desain Ilmiah &amp; Pedagogis
            </h3>
            <div className="space-y-2">
              <h4 className="font-semibold text-slate-900">1. Peta Konsep Inti</h4>
              <ul className="list-disc pl-5 space-y-1">
                {CONFIG_GURU.langkah0.petaKonsep.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-slate-900">2. Miskonsepsi Umum Siswa SMP Kelas 7 yang Dicegah</h4>
              <ul className="list-disc pl-5 space-y-1">
                {CONFIG_GURU.langkah0.miskonsepsiUmum.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-slate-900">3. Model Ilmiah &amp; Matematis Lab Maya</h4>
              <ul className="list-disc pl-5 space-y-1 font-mono-num text-xs sm:text-sm">
                {CONFIG_GURU.langkah0.modelIlmiah.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-1">
              <h4 className="font-semibold text-slate-900">4. Pemilihan Lab Maya</h4>
              <p>{CONFIG_GURU.langkah0.alasanLabMaya}</p>
            </div>
          </section>

          <hr className="border-[#E2E8F0]" />

          {/* Checklist Kualitas */}
          <section className="space-y-2">
            <h3 className="text-base font-bold text-emerald-900 flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-emerald-700" />
              Checklist Kualitas Ilmiah &amp; Teknis
            </h3>
            <ul className="space-y-1.5 text-sm">
              <li>[x] Konsep, rumus SI, NST alat ukur, dan konversi pangkat sesuai Kurikulum Merdeka SMP Kelas 7.</li>
              <li>[x] Arah perubahan slider realistis (memperbesar dimensi/celup menaikkan volume dan meniskus secara proporsional).</li>
              <li>[x] Asumsi simulasi dan label &ldquo;Data Simulasi&rdquo; ditampilkan jelas kepada siswa.</li>
              <li>[x] Setiap misi memiliki isian wajib terkait 5 Tujuan Pembelajaran.</li>
              <li>[x] Seluruh jawaban, tabel data simulasi, dan grafik kanvas terekam di localStorage dan tercetak rapi ke PDF.</li>
              <li>[x] Responsif di layar HP kecil, ukuran font dapat diperbesar, dan musik latar tersedia otomatis + unggah lagu pribadi.</li>
            </ul>
          </section>

          <hr className="border-[#E2E8F0]" />

          {/* Panduan Guru & Rujukan */}
          <section className="space-y-3">
            <h3 className="text-base font-bold text-emerald-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-emerald-700" />
              Panduan Singkat Guru &amp; Sumber Rujukan
            </h3>
            <p>
              <strong>Mengedit Konten &amp; Parameter:</strong> Seluruh teks tujuan pembelajaran, massa jenis bahan, spesimen lokal Jember, soal evaluasi, dan rujukan berada di satu objek terpusat{' '}
              <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs">CONFIG_GURU</code> pada berkas{' '}
              <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs">src/config/curriculumConfig.ts</code>.
            </p>
            <p>
              <strong>Musik Latar Pribadi:</strong> Gunakan tombol <em>Unggah Lagu</em> di bilah kontrol atas untuk memutar berkas MP3/WAV pilihan Ibu/Bapak guru mulai misi awal hingga selesai. Jika belum mengunggah, musik kalimba lembut bawaan akan diputar otomatis.
            </p>
            <div>
              <h4 className="font-semibold text-slate-900 mb-1">Fakta Sains / Sumber Rujukan:</h4>
              <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-600">
                {CONFIG_GURU.rujukan.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        <div className="px-6 py-4 border-t border-[#D6E2D9] bg-[#F4F7F4] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={downloadStandaloneHtml}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#D6E2D9] hover:bg-emerald-50 text-emerald-900 text-sm font-semibold transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Unduh Versi 1-File HTML Mandiri (.html)
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
