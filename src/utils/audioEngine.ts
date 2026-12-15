import { CONFIG_GURU } from '../config/curriculumConfig';

/**
 * Web Audio API & Backsound Engine
 * Memutar lagu latar MP3 yang diunggah pengguna secara looping mulai Misi 1 hingga selesai,
 * dengan fallback Web Audio jika dibutuhkan, serta efek suara interaktif lembut.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted = false;
  private isPlayingBgm = false;
  private bgmTimer: number | null = null;
  private stepIndex = 0;
  private bgmAudio: HTMLAudioElement | null = null;
  private customAudioUrl: string | null = null;

  // Tangga nada cadangan jika berkas audio gagal dimuat
  private readonly melodyNotes = [
    523.25, 659.25, 783.99, 659.25,
    587.33, 659.25, 880.0, 783.99,
    523.25, 659.25, 783.99, 1046.5,
    880.0, 783.99, 659.25, 587.33,
  ];

  private readonly bassNotes = [
    261.63, 261.63, 220.0, 220.0,
    174.61, 174.61, 196.0, 196.0,
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private ensureBgmAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.bgmAudio) {
      this.bgmAudio = new Audio(CONFIG_GURU.backsoundUrl);
      this.bgmAudio.loop = true;
      this.bgmAudio.volume = 0.42;
      this.bgmAudio.preload = 'auto';
    }
    return this.bgmAudio;
  }

  public startBackgroundMusic(): void {
    if (this.isMuted) return;

    const audio = this.ensureBgmAudio();
    if (audio) {
      audio.loop = true;
      audio.volume = 0.42;
      if (audio.paused) {
        audio
          .play()
          .then(() => {
            this.isPlayingBgm = true;
          })
          .catch(() => {
            this.startFallbackSynth();
          });
      } else {
        this.isPlayingBgm = true;
      }
      return;
    }

    this.startFallbackSynth();
  }

  private startFallbackSynth(): void {
    if (this.isPlayingBgm || this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.isPlayingBgm = true;
    const playStep = () => {
      if (!this.isPlayingBgm || this.isMuted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const freq = this.melodyNotes[this.stepIndex % this.melodyNotes.length];
      this.triggerSoftTone(freq, now, 0.38, 0.045, 'triangle');
      if (this.stepIndex % 2 === 0) {
        const bassFreq = this.bassNotes[Math.floor(this.stepIndex / 2) % this.bassNotes.length];
        this.triggerSoftTone(bassFreq, now, 0.72, 0.03, 'sine');
      }
      this.stepIndex = (this.stepIndex + 1) % 32;
    };

    playStep();
    this.bgmTimer = window.setInterval(playStep, 480);
  }

  public stopBackgroundMusic(): void {
    this.isPlayingBgm = false;
    if (this.bgmTimer !== null) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (this.bgmAudio) {
      this.bgmAudio.pause();
    }
  }

  public resetMusicPosition(): void {
    this.stopBackgroundMusic();
    if (this.bgmAudio) {
      this.bgmAudio.currentTime = 0;
    }
  }

  public setMuted(muted: boolean, shouldResume = true): void {
    this.isMuted = muted;
    if (muted) {
      this.stopBackgroundMusic();
    } else if (shouldResume) {
      this.startBackgroundMusic();
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public getPlayingState(): boolean {
    return this.isPlayingBgm;
  }

  public setCustomAudioFile(file: File): string {
    this.stopBackgroundMusic();
    if (this.customAudioUrl) {
      URL.revokeObjectURL(this.customAudioUrl);
    }
    this.customAudioUrl = URL.createObjectURL(file);
    this.bgmAudio = new Audio(this.customAudioUrl);
    this.bgmAudio.loop = true;
    this.bgmAudio.volume = 0.42;
    if (!this.isMuted) {
      this.bgmAudio.play().catch(() => {});
      this.isPlayingBgm = true;
    }
    return file.name;
  }

  public clearCustomAudio(): void {
    this.stopBackgroundMusic();
    if (this.customAudioUrl) {
      URL.revokeObjectURL(this.customAudioUrl);
      this.customAudioUrl = null;
    }
    this.bgmAudio = null;
    if (!this.isMuted) {
      this.startBackgroundMusic();
    }
  }

  private triggerSoftTone(
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    type: OscillatorType
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  public playClick(): void {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.triggerSoftTone(587.33, ctx.currentTime, 0.09, 0.05, 'sine');
  }

  public playRecord(): void {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.triggerSoftTone(523.25, t, 0.14, 0.07, 'triangle');
    this.triggerSoftTone(783.99, t + 0.08, 0.2, 0.08, 'triangle');
  }

  public playSuccess(): void {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.triggerSoftTone(523.25, t, 0.15, 0.07, 'triangle');
    this.triggerSoftTone(659.25, t + 0.09, 0.15, 0.07, 'triangle');
    this.triggerSoftTone(783.99, t + 0.18, 0.25, 0.09, 'triangle');
  }

  public playHint(): void {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.triggerSoftTone(440, t, 0.14, 0.06, 'sine');
    this.triggerSoftTone(523.25, t + 0.1, 0.18, 0.06, 'sine');
  }
}

export const soundEngine = new SoundEngine();
