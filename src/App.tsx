/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { CONFIG_GURU } from './config/curriculumConfig';
import { AppState, createInitialState } from './types/appState';
import { Missions } from './components/Missions';
import { TeacherGuideModal } from './components/TeacherGuideModal';
import { soundEngine } from './utils/audioEngine';
import { getLevelTitle } from './utils/pdfExporter';
import {
  Volume2,
  VolumeX,
  RotateCcw,
  Upload,
  Type,
  Check,
  Music,
} from 'lucide-react';

const STORAGE_KEY = 'detektif_sains_smpn10_jember_v1';

function loadSavedState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const base = createInitialState();
    return {
      ...base,
      ...parsed,
      identity: { ...base.identity, ...(parsed.identity || {}) },
      misi1: { ...base.misi1, ...(parsed.misi1 || {}) },
      misi2: { ...base.misi2, ...(parsed.misi2 || {}) },
      misi3: { ...base.misi3, ...(parsed.misi3 || {}) },
      misi4: { ...base.misi4, ...(parsed.misi4 || {}) },
      misi5: { ...base.misi5, ...(parsed.misi5 || {}) },
      misi6: { ...base.misi6, ...(parsed.misi6 || {}) },
      misi7: { ...base.misi7, ...(parsed.misi7 || {}) },
    };
  } catch {
    return createInitialState();
  }
}

