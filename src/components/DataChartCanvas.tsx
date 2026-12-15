import React, { useEffect, useRef } from 'react';
import { LabRecord } from '../types/appState';

interface DataChartCanvasProps {
  records: LabRecord[];
  onCanvasReady?: (canvas: HTMLCanvasElement | null) => void;
}

export const DataChartCanvas: React.FC<DataChartCanvasProps> = ({ records, onCanvasReady }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (onCanvasReady) onCanvasReady(canvas);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = 660;
    const height = 320;
    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    // Latar putih bersih untuk chart
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    const padLeft = 72;
    const padRight = 36;
    const padTop = 44;
    const padBottom = 56;
    const chartW = width - padLeft - padRight;
    const chartH = height - padTop - padBottom;

    // Judul Grafik
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 14px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Grafik Data Simulasi: Hubungan Volume (cm³) dan Massa (g)', padLeft, 24);

    if (records.length === 0) {
      ctx.fillStyle = '#64748B';
      ctx.font = '13px "DM Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Belum ada data percobaan. Rekam minimal 3 data di Misi 3 (Lab Maya).', width / 2, height / 2);
      ctx.restore();
      return;
    }

    const maxVol = Math.max(100, ...records.map((r) => r.volumeCm3)) * 1.15;
    const maxMass = Math.max(100, ...records.map((r) => r.massaGram)) * 1.15;

    // Grid horizontal & vertikal
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#475569';
    ctx.font = '11px "JetBrains Mono", monospace';

    for (let i = 0; i <= 5; i++) {
      const y = padTop + chartH - (i / 5) * chartH;
      const massVal = (i / 5) * maxMass;
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(padLeft + chartW, y);
      ctx.stroke();
      ctx.textAlign = 'right';
      ctx.fillText(massVal.toFixed(0), padLeft - 8, y + 4);
    }

    for (let j = 0; j <= 5; j++) {
      const x = padLeft + (j / 5) * chartW;
      const volVal = (j / 5) * maxVol;
      ctx.beginPath();
      ctx.moveTo(x, padTop);
      ctx.lineTo(x, padTop + chartH);
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillText(volVal.toFixed(0), x, padTop + chartH + 18);
    }

    // Sumbu utama
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(padLeft, padTop);
    ctx.lineTo(padLeft, padTop + chartH);
    ctx.lineTo(padLeft + chartW, padTop + chartH);
    ctx.stroke();

    // Label sumbu X & Y
    ctx.fillStyle = '#0F172A';
    ctx.font = '600 12px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Volume Benda (cm³)', padLeft + chartW / 2, height - 12);

    ctx.save();
    ctx.translate(18, padTop + chartH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Massa Benda (g)', 0, 0);
    ctx.restore();

    // Urutkan berdasarkan volume untuk garis tren antar titik
    const sorted = [...records].sort((a, b) => a.volumeCm3 - b.volumeCm3);
    if (sorted.length > 1) {
      ctx.strokeStyle = 'rgba(4, 120, 87, 0.45)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      sorted.forEach((rec, idx) => {
        const px = padLeft + (rec.volumeCm3 / maxVol) * chartW;
        const py = padTop + chartH - (rec.massaGram / maxMass) * chartH;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Plot setiap titik data
    records.forEach((rec, idx) => {
      const px = padLeft + (rec.volumeCm3 / maxVol) * chartW;
      const py = padTop + chartH - (rec.massaGram / maxMass) * chartH;
      const isRegular = rec.jenis === 'Beraturan';

      ctx.fillStyle = isRegular ? '#047857' : '#0284C7';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;

      ctx.beginPath();
      if (isRegular) {
        ctx.arc(px, py, 7, 0, Math.PI * 2);
      } else {
        // Segitiga untuk Tak Beraturan (tidak bergantung warna saja!)
        ctx.moveTo(px, py - 8);
        ctx.lineTo(px + 7, py + 6);
        ctx.lineTo(px - 7, py + 6);
        ctx.closePath();
      }
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`#${idx + 1}`, px + 9, py - 6);
    });

    // Legenda sederhana
    ctx.fillStyle = '#047857';
    ctx.beginPath();
    ctx.arc(width - 210, 20, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.font = '600 11px "DM Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Beraturan', width - 200, 24);

    ctx.fillStyle = '#0284C7';
    ctx.beginPath();
    ctx.moveTo(width - 115, 14);
    ctx.lineTo(width - 109, 24);
    ctx.lineTo(width - 121, 24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.fillText('Tak Beraturan', width - 104, 24);

    ctx.restore();
  }, [records, onCanvasReady]);

  return (
    <div className="bg-white border border-[#D6E2D9] rounded-2xl p-4">
      <canvas
        ref={canvasRef}
        className="w-full h-auto block rounded-lg"
        aria-label="Grafik hubungan volume dan massa dari data simulasi siswa"
      />
      <p className="text-xs text-slate-500 mt-2">
        Catatan: Lingkaran hijau menandakan benda beraturan, segitiga biru menandakan benda tak beraturan (data simulasi).
      </p>
    </div>
  );
};
