import React, { useEffect, useRef, useState } from 'react';
import { CONFIG_GURU } from '../config/curriculumConfig';
import { LabRecord } from '../types/appState';
import { soundEngine } from '../utils/audioEngine';
import { PlusCircle, Ruler, Droplets, Gauge, Eye, Info } from 'lucide-react';

interface VirtualLabCanvasProps {
  onRecordData?: (record: LabRecord) => void;
  readOnlyPreview?: boolean;
  recordsCount?: number;
}

type LabMode = 'beraturan' | 'tak-beraturan' | 'presisi';
type PrecisionTool = 'jangka-sorong' | 'mikrometer';

export const VirtualLabCanvas: React.FC<VirtualLabCanvasProps> = ({
  onRecordData,
  readOnlyPreview = false,
  recordsCount = 0,
}) => {
  const [mode, setMode] = useState<LabMode>('beraturan');

  // State Benda Beraturan
  const [materialId, setMaterialId] = useState<string>(CONFIG_GURU.bahanBeraturan[0].id);
  const [panjang, setPanjang] = useState<number>(5.0); // 1.0 - 10.0 cm
  const [lebar, setLebar] = useState<number>(3.0);     // 1.0 - 8.0 cm
  const [tinggi, setTinggi] = useState<number>(2.5);   // 1.0 - 8.0 cm

  // State Benda Tak Beraturan
  const [specimenId, setSpecimenId] = useState<string>(CONFIG_GURU.spesimenTakBeraturan[0].id);
  const [volAirAwal, setVolAirAwal] = useState<number>(80);       // 50 - 120 mL
  const [volSpesimen, setVolSpesimen] = useState<number>(36);     // 10 - 80 cm^3
  const [persenCelup, setPersenCelup] = useState<number>(100);    // 0 - 100 %

  // State Alat Presisi
  const [precisionTool, setPrecisionTool] = useState<PrecisionTool>('jangka-sorong');
  const [vernierVal, setVernierVal] = useState<number>(2.36);     // 0.50 - 6.00 cm
  const [microVal, setMicroVal] = useState<number>(4.78);         // 0.50 - 15.00 mm

  const [recordFlash, setRecordFlash] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const activeMaterial =
    CONFIG_GURU.bahanBeraturan.find((m) => m.id === materialId) || CONFIG_GURU.bahanBeraturan[0];
  const activeSpecimen =
    CONFIG_GURU.spesimenTakBeraturan.find((s) => s.id === specimenId) || CONFIG_GURU.spesimenTakBeraturan[0];

  // Model Matematika Benda Beraturan
  const luasAlas = Number((panjang * lebar).toFixed(2));
  const volBeraturan = Number((panjang * lebar * tinggi).toFixed(2));
  const massaBeraturan = Number((activeMaterial.density * volBeraturan).toFixed(2));

  // Model Matematika Benda Tak Beraturan
  const fraksiCelup = persenCelup / 100;
  const volTercelup = Number((volSpesimen * fraksiCelup).toFixed(1));
  const volAirAkhir = Number((volAirAwal + volTercelup).toFixed(1));
  const massaSpesimen = Number((activeSpecimen.density * volSpesimen).toFixed(2));

  // Render Canvas 3D-shaded
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = 680;
    const height = 400;
    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
    }
    ctx.save();
    ctx.scale(dpr, dpr);

    // Latar belakang laboratorium bernuansa alam cerah 3D
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
    skyGrad.addColorStop(0, '#EBF5EE');
    skyGrad.addColorStop(0.68, '#F6FAF7');
    skyGrad.addColorStop(1, '#DCE8DF');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // Dekorasi siluet bukit & daun alam lembut di jendela latar
    ctx.fillStyle = 'rgba(16, 185, 129, 0.08)';
    ctx.beginPath();
    ctx.arc(95, 75, 65, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(590, 90, 80, 0, Math.PI * 2);
    ctx.fill();

    // Meja praktikum kayu 3D perspektif
    const tableY = 295;
    const tableGrad = ctx.createLinearGradient(0, tableY, 0, height);
    tableGrad.addColorStop(0, '#E5C69E');
    tableGrad.addColorStop(0.25, '#D4AC7D');
    tableGrad.addColorStop(1, '#B38554');
    ctx.fillStyle = tableGrad;
    ctx.fillRect(0, tableY, width, height - tableY);

    ctx.strokeStyle = '#9E7041';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, tableY);
    ctx.lineTo(width, tableY);
    ctx.stroke();

    if (mode === 'beraturan') {
      drawRegularLab(ctx, width, tableY);
    } else if (mode === 'tak-beraturan') {
      drawIrregularLab(ctx, width, tableY);
    } else {
      drawPrecisionLab(ctx, width, height);
    }

    ctx.restore();
  }, [
    mode,
    materialId,
    panjang,
    lebar,
    tinggi,
    specimenId,
    volAirAwal,
    volSpesimen,
    persenCelup,
    precisionTool,
    vernierVal,
    microVal,
    activeMaterial,
    activeSpecimen,
  ]);

  const drawRegularLab = (ctx: CanvasRenderingContext2D, width: number, tableY: number) => {
    // Neraca Digital di sebelah kanan
    const scaleX = 435;
    const scaleY = tableY - 22;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
    ctx.beginPath();
    ctx.ellipse(scaleX + 95, tableY + 6, 95, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bodi neraca 3D
    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.5;
    roundRect(ctx, scaleX, scaleY - 38, 190, 56, 10);
    ctx.fill();
    ctx.stroke();

    // Platform logam neraca
    ctx.fillStyle = '#CBD5E1';
    roundRect(ctx, scaleX + 20, scaleY - 48, 150, 12, 4);
    ctx.fill();
    ctx.stroke();

    // Layar LCD neraca
    ctx.fillStyle = '#0F172A';
    roundRect(ctx, scaleX + 35, scaleY - 22, 120, 26, 5);
    ctx.fill();
    ctx.fillStyle = '#34D399';
    ctx.font = 'bold 14px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${massaBeraturan.toFixed(1)} g`, scaleX + 95, scaleY - 4);

    // Label neraca
    ctx.fillStyle = '#475569';
    ctx.font = '600 11px "DM Sans", sans-serif';
    ctx.fillText('Neraca Digital (NST 0,1 g)', scaleX + 95, tableY + 34);

    // Balok 3D Isometrik di atas piringan atau meja dengan mistar
    const pxPerCm = 22;
    const wPx = panjang * pxPerCm;
    const hPx = tinggi * pxPerCm * 0.85;
    const dX = lebar * pxPerCm * 0.45;
    const dY = lebar * pxPerCm * 0.25;

    const baseX = 105;
    const baseY = tableY - 8;

    // Bayangan balok
    ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
    ctx.beginPath();
    ctx.moveTo(baseX + 8, baseY + 6);
    ctx.lineTo(baseX + wPx + 12, baseY + 6);
    ctx.lineTo(baseX + wPx + dX + 10, baseY - dY + 8);
    ctx.lineTo(baseX + dX + 6, baseY - dY + 8);
    ctx.closePath();
    ctx.fill();

    // Sisi Atas (Top)
    ctx.fillStyle = activeMaterial.colorTop;
    ctx.beginPath();
    ctx.moveTo(baseX, baseY - hPx);
    ctx.lineTo(baseX + dX, baseY - hPx - dY);
    ctx.lineTo(baseX + wPx + dX, baseY - hPx - dY);
    ctx.lineTo(baseX + wPx, baseY - hPx);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Sisi Kanan (Side)
    ctx.fillStyle = activeMaterial.colorSide;
    ctx.beginPath();
    ctx.moveTo(baseX + wPx, baseY - hPx);
    ctx.lineTo(baseX + wPx + dX, baseY - hPx - dY);
    ctx.lineTo(baseX + wPx + dX, baseY - dY);
    ctx.lineTo(baseX + wPx, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sisi Depan (Front)
    ctx.fillStyle = activeMaterial.colorFront;
    ctx.fillRect(baseX, baseY - hPx, wPx, hPx);
    ctx.strokeRect(baseX, baseY - hPx, wPx, hPx);

    // Tekstur serat kayu jika kayu/bambu
    if (activeMaterial.id === 'kayu_jati' || activeMaterial.id === 'bambu_petung') {
      ctx.strokeStyle = 'rgba(92, 52, 16, 0.18)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 3; i++) {
        const yLine = baseY - (hPx * i) / 4;
        ctx.beginPath();
        ctx.moveTo(baseX + 6, yLine);
        ctx.lineTo(baseX + wPx - 6, yLine);
        ctx.stroke();
      }
    }

    // Mini blok di atas neraca sebagai ilustrasi ditimbang
    const miniW = Math.max(24, wPx * 0.32);
    const miniH = Math.max(18, hPx * 0.32);
    const miniX = scaleX + 95 - miniW / 2;
    const miniY = scaleY - 48;
    ctx.fillStyle = activeMaterial.colorFront;
    ctx.fillRect(miniX, miniY - miniH, miniW, miniH);
    ctx.fillStyle = activeMaterial.colorTop;
    ctx.beginPath();
    ctx.moveTo(miniX, miniY - miniH);
    ctx.lineTo(miniX + 10, miniY - miniH - 7);
    ctx.lineTo(miniX + miniW + 10, miniY - miniH - 7);
    ctx.lineTo(miniX + miniW, miniY - miniH);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = activeMaterial.colorSide;
    ctx.beginPath();
    ctx.moveTo(miniX + miniW, miniY - miniH);
    ctx.lineTo(miniX + miniW + 10, miniY - miniH - 7);
    ctx.lineTo(miniX + miniW + 10, miniY - 7);
    ctx.lineTo(miniX + miniW, miniY);
    ctx.closePath();
    ctx.fill();

    // Mistar Pengukur Panjang di depan balok
    const rulerX = baseX;
    const rulerY = baseY + 18;
    const rulerW = 11 * pxPerCm;
    ctx.fillStyle = '#FEF3C7';
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 1.5;
    roundRect(ctx, rulerX - 10, rulerY, rulerW + 20, 30, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#78350F';
    ctx.strokeStyle = '#78350F';
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    for (let cm = 0; cm <= 10; cm++) {
      const tx = rulerX + cm * pxPerCm;
      ctx.beginPath();
      ctx.moveTo(tx, rulerY);
      ctx.lineTo(tx, rulerY + 12);
      ctx.stroke();
      ctx.fillText(`${cm}`, tx, rulerY + 24);
      if (cm < 10) {
        for (let mm = 1; mm < 5; mm++) {
          const mx = tx + (mm * pxPerCm) / 5;
          ctx.beginPath();
          ctx.moveTo(mx, rulerY);
          ctx.lineTo(mx, rulerY + 6);
          ctx.stroke();
        }
      }
    }

    // Garis bantu ukur panjang, lebar, tinggi
    ctx.fillStyle = '#047857';
    ctx.font = 'bold 12px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`p = ${panjang.toFixed(1)} cm`, baseX + wPx / 2, rulerY + 46);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#0F172A';
    ctx.fillText(`t = ${tinggi.toFixed(1)} cm`, baseX - 10, baseY - hPx / 2 + 4);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#0369A1';
    ctx.fillText(`l = ${lebar.toFixed(1)} cm`, baseX + wPx + dX + 8, baseY - dY / 2);

    // Header info di canvas
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Spesimen: ${activeMaterial.name} (ρ = ${activeMaterial.density.toFixed(2)} g/cm³)`, 24, 32);
    ctx.fillStyle = '#475569';
    ctx.font = '400 12px "DM Sans", sans-serif';
    ctx.fillText(`Asal konteks: ${activeMaterial.originNote}`, 24, 52);
  };

  const drawIrregularLab = (ctx: CanvasRenderingContext2D, width: number, tableY: number) => {
    // Statif & Benang Penahan Spesimen
    const cylX = 180;
    const cylW = 112;
    const cylBottom = tableY - 4;
    const cylTop = 78;
    const cylH = cylBottom - cylTop;
    const maxScaleMl = 250;

    // Bayangan gelas ukur
    ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
    ctx.beginPath();
    ctx.ellipse(cylX + cylW / 2, tableY + 6, 70, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Alas gelas ukur
    ctx.fillStyle = '#CBD5E1';
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.5;
    roundRect(ctx, cylX - 14, cylBottom - 10, cylW + 28, 14, 5);
    ctx.fill();
    ctx.stroke();

    // Tabung kaca belakang
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fillRect(cylX, cylTop, cylW, cylH - 10);

    // Tinggi air berdasarkan volAirAkhir (skala 0 - 250 mL)
    const mlToY = (ml: number) => cylBottom - 12 - (ml / maxScaleMl) * (cylH - 32);
    const waterY = mlToY(volAirAkhir);
    const waterStartY = mlToY(volAirAwal);

    // Air dalam gelas ukur (gradasi biru alam jernih)
    const waterGrad = ctx.createLinearGradient(cylX, waterY, cylX, cylBottom - 10);
    waterGrad.addColorStop(0, 'rgba(14, 165, 233, 0.45)');
    waterGrad.addColorStop(1, 'rgba(2, 132, 199, 0.72)');
    ctx.fillStyle = waterGrad;
    ctx.beginPath();
    ctx.moveTo(cylX + 2, waterY - 4);
    // Meniskus cekung: melengkung ke bawah di tengah!
    ctx.quadraticCurveTo(cylX + cylW / 2, waterY + 6, cylX + cylW - 2, waterY - 4);
    ctx.lineTo(cylX + cylW - 2, cylBottom - 10);
    ctx.lineTo(cylX + 2, cylBottom - 10);
    ctx.closePath();
    ctx.fill();

    // Garis putus-putus V_awal untuk pembanding
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#0369A1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cylX + 4, waterStartY);
    ctx.lineTo(cylX + cylW - 4, waterStartY);
    ctx.stroke();
    ctx.restore();

    // Spesimen Tak Beraturan yang diturunkan berdasarkan persenCelup (0 - 100%)
    const specRadius = 15 + (volSpesimen / 80) * 18;
    const specTopPos = cylTop - 16;
    const specBottomPos = cylBottom - 16 - specRadius;
    const specY = specTopPos + fraksiCelup * (specBottomPos - specTopPos);
    const specX = cylX + cylW / 2;

    // Tali nilon halus
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(specX, 24);
    ctx.lineTo(specX, specY - specRadius * 0.65);
    ctx.stroke();

    // Gambar bentuk 3D spesimen tak beraturan
    drawIrregularShape(ctx, specX, specY, specRadius, activeSpecimen);

    // Efek riak air jika sebagian tercelup
    if (persenCelup > 5 && persenCelup < 100) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(specX, waterY + 1, specRadius * 0.85, 3.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Dinding kaca depan & skala graduasi mL
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.strokeRect(cylX, cylTop, cylW, cylH - 10);

    // Bibir atas gelas ukur
    ctx.fillStyle = 'rgba(226, 232, 240, 0.8)';
    ctx.beginPath();
    ctx.ellipse(cylX + cylW / 2, cylTop, cylW / 2 + 2, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Skala tick gelas ukur (0 - 250 mL)
    ctx.fillStyle = '#0F172A';
    ctx.strokeStyle = '#334155';
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    for (let ml = 20; ml <= 240; ml += 20) {
      const ty = mlToY(ml);
      ctx.lineWidth = ml % 40 === 0 ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(cylX, ty);
      ctx.lineTo(cylX + (ml % 40 === 0 ? 16 : 10), ty);
      ctx.stroke();
      if (ml % 40 === 0) {
        ctx.fillText(`${ml}`, cylX - 6, ty + 3);
      }
    }

    // Label penanda V_awal & V_akhir
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0369A1';
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.fillText(`V₀ = ${volAirAwal} mL`, cylX + cylW + 10, waterStartY + 4);

    if (volTercelup > 0) {
      ctx.fillStyle = '#047857';
      ctx.fillText(`V_akhir = ${volAirAkhir.toFixed(1)} mL`, cylX + cylW + 10, waterY + 2);
    }

    // Lensa Zoom Meniskus Cekung (Anti-Paralaks) di kanan atas
    const zoomX = 430;
    const zoomY = 64;
    const zoomW = 220;
    const zoomH = 128;
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 2;
    roundRect(ctx, zoomX, zoomY, zoomW, zoomH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0369A1';
    ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Lensa Zoom Meniskus (Sejajar Mata)', zoomX + 12, zoomY + 20);

    // Ilustrasi meniskus cekung diperbesar
    const mzY = zoomY + 75;
    ctx.fillStyle = 'rgba(14, 165, 233, 0.28)';
    ctx.beginPath();
    ctx.moveTo(zoomX + 20, mzY - 14);
    ctx.quadraticCurveTo(zoomX + 105, mzY + 12, zoomX + 190, mzY - 14);
    ctx.lineTo(zoomX + 190, zoomY + zoomH - 12);
    ctx.lineTo(zoomX + 20, zoomY + zoomH - 12);
    ctx.closePath();
    ctx.fill();

    // Garis batas dasar meniskus cekung
    ctx.strokeStyle = '#047857';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 3]);
    ctx.beginPath();
    ctx.moveTo(zoomX + 18, mzY - 1);
    ctx.lineTo(zoomX + 195, mzY - 1);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#047857';
    ctx.font = 'bold 12px "JetBrains Mono", monospace';
    ctx.fillText(`Dasar Meniskus: ${volAirAkhir.toFixed(1)} mL`, zoomX + 16, zoomY + zoomH - 18);

    // Neraca Digital di kanan bawah untuk mengukur massa spesimen
    const scaleX = 445;
    const scaleY = tableY - 16;
    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.5;
    roundRect(ctx, scaleX, scaleY - 34, 190, 50, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0F172A';
    roundRect(ctx, scaleX + 35, scaleY - 20, 120, 26, 5);
    ctx.fill();
    ctx.fillStyle = '#34D399';
    ctx.font = 'bold 14px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${massaSpesimen.toFixed(1)} g`, scaleX + 95, scaleY - 2);
    ctx.fillStyle = '#475569';
    ctx.font = '600 11px "DM Sans", sans-serif';
    ctx.fillText(`Massa ${activeSpecimen.name.split(' ')[0]}`, scaleX + 95, tableY + 34);

    // Header info
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Spesimen: ${activeSpecimen.name} (ρ = ${activeSpecimen.density.toFixed(2)} g/cm³)`, 24, 32);
    ctx.fillStyle = '#475569';
    ctx.font = '400 12px "DM Sans", sans-serif';
    ctx.fillText(`Asal konteks: ${activeSpecimen.originNote}`, 24, 52);
  };

  const drawPrecisionLab = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';

    if (precisionTool === 'jangka-sorong') {
      ctx.fillText('Simulasi Jangka Sorong (Ketelitian NST = 0,01 cm)', 28, 36);
      ctx.fillStyle = '#475569';
      ctx.font = '400 12px "DM Sans", sans-serif';
      ctx.fillText('Geser slider untuk mengubah bukaan rahang dan membaca Skala Utama + Skala Nonius.', 28, 56);

      const startX = 90;
      const barY = 120;
      const pxPerCm = 75;

      // Benda uji (buah kopi/silinder kecil) di antara rahang
      const jawOpenPx = vernierVal * pxPerCm;
      ctx.fillStyle = '#854D0E';
      ctx.beginPath();
      ctx.ellipse(startX + jawOpenPx / 2, barY + 125, Math.max(8, jawOpenPx / 2), 24, 0, 0, Math.PI * 2);
      ctx.fill();

      // Rahang tetap
      ctx.fillStyle = '#CBD5E1';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(startX - 24, barY);
      ctx.lineTo(startX, barY);
      ctx.lineTo(startX, barY + 150);
      ctx.lineTo(startX - 18, barY + 125);
      ctx.lineTo(startX - 24, barY + 45);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Batang skala utama
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(startX, barY, 520, 44);
      ctx.strokeRect(startX, barY, 520, 44);

      // Ticks skala utama (0 - 6 cm)
      ctx.fillStyle = '#0F172A';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      for (let mm = 0; mm <= 65; mm++) {
        const tx = startX + (mm / 10) * pxPerCm;
        const isCm = mm % 10 === 0;
        const isHalf = mm % 5 === 0;
        const tickLen = isCm ? 18 : isHalf ? 13 : 8;
        ctx.beginPath();
        ctx.moveTo(tx, barY + 44);
        ctx.lineTo(tx, barY + 44 - tickLen);
        ctx.stroke();
        if (isCm) {
          ctx.fillText(`${mm / 10}`, tx, barY + 18);
        }
      }

      // Rahang geser + Skala Nonius
      const slideX = startX + jawOpenPx;
      ctx.fillStyle = 'rgba(248, 250, 252, 0.94)';
      ctx.strokeStyle = '#047857';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(slideX, barY + 44);
      ctx.lineTo(slideX + 125, barY + 44);
      ctx.lineTo(slideX + 125, barY + 88);
      ctx.lineTo(slideX + 22, barY + 88);
      ctx.lineTo(slideX + 16, barY + 130);
      ctx.lineTo(slideX, barY + 150);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 10 garis skala nonius (panjang 9 mm = 0.9 cm dibagi 10)
      const noniusDigit = Math.round((vernierVal * 100) % 10);
      for (let n = 0; n <= 10; n++) {
        const nx = slideX + n * (0.09 * pxPerCm);
        const isMatched = n === noniusDigit;
        ctx.strokeStyle = isMatched ? '#D97706' : '#334155';
        ctx.lineWidth = isMatched ? 2.2 : 1.1;
        ctx.beginPath();
        ctx.moveTo(nx, barY + 44);
        ctx.lineTo(nx, barY + 62);
        ctx.stroke();
        if (n % 2 === 0 || isMatched) {
          ctx.fillStyle = isMatched ? '#B45309' : '#334155';
          ctx.font = isMatched ? 'bold 10px "JetBrains Mono", monospace' : '9px "JetBrains Mono", monospace';
          ctx.fillText(`${n}`, nx, barY + 75);
        }
      }

      // Panel pembacaan rumus
      const su = Math.floor(vernierVal * 10) / 10;
      const sn = Number((noniusDigit * 0.01).toFixed(2));
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#D6E2D9';
      ctx.lineWidth = 1.5;
      roundRect(ctx, 28, 305, width - 56, 72, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.textAlign = 'left';
      ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        `Pembacaan: Skala Utama = ${su.toFixed(1)} cm  +  Nonius (garis ke-${noniusDigit} × 0,01) = ${sn.toFixed(2)} cm`,
        46,
        334
      );
      ctx.fillStyle = '#047857';
      ctx.font = 'bold 16px "JetBrains Mono", monospace';
      ctx.fillText(`Total Panjang = ${vernierVal.toFixed(2)} cm`, 46, 360);
    } else {
      ctx.fillText('Simulasi Mikrometer Sekrup (Ketelitian NST = 0,01 mm)', 28, 36);
      ctx.fillStyle = '#475569';
      ctx.font = '400 12px "DM Sans", sans-serif';
      ctx.fillText('Cocok untuk mengukur ketebalan lempeng tembaga, kawat, atau ketebalan daun.', 28, 56);

      // Bingkai U Mikrometer
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(175, 195, 78, Math.PI * 0.15, Math.PI * 0.95);
      ctx.stroke();

      // Anvil (Landasan tetap) & Spindle (Poros geser)
      const pxPerMm = 11;
      const gapPx = microVal * pxPerMm;
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(92, 146, 26, 26); // Anvil
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(118 + gapPx, 150, 145 - gapPx, 18); // Spindle

      // Benda tipis di antara anvil dan spindle
      ctx.fillStyle = '#D97706';
      ctx.fillRect(118, 138, gapPx, 42);

      // Selubung dalam (Skala Utama mm)
      const sleeveX = 260;
      ctx.fillStyle = '#F1F5F9';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.5;
      ctx.fillRect(sleeveX, 132, 200, 54);
      ctx.strokeRect(sleeveX, 132, 200, 54);

      // Garis datum horizontal
      ctx.beginPath();
      ctx.moveTo(sleeveX, 159);
      ctx.lineTo(sleeveX + 200, 159);
      ctx.stroke();

      // Ticks Skala Utama (atas = 1 mm, bawah = 0.5 mm)
      ctx.fillStyle = '#0F172A';
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      for (let m = 0; m <= 16; m++) {
        const tx = sleeveX + 12 + m * pxPerMm;
        ctx.beginPath();
        ctx.moveTo(tx, 159);
        ctx.lineTo(tx, 144);
        ctx.stroke();
        if (m % 5 === 0) {
          ctx.fillText(`${m}`, tx, 141);
        }
        if (m < 16) {
          ctx.beginPath();
          ctx.moveTo(tx + pxPerMm * 0.5, 159);
          ctx.lineTo(tx + pxPerMm * 0.5, 171);
          ctx.stroke();
        }
      }

      // Thimble (Skala Putar) bergeser sesuai nilai
      const thimbleX = sleeveX + 12 + microVal * pxPerMm;
      ctx.fillStyle = '#D1FAE5';
      ctx.strokeStyle = '#047857';
      ctx.lineWidth = 2;
      roundRect(ctx, thimbleX, 118, 110, 82, 6);
      ctx.fill();
      ctx.stroke();

      const suMicro = Math.floor(microVal * 2) / 2;
      const putarDigit = Math.round((microVal - suMicro) * 100);
      ctx.fillStyle = '#065F46';
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      for (let offset = -2; offset <= 2; offset++) {
        const val = (putarDigit + offset + 50) % 50;
        const yPos = 163 - offset * 14;
        ctx.beginPath();
        ctx.moveTo(thimbleX, yPos - 4);
        ctx.lineTo(thimbleX + 18, yPos - 4);
        ctx.stroke();
        ctx.fillText(`${val}`, thimbleX + 24, yPos);
      }

      // Panel rumus mikrometer
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#D6E2D9';
      ctx.lineWidth = 1.5;
      roundRect(ctx, 28, 305, width - 56, 72, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        `Pembacaan: Skala Utama = ${suMicro.toFixed(1)} mm  +  Skala Putar (${putarDigit} × 0,01) = ${(putarDigit * 0.01).toFixed(2)} mm`,
        46,
        334
      );
      ctx.fillStyle = '#047857';
      ctx.font = 'bold 16px "JetBrains Mono", monospace';
      ctx.fillText(`Total Ketebalan = ${microVal.toFixed(2)} mm`, 46, 360);
    }
  };

  const handleRecord = () => {
    if (!onRecordData) return;

    if (mode === 'tak-beraturan' && persenCelup < 100) {
      soundEngine.playHint();
      setRecordFlash('Celupkan spesimen hingga 100% terlebih dahulu agar volume terbaca akurat!');
      setTimeout(() => setRecordFlash(null), 3200);
      return;
    }

    soundEngine.playRecord();

    if (mode === 'beraturan') {
      const rec: LabRecord = {
        id: `rec_${Date.now()}`,
        jenis: 'Beraturan',
        namaBenda: activeMaterial.name,
        dimensiKet: `p=${panjang.toFixed(1)} cm, l=${lebar.toFixed(1)} cm, t=${tinggi.toFixed(1)} cm`,
        volumeCm3: volBeraturan,
        volumeM3: Number((volBeraturan * 1e-6).toFixed(8)),
        massaGram: massaBeraturan,
        massaKg: Number((massaBeraturan / 1000).toFixed(5)),
        massaJenisGCm3: activeMaterial.density,
        waktuCatat: new Date().toLocaleTimeString('id-ID'),
      };
      onRecordData(rec);
      setRecordFlash(`Terekam: ${activeMaterial.name} (V = ${volBeraturan} cm³, m = ${massaBeraturan} g)`);
    } else if (mode === 'tak-beraturan') {
      const rec: LabRecord = {
        id: `rec_${Date.now()}`,
        jenis: 'Tak Beraturan',
        namaBenda: activeSpecimen.name,
        dimensiKet: `V₀=${volAirAwal} mL, V_akhir=${volAirAkhir.toFixed(1)} mL`,
        volumeCm3: volSpesimen,
        volumeM3: Number((volSpesimen * 1e-6).toFixed(8)),
        massaGram: massaSpesimen,
        massaKg: Number((massaSpesimen / 1000).toFixed(5)),
        massaJenisGCm3: activeSpecimen.density,
        waktuCatat: new Date().toLocaleTimeString('id-ID'),
      };
      onRecordData(rec);
      setRecordFlash(`Terekam: ${activeSpecimen.name} (V = ${volSpesimen} cm³, m = ${massaSpesimen} g)`);
    }

    setTimeout(() => setRecordFlash(null), 3200);
  };

  return (
    <div className="bg-white border border-[#D6E2D9] rounded-2xl overflow-hidden shadow-sm">
      {/* Mode Switch Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[#F4F7F4] border-b border-[#D6E2D9]">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Mode Lab Maya">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'beraturan'}
            onClick={() => {
              soundEngine.playClick();
              setMode('beraturan');
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'beraturan'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'bg-white text-slate-700 hover:bg-emerald-50 border border-[#D6E2D9]'
            }`}
          >
            <Ruler className="w-4 h-4" />
            Benda Beraturan
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'tak-beraturan'}
            onClick={() => {
              soundEngine.playClick();
              setMode('tak-beraturan');
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'tak-beraturan'
                ? 'bg-sky-700 text-white shadow-sm'
                : 'bg-white text-slate-700 hover:bg-sky-50 border border-[#D6E2D9]'
            }`}
          >
            <Droplets className="w-4 h-4" />
            Benda Tak Beraturan
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'presisi'}
            onClick={() => {
              soundEngine.playClick();
              setMode('presisi');
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'presisi'
                ? 'bg-amber-700 text-white shadow-sm'
                : 'bg-white text-slate-700 hover:bg-amber-50 border border-[#D6E2D9]'
            }`}
          >
            <Gauge className="w-4 h-4" />
            Alat Presisi
          </button>
        </div>

        <span className="text-xs font-medium text-slate-600">
          Label: Data Simulasi · NST Standar Sekolah
        </span>
      </div>

      {/* Two-Zone Sandbox Layout: Stage (left) + Control Deck (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Zone: Interactive 3D Canvas Stage */}
        <div className="lg:col-span-7 p-4 bg-[#FAFDFB] flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#D6E2D9]">
          <div className="relative rounded-xl overflow-hidden border border-[#D6E2D9] bg-[#EBF5EE]">
            <canvas
              ref={canvasRef}
              className="w-full h-auto block"
              aria-label="Kanvas Simulasi Pengukuran Lab Maya"
            />
          </div>

          {/* Live Telemetry Readout Row (Unboxed clean metrics) */}
          <div className="mt-4 pt-3 border-t border-[#E6EFE8] grid grid-cols-2 sm:grid-cols-4 gap-3">
            {mode === 'beraturan' && (
              <>
                <div>
                  <div className="text-xs text-slate-500">Luas Alas (p × l)</div>
                  <div className="text-base font-bold text-slate-900 font-mono-num">{luasAlas} cm²</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Volume (p × l × t)</div>
                  <div className="text-base font-bold text-emerald-700 font-mono-num">{volBeraturan} cm³</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Volume (SI)</div>
                  <div className="text-base font-bold text-slate-900 font-mono-num">
                    {(volBeraturan * 1e-6).toExponential(2)} m³
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Massa (m = ρ × V)</div>
                  <div className="text-base font-bold text-amber-700 font-mono-num">{massaBeraturan} g</div>
                </div>
              </>
            )}

            {mode === 'tak-beraturan' && (
              <>
                <div>
                  <div className="text-xs text-slate-500">Air Awal (V₀)</div>
                  <div className="text-base font-bold text-slate-900 font-mono-num">{volAirAwal} mL</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Air Terbaca (V_akhir)</div>
                  <div className="text-base font-bold text-sky-700 font-mono-num">{volAirAkhir.toFixed(1)} mL</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Volume Tercelup</div>
                  <div className="text-base font-bold text-emerald-700 font-mono-num">{volTercelup} cm³</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Massa Spesimen</div>
                  <div className="text-base font-bold text-amber-700 font-mono-num">{massaSpesimen} g</div>
                </div>
              </>
            )}

            {mode === 'presisi' && (
              <>
                <div className="col-span-2">
                  <div className="text-xs text-slate-500">Alat Aktif</div>
                  <div className="text-base font-bold text-slate-900">
                    {precisionTool === 'jangka-sorong' ? 'Jangka Sorong (NST 0,01 cm)' : 'Mikrometer Sekrup (NST 0,01 mm)'}
                  </div>
                </div>
                <div className="col-span-2">
                  <div className="text-xs text-slate-500">Hasil Pengukuran</div>
                  <div className="text-base font-bold text-emerald-700 font-mono-num">
                    {precisionTool === 'jangka-sorong' ? `${vernierVal.toFixed(2)} cm` : `${microVal.toFixed(2)} mm`}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right Zone: Sliders & Action Deck */}
        <div className="lg:col-span-5 p-5 flex flex-col justify-between gap-4">
          {mode === 'beraturan' && (
            <div className="space-y-4">
              <div>
                <label htmlFor="select-material" className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Pilih Bahan Balok (Variabel Bebas)
                </label>
                <select
                  id="select-material"
                  value={materialId}
                  onChange={(e) => setMaterialId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#D6E2D9] bg-white text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                >
                  {CONFIG_GURU.bahanBeraturan.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} (ρ = {m.density.toFixed(2)} g/cm³)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex justify-between text-sm font-medium mb-1">
                  <label htmlFor="slider-panjang" className="text-slate-700">Panjang Balok (p)</label>
                  <span className="font-mono-num font-bold text-emerald-800">{panjang.toFixed(1)} cm</span>
                </div>
                <input
                  id="slider-panjang"
                  type="range"
                  min={1.0}
                  max={10.0}
                  step={0.5}
                  value={panjang}
                  onChange={(e) => setPanjang(parseFloat(e.target.value))}
                  className="w-full lab-slider"
                />
                <div className="flex justify-between text-[11px] text-slate-500 mt-0.5 font-mono-num">
                  <span>1,0 cm</span><span>5,5 cm</span><span>10,0 cm</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm font-medium mb-1">
                  <label htmlFor="slider-lebar" className="text-slate-700">Lebar Balok (l)</label>
                  <span className="font-mono-num font-bold text-emerald-800">{lebar.toFixed(1)} cm</span>
                </div>
                <input
                  id="slider-lebar"
                  type="range"
                  min={1.0}
                  max={8.0}
                  step={0.5}
                  value={lebar}
                  onChange={(e) => setLebar(parseFloat(e.target.value))}
                  className="w-full lab-slider"
                />
                <div className="flex justify-between text-[11px] text-slate-500 mt-0.5 font-mono-num">
                  <span>1,0 cm</span><span>4,5 cm</span><span>8,0 cm</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm font-medium mb-1">
                  <label htmlFor="slider-tinggi" className="text-slate-700">Tinggi Balok (t)</label>
                  <span className="font-mono-num font-bold text-emerald-800">{tinggi.toFixed(1)} cm</span>
                </div>
                <input
                  id="slider-tinggi"
                  type="range"
                  min={1.0}
                  max={8.0}
                  step={0.5}
                  value={tinggi}
                  onChange={(e) => setTinggi(parseFloat(e.target.value))}
                  className="w-full lab-slider"
                />
                <div className="flex justify-between text-[11px] text-slate-500 mt-0.5 font-mono-num">
                  <span>1,0 cm</span><span>4,5 cm</span><span>8,0 cm</span>
                </div>
              </div>
            </div>
          )}

          {mode === 'tak-beraturan' && (
            <div className="space-y-4">
              <div>
                <label htmlFor="select-specimen" className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Pilih Spesimen Alam Lokal
                </label>
                <select
                  id="select-specimen"
                  value={specimenId}
                  onChange={(e) => setSpecimenId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#D6E2D9] bg-white text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                >
                  {CONFIG_GURU.spesimenTakBeraturan.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} (ρ = {s.density.toFixed(2)} g/cm³)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex justify-between text-sm font-medium mb-1">
                  <label htmlFor="slider-vol-awal" className="text-slate-700">Volume Air Awal (V₀)</label>
                  <span className="font-mono-num font-bold text-sky-800">{volAirAwal} mL</span>
                </div>
                <input
                  id="slider-vol-awal"
                  type="range"
                  min={50}
                  max={120}
                  step={5}
                  value={volAirAwal}
                  onChange={(e) => setVolAirAwal(parseInt(e.target.value, 10))}
                  className="w-full lab-slider"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm font-medium mb-1">
                  <label htmlFor="slider-vol-spesimen" className="text-slate-700">Ukuran / Volume Spesimen</label>
                  <span className="font-mono-num font-bold text-sky-800">{volSpesimen} cm³</span>
                </div>
                <input
                  id="slider-vol-spesimen"
                  type="range"
                  min={10}
                  max={80}
                  step={2}
                  value={volSpesimen}
                  onChange={(e) => setVolSpesimen(parseInt(e.target.value, 10))}
                  className="w-full lab-slider"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm font-medium mb-1">
                  <label htmlFor="slider-celup" className="text-slate-700 flex items-center gap-1.5">
                    <Eye className="w-4 h-4 text-sky-700" />
                    Kedalaman Celup (Aktivitas)
                  </label>
                  <span className="font-mono-num font-bold text-emerald-800">{persenCelup}%</span>
                </div>
                <input
                  id="slider-celup"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={persenCelup}
                  onChange={(e) => setPersenCelup(parseInt(e.target.value, 10))}
                  className="w-full lab-slider"
                />
                <p className="text-xs text-slate-600 mt-1">
                  Geser dari 0% ke 100% dan amati naiknya dasar meniskus cekung air!
                </p>
              </div>
            </div>
          )}

          {mode === 'presisi' && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setPrecisionTool('jangka-sorong');
                  }}
                  className={`flex-1 py-2 px-3 rounded-xl text-sm font-semibold border cursor-pointer ${
                    precisionTool === 'jangka-sorong'
                      ? 'bg-amber-700 text-white border-amber-700'
                      : 'bg-white text-slate-700 border-[#D6E2D9]'
                  }`}
                >
                  Jangka Sorong
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setPrecisionTool('mikrometer');
                  }}
                  className={`flex-1 py-2 px-3 rounded-xl text-sm font-semibold border cursor-pointer ${
                    precisionTool === 'mikrometer'
                      ? 'bg-amber-700 text-white border-amber-700'
                      : 'bg-white text-slate-700 border-[#D6E2D9]'
                  }`}
                >
                  Mikrometer Sekrup
                </button>
              </div>

              {precisionTool === 'jangka-sorong' ? (
                <div>
                  <div className="flex justify-between text-sm font-medium mb-1">
                    <label htmlFor="slider-vernier" className="text-slate-700">Bukaan Rahang (Diameter)</label>
                    <span className="font-mono-num font-bold text-amber-800">{vernierVal.toFixed(2)} cm</span>
                  </div>
                  <input
                    id="slider-vernier"
                    type="range"
                    min={0.5}
                    max={5.5}
                    step={0.01}
                    value={vernierVal}
                    onChange={(e) => setVernierVal(parseFloat(e.target.value))}
                    className="w-full lab-slider"
                  />
                  <p className="text-xs text-slate-600 mt-2">
                    Perhatikan garis kuning pada skala nonius yang berimpit lurus dengan skala utama.
                  </p>
                </div>
              ) : (
                <div>
                  <div className="flex justify-between text-sm font-medium mb-1">
                    <label htmlFor="slider-micro" className="text-slate-700">Ketebalan Benda</label>
                    <span className="font-mono-num font-bold text-amber-800">{microVal.toFixed(2)} mm</span>
                  </div>
                  <input
                    id="slider-micro"
                    type="range"
                    min={0.5}
                    max={12.0}
                    step={0.01}
                    value={microVal}
                    onChange={(e) => setMicroVal(parseFloat(e.target.value))}
                    className="w-full lab-slider"
                  />
                  <p className="text-xs text-slate-600 mt-2">
                    Garis bawah skala utama bernilai 0,5 mm. Jumlahkan dengan angka skala putar × 0,01 mm.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Asumsi & Action Record */}
          <div className="space-y-3 pt-2 border-t border-[#E6EFE8]">
            <div className="flex items-start gap-2 text-xs text-slate-600 bg-[#F4F7F4] p-3 rounded-xl">
              <Info className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                <strong>Asumsi simulasi:</strong> Benda tenggelam penuh dalam air (ρ &gt; 1,00 g/cm³), suhu stabil 25 °C, dan pembacaan bebas paralaks.
              </span>
            </div>

            {!readOnlyPreview && onRecordData && mode !== 'presisi' && (
              <button
                type="button"
                onClick={handleRecord}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm transition-colors shadow-sm cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                Rekam Data Percobaan ({recordsCount}/3 minimal)
              </button>
            )}

            {recordFlash && (
              <div
                role="status"
                className="text-xs font-medium px-3 py-2 rounded-lg bg-emerald-50 text-emerald-900 border border-emerald-200 animate-pop"
              >
                {recordFlash}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper menggambar persegi panjang berujung melengkung
function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Helper menggambar spesimen alam tak beraturan 3D shaded
function drawIrregularShape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  spec: (typeof CONFIG_GURU.spesimenTakBeraturan)[number]
) {
  ctx.save();
  const grad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r * 1.1);
  grad.addColorStop(0, spec.colorHighlight);
  grad.addColorStop(1, spec.colorPrimary);
  ctx.fillStyle = grad;
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.lineWidth = 1.5;

  ctx.beginPath();
  if (spec.shapeType === 'rock') {
    ctx.moveTo(cx - r * 0.9, cy - r * 0.1);
    ctx.quadraticCurveTo(cx - r * 0.6, cy - r * 0.95, cx + r * 0.2, cy - r * 0.8);
    ctx.quadraticCurveTo(cx + r * 1.0, cy - r * 0.5, cx + r * 0.85, cy + r * 0.3);
    ctx.quadraticCurveTo(cx + r * 0.3, cy + r * 0.95, cx - r * 0.65, cy + r * 0.7);
    ctx.closePath();
  } else if (spec.shapeType === 'limestone') {
    ctx.moveTo(cx - r * 0.85, cy - r * 0.45);
    ctx.lineTo(cx - r * 0.1, cy - r * 0.9);
    ctx.lineTo(cx + r * 0.8, cy - r * 0.4);
    ctx.lineTo(cx + r * 0.7, cy + r * 0.6);
    ctx.lineTo(cx - r * 0.3, cy + r * 0.85);
    ctx.lineTo(cx - r * 0.9, cy + r * 0.2);
    ctx.closePath();
  } else if (spec.shapeType === 'shell') {
    ctx.moveTo(cx, cy - r * 0.85);
    ctx.quadraticCurveTo(cx + r * 1.05, cy - r * 0.1, cx + r * 0.65, cy + r * 0.7);
    ctx.quadraticCurveTo(cx, cy + r * 0.95, cx - r * 0.65, cy + r * 0.7);
    ctx.quadraticCurveTo(cx - r * 1.05, cy - r * 0.1, cx, cy - r * 0.85);
    ctx.closePath();
  } else {
    // Biji kakao
    ctx.ellipse(cx, cy, r * 0.75, r * 0.95, 0.25, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
