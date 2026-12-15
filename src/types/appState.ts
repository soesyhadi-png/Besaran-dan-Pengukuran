export interface StudentIdentity {
  nama: string;
  kelas: string;
  absen: string;
  tanggal: string;
}

export interface LabRecord {
  id: string;
  jenis: 'Beraturan' | 'Tak Beraturan';
  namaBenda: string;
  dimensiKet: string; // mis. "p=4.0 cm, l=3.0 cm, t=2.0 cm" atau "V0=80 mL, V1=115 mL"
  volumeCm3: number;
  volumeM3: number;
  massaGram: number;
  massaKg: number;
  massaJenisGCm3: number;
  waktuCatat: string;
}

export interface AppState {
  currentMission: number;
  unlockedMission: number;
  started: boolean;
  identity: StudentIdentity;
  // Misi 1
  misi1: {
    pertanyaanSiswa: string;
    dugaanAwal: string;
  };
  // Misi 2
  misi2: {
    matchAnswers: Record<string, string>; // besaranId -> tool/unit answer
    miniQuizDone: boolean;
    vernierPracticeValue: number;
  };
  // Misi 3
  misi3: {
    variabelBebas: string;
    variabelTerikat: string;
    variabelKontrol: string;
    catatanLab: string;
    records: LabRecord[];
  };
  // Misi 4
  misi4: {
    interpretasiPola: string;
    konversiJawabCm3: string;
  };
  // Misi 5
  misi5: {
    alatPilihan: string;
    rancanganLangkah: string;
    alasanIlmiah: string;
    prediksiHasil: string;
  };
  // Misi 6
  misi6: {
    kesimpulanHipotesis: string;
    kaitanSehariHari: string;
    refleksiDiri: string;
  };
  // Misi 7
  misi7: {
    answers: Record<string, number>;
    submitted: boolean;
    score: number;
  };
  points: number;
  badges: string[];
}

export function getTodayIndonesianDate(): string {
  try {
    return new Date().toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function createInitialState(): AppState {
  return {
    currentMission: 0,
    unlockedMission: 0,
    started: false,
    identity: {
      nama: '',
      kelas: 'VII A',
      absen: '',
      tanggal: getTodayIndonesianDate(),
    },
    misi1: {
      pertanyaanSiswa: '',
      dugaanAwal: '',
    },
    misi2: {
      matchAnswers: {},
      miniQuizDone: false,
      vernierPracticeValue: 2.36,
    },
    misi3: {
      variabelBebas: '',
      variabelTerikat: '',
      variabelKontrol: '',
      catatanLab: '',
      records: [],
    },
    misi4: {
      interpretasiPola: '',
      konversiJawabCm3: '',
    },
    misi5: {
      alatPilihan: '',
      rancanganLangkah: '',
      alasanIlmiah: '',
      prediksiHasil: '',
    },
    misi6: {
      kesimpulanHipotesis: '',
      kaitanSehariHari: '',
      refleksiDiri: '',
    },
    misi7: {
      answers: {},
      submitted: false,
      score: 0,
    },
    points: 0,
    badges: [],
  };
}
