import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CONFIG_GURU } from '../config/curriculumConfig';
import { AppState } from '../types/appState';

export function getLevelTitle(points: number): string {
  if (points >= 450) return 'Master Detektif Sains';
  if (points >= 280) return 'Detektif Sains Muda';
  return 'Detektif Sains Pemula';
}

export function exportLkpdToPdf(state: AppState, chartCanvas: HTMLCanvasElement | null): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const maxTextWidth = pageWidth - margin * 2;
  let y = 18;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 18) {
      doc.addPage();
      y = 18;
    }
  };

  const addSectionHeading = (title: string) => {
    ensureSpace(14);
    doc.setFillColor(236, 253, 245);
    doc.setDrawColor(167, 243, 208);
    doc.roundedRect(margin, y, maxTextWidth, 8, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(6, 95, 70);
    doc.text(title, margin + 3, y + 5.5);
    y += 11;
  };

  const addQaPair = (label: string, answer: string) => {
    const cleanAns = (answer || '-').trim() || '-';
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);
    const labelLines = doc.splitTextToSize(label, maxTextWidth);
    ensureSpace(labelLines.length * 4.5 + 8);
    doc.text(labelLines, margin, y);
    y += labelLines.length * 4.5 + 1;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    const ansLines = doc.splitTextToSize(cleanAns, maxTextWidth - 4);
    ensureSpace(ansLines.length * 4.5 + 4);
    doc.text(ansLines, margin + 2, y);
    y += ansLines.length * 4.5 + 4;
  };

  // Header Dokumen
  doc.setFillColor(4, 120, 87);
  doc.rect(0, 0, pageWidth, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('LEMBAR KERJA PESERTA DIDIK (LKPD) DIGITAL', margin, 11);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`${CONFIG_GURU.sekolah} · ${CONFIG_GURU.mataPelajaran} (${CONFIG_GURU.jenjang})`, margin, 17.5);
  doc.text(`Topik: ${CONFIG_GURU.topik}`, margin, 23);
  y = 35;

  // Identitas Siswa
  addSectionHeading('1. Identitas Detektif Sains');
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { fontSize: 9.5, cellPadding: 2.5 },
    headStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42] },
    body: [
      ['Nama Lengkap', state.identity.nama || '-', 'Kelas', state.identity.kelas || '-'],
      ['Nomor Absen', state.identity.absen || '-', 'Tanggal', state.identity.tanggal || '-'],
      ['Pendamping', CONFIG_GURU.maskot.nama, 'Level & Poin', `${getLevelTitle(state.points)} (${state.points} poin)`],
    ],
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

  // Tujuan Pembelajaran
  addSectionHeading('2. Tujuan Pembelajaran');
  CONFIG_GURU.tujuanPembelajaran.forEach((tp, idx) => {
    const lines = doc.splitTextToSize(`${idx + 1}. ${tp}`, maxTextWidth);
    ensureSpace(lines.length * 4.5 + 2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    doc.text(lines, margin, y);
    y += lines.length * 4.2 + 1.5;
  });
  y += 4;

  // Misi 1 & 2
  addSectionHeading('3. Misi 1 & Misi 2: Rumusan Masalah & Pemahaman Konsep');
  addQaPair('Pertanyaan Investigasi Siswa (Misi 1):', state.misi1.pertanyaanSiswa);
  addQaPair('Dugaan Awal / Hipotesis (Misi 1):', state.misi1.dugaanAwal);
  addQaPair(
    'Status Latihan Konsep & Uji Alat (Misi 2):',
    state.misi2.miniQuizDone
      ? `Selesai mencocokkan besaran & satuan SI (Latihan jangka sorong: ${state.misi2.vernierPracticeValue.toFixed(2)} cm).`
      : 'Belum diselesaikan.'
  );

  // Misi 3: Variabel & Tabel Data Simulasi
  addSectionHeading('4. Misi 3: Data Eksperimen Lab Maya (Data Simulasi)');
  addQaPair('Variabel Bebas:', state.misi3.variabelBebas);
  addQaPair('Variabel Terikat:', state.misi3.variabelTerikat);
  addQaPair('Variabel Kontrol:', state.misi3.variabelKontrol);
  addQaPair('Catatan Pengamatan Lab:', state.misi3.catatanLab);

  ensureSpace(24);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(180, 83, 9);
  doc.text('Tabel Data Pengukuran (Label: Data Simulasi Lab Maya)', margin, y);
  y += 4;

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'striped',
    styles: { fontSize: 8.5, cellPadding: 2 },
    headStyles: { fillColor: [4, 120, 87], textColor: [255, 255, 255] },
    head: [['No', 'Jenis', 'Nama Benda / Spesimen', 'Keterangan Ukur', 'Volume (cm³)', 'Volume (m³)', 'Massa (g)', 'Massa Jenis (g/cm³)']],
    body:
      state.misi3.records.length > 0
        ? state.misi3.records.map((r, i) => [
            String(i + 1),
            r.jenis,
            r.namaBenda,
            r.dimensiKet,
            r.volumeCm3.toFixed(2),
            r.volumeM3.toExponential(2),
            r.massaGram.toFixed(1),
            r.massaJenisGCm3.toFixed(2),
          ])
        : [['-', '-', 'Belum ada data percobaan terekam', '-', '-', '-', '-', '-']],
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

  // Misi 4: Grafik & Olah Data
  addSectionHeading('5. Misi 4: Olah Data & Grafik Hasil Pengukuran');
  if (chartCanvas) {
    try {
      const imgData = chartCanvas.toDataURL('image/png');
      const imgW = maxTextWidth;
      const imgH = (chartCanvas.height / chartCanvas.width) * imgW;
      ensureSpace(imgH + 8);
      doc.addImage(imgData, 'PNG', margin, y, imgW, imgH);
      y += imgH + 6;
    } catch {
      addQaPair('Grafik Data Simulasi:', 'Grafik tidak dapat dirender ke gambar.');
    }
  }
  addQaPair('Konversi 250 cm³ ke m³ (Latihan Misi 4):', `${state.misi4.konversiJawabCm3 || '-'} m³`);
  addQaPair('Interpretasi Pola Grafik Siswa:', state.misi4.interpretasiPola);

  // Misi 5 & 6
  addSectionHeading('6. Misi 5 & Misi 6: Rancangan Solusi STEM, Simpulan & Refleksi');
  addQaPair('Alat Ukur Pilihan (Misi 5):', state.misi5.alatPilihan);
  addQaPair('Rancangan Langkah Kerja (Misi 5):', state.misi5.rancanganLangkah);
  addQaPair('Alasan Ilmiah Pemilihan Alat (Misi 5):', state.misi5.alasanIlmiah);
  addQaPair('Prediksi Hasil Pengukuran (Misi 5):', state.misi5.prediksiHasil);
  addQaPair('Simpulan terhadap Hipotesis Awal (Misi 6):', state.misi6.kesimpulanHipotesis);
  addQaPair('Kaitan dengan Kehidupan Sehari-hari (Misi 6):', state.misi6.kaitanSehariHari);
  addQaPair('Refleksi Diri Siswa (Misi 6):', state.misi6.refleksiDiri);

  // Misi 7 & Lencana
  addSectionHeading('7. Evaluasi Akhir, Lencana & Pengesahan');
  addQaPair(
    'Skor Evaluasi Detektif (Misi 7):',
    state.misi7.submitted ? `${state.misi7.score} / 100` : 'Belum dikumpulkan'
  );
  addQaPair(
    'Lencana yang Diperoleh:',
    state.badges.length > 0 ? state.badges.join(' · ') : 'Belum ada lencana'
  );
  addQaPair('Tanggal Cetak LKPD:', new Date().toLocaleString('id-ID'));

  // Catatan Rujukan
  ensureSpace(20);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('Rujukan: Buku IPA SMP Kelas VII Kurikulum Merdeka (Kemendikbudristek) & BIPM SI.', margin, y + 4);

  const safeName = (state.identity.nama || 'Siswa')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  doc.save(`LKPD_Besaran_dan_Pengukuran_${safeName || 'Siswa'}.pdf`);
}