export default function App() {
  const [state, setState] = useState<AppState>(loadSavedState);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [customSongName, setCustomSongName] = useState<string | null>(null);
  const [largeFont, setLargeFont] = useState<boolean>(false);
  const [showTeacherModal, setShowTeacherModal] = useState<boolean>(false);
  const [showResetConfirm, setShowResetConfirm] = useState<boolean>(false);

  const chartCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);

  // Simpan otomatis ke localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Abaikan jika penyimpanan penuh atau mode privat
    }
  }, [state]);

  // Mulai backsound otomatis mulai Misi 1 hingga selesai jika belum berputar
  useEffect(() => {
    if (state.unlockedMission >= 1 && !isMuted && !soundEngine.getPlayingState()) {
      const unlockAudio = () => {
        if (!soundEngine.getMuted()) {
          soundEngine.startBackgroundMusic();
        }
        window.removeEventListener('pointerdown', unlockAudio);
      };
      window.addEventListener('pointerdown', unlockAudio, { once: true });
      return () => window.removeEventListener('pointerdown', unlockAudio);
    }
  }, [state.unlockedMission, isMuted]);

  const handleStartMission0 = () => {
    setState((p) => ({ ...p, started: true }));
    if (!isMuted) {
      soundEngine.startBackgroundMusic();
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    soundEngine.setMuted(nextMuted, state.unlockedMission >= 1);
  };

  const handleUploadAudio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const name = soundEngine.setCustomAudioFile(file);
    setCustomSongName(name);
    if (isMuted) {
      setIsMuted(false);
      soundEngine.setMuted(false);
    }
  };

  const handleResetAll = () => {
    soundEngine.resetMusicPosition();
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Abaikan
    }
    setState(createInitialState());
    setShowResetConfirm(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpMission = (idx: number) => {
    if (idx <= state.unlockedMission) {
      soundEngine.playClick();
      setState((p) => ({ ...p, currentMission: idx }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const progressPercent = Math.round((state.unlockedMission / (CONFIG_GURU.misiAlur.length - 1)) * 100);

  return (
    <div className={`min-h-screen flex flex-col bg-[#F4F7F4] text-slate-900 ${largeFont ? 'text-[17px]' : ''}`}>
      {/* Top Bar Contract: 3 Zones separated by gap-8 */}
      <header className="bg-white border-b border-[#D6E2D9] sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Title (single line) */}
          <button
            type="button"
            onClick={() => handleJumpMission(0)}
            className="font-display font-bold text-base sm:text-lg tracking-tight text-emerald-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Detektif Sains IPA
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600" aria-label="Navigasi Utama">
            <button
              type="button"
              onClick={() => handleJumpMission(state.unlockedMission)}
              className="hover:text-emerald-800 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Misi Aktif
            </button>
            <button
              type="button"
              onClick={() => handleJumpMission(Math.min(3, state.unlockedMission))}
              className="hover:text-emerald-800 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Lab Maya
            </button>
            <button
              type="button"
              onClick={() => handleJumpMission(Math.min(8, state.unlockedMission))}
              className="hover:text-emerald-800 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Rekap PDF
            </button>
            <button
              type="button"
              onClick={() => setShowTeacherModal(true)}
              className="hover:text-emerald-800 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Panduan Guru
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setShowTeacherModal(true)}
              className="px-4 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Info Kurikulum
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Control & Mission Stepper Toolbar */}
      <div className="bg-white/80 border-b border-[#E2ECE5]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 space-y-3">
          {/* Baris Status & Utilitas Aksesibilitas */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span className="font-semibold text-slate-900">{CONFIG_GURU.sekolah}</span>
              <span aria-hidden="true">·</span>
              <span>{getLevelTitle(state.points)}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num font-bold text-emerald-800">{state.points} poin</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">Progres {progressPercent}%</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={isMuted ? 'Aktifkan musik latar' : 'Bisukan musik latar'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D6E2D9] bg-white hover:bg-emerald-50 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5 text-slate-500" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-700" />}
                {isMuted ? 'Musik: Mati' : 'Musik: Aktif'}
              </button>

              <input
                ref={audioInputRef}
                type="file"
                accept="audio/*"
                onChange={handleUploadAudio}
                className="hidden"
                aria-label="Unggah lagu latar pribadi"
              />
              <button
                type="button"
                onClick={() => audioInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D6E2D9] bg-white hover:bg-emerald-50 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
                title={customSongName ? `Lagu aktif: ${customSongName}` : 'Ganti musik latar dengan lagu pilihanmu'}
              >
                {customSongName ? <Music className="w-3.5 h-3.5 text-emerald-700" /> : <Upload className="w-3.5 h-3.5 text-slate-600" />}
                {customSongName ? 'Ganti Lagu' : 'Unggah Lagu'}
              </button>

              <button
                type="button"
                onClick={() => setLargeFont((v) => !v)}
                aria-pressed={largeFont}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#D6E2D9] bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Type className="w-3.5 h-3.5" />
                {largeFont ? 'Teks Normal' : 'Perbesar Teks'}
              </button>

              <button
                type="button"
                onClick={() => setShowResetConfirm(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#D6E2D9] bg-white hover:bg-red-50 hover:text-red-800 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Mulai Ulang
              </button>
            </div>
          </div>

          {/* Bilah Progres Visual */}
          <div className="w-full h-2 bg-[#E2ECE5] rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${Math.max(6, progressPercent)}%` }}
            />
          </div>

          {/* Peta Misi / Stepper */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1" role="navigation" aria-label="Tahapan Misi">
            {CONFIG_GURU.misiAlur.map((m) => {
              const isCurrent = state.currentMission === m.index;
              const isDone = m.index < state.unlockedMission;
              const isUnlocked = m.index <= state.unlockedMission;
              return (
                <button
                  key={m.index}
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => handleJumpMission(m.index)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    isCurrent
                      ? 'bg-emerald-700 text-white shadow-xs cursor-pointer'
                      : isUnlocked
                      ? 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100 border border-emerald-200 cursor-pointer'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {isDone ? (
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                  ) : (
                    <span className="font-mono-num">{m.index}.</span>
                  )}
                  <span>{m.shortTitle}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Konten Utama Misi */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <Missions
          state={state}
          setState={setState}
          onStartMission0={handleStartMission0}
          chartCanvasRef={chartCanvasRef}
        />
      </main>

      {/* Footer Bersih dengan Rujukan Ilmiah */}
      <footer className="bg-white border-t border-[#D6E2D9] py-5 px-4 sm:px-6 text-xs text-slate-600">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <strong className="text-slate-800">{CONFIG_GURU.sekolah}</strong> · Media Pembelajaran IPA Kelas VII ({CONFIG_GURU.topik})
          </div>
          <div>
            Rujukan: Buku Siswa IPA SMP Kelas VII Kurikulum Merdeka (Kemendikbudristek) · BIPM Sistem Satuan Internasional (SI)
          </div>
        </div>
      </footer>

      {/* Modal Panduan Guru & Langkah 0 */}
      <TeacherGuideModal open={showTeacherModal} onClose={() => setShowTeacherModal(false)} />

      {/* Modal Konfirmasi Mulai Ulang */}
      {showResetConfirm && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div className="bg-white border border-[#D6E2D9] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h2 id="reset-dialog-title" className="text-lg font-bold text-slate-900">
              Mulai Ulang Seluruh Misi?
            </h2>
            <p className="text-sm text-slate-600">
              Semua jawaban, data percobaan Lab Maya, poin, dan lencana yang tersimpan akan dihapus dan kembali ke Misi 0.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-2 rounded-xl border border-[#D6E2D9] bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleResetAll}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-sm font-semibold text-white cursor-pointer"
              >
                Ya, Mulai Ulang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
