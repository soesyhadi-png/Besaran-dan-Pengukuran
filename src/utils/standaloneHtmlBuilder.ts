import { CONFIG_GURU } from '../config/curriculumConfig';

/**
 * Menghasilkan file HTML tunggal mandiri (HTML + CSS + JS inline) dengan jsPDF CDN
 * agar guru dapat membagikan atau menjalankan versi ringkas tanpa server.
 */
export function downloadStandaloneHtml(): void {
  const htmlContent = `<!doctype html>
<html lang="id">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Detektif Sains: Besaran &amp; Pengukuran — ${CONFIG_GURU.sekolah}</title>
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"><\/script>
<style>
  :root { --emerald:#047857; --bg:#F4F7F4; --card:#FFFFFF; --border:#D6E2D9; --text:#0F172A; }
  * { box-sizing:border-box; }
  body { margin:0; font-family:system-ui,-apple-system,sans-serif; background:var(--bg); color:var(--text); line-height:1.5; }
  .wrap { max-width:960px; margin:0 auto; padding:20px 16px 48px; }
  .card { background:var(--card); border:1px solid var(--border); border-radius:16px; padding:20px; margin-bottom:16px; }
  h1,h2,h3 { margin-top:0; }
  label { display:block; font-weight:600; font-size:14px; margin:10px 0 4px; }
  input[type=text], select, textarea { width:100%; padding:10px 12px; border:1px solid var(--border); border-radius:10px; font-size:14px; }
  input[type=range] { width:100%; accent-color:var(--emerald); }
  .btn { background:var(--emerald); color:#fff; border:none; border-radius:10px; padding:10px 16px; font-weight:600; cursor:pointer; font-size:14px; }
  .btn.sec { background:#E2E8F0; color:#0F172A; }
  .grid { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
  @media(max-width:720px){ .grid{ grid-template-columns:1fr; } }
  canvas { width:100%; border:1px solid var(--border); border-radius:12px; background:#EBF5EE; }
  table { width:100%; border-collapse:collapse; font-size:13px; margin-top:10px; }
  th,td { border:1px solid var(--border); padding:8px; text-align:left; }
  th { background:#ECFDF5; }
</style>
</head>
<body>
<div class="wrap">
  <div class="card">
    <h1>Detektif Sains: Besaran &amp; Pengukuran</h1>
    <p>${CONFIG_GURU.sekolah} · ${CONFIG_GURU.jenjang} · Pendamping: ${CONFIG_GURU.maskot.nama}</p>
    <div class="grid">
      <div>
        <label for="s-nama">Nama Siswa</label>
        <input id="s-nama" type="text" placeholder="Masukkan nama lengkap" />
      </div>
      <div>
        <label for="s-kelas">Kelas &amp; Absen</label>
        <input id="s-kelas" type="text" placeholder="Contoh: VII A / No. 12" />
      </div>
    </div>
  </div>

  <div class="card">
    <h2>Lab Maya: Pengukuran Benda Beraturan &amp; Tak Beraturan (Data Simulasi)</h2>
    <div class="grid">
      <div>
        <canvas id="lab-canvas" width="520" height="320"></canvas>
      </div>
      <div>
        <label for="m-mode">Mode Pengukuran</label>
        <select id="m-mode">
          <option value="reg">Benda Beraturan (Balok Kayu Jati)</option>
          <option value="irreg">Benda Tak Beraturan (Batu Kali Bedadung)</option>
        </select>
        <div id="ctrl-reg">
          <label>Panjang (p): <span id="v-p">5.0</span> cm</label>
          <input id="r-p" type="range" min="1" max="10" step="0.5" value="5" />
          <label>Lebar (l): <span id="v-l">3.0</span> cm</label>
          <input id="r-l" type="range" min="1" max="8" step="0.5" value="3" />
          <label>Tinggi (t): <span id="v-t">2.5</span> cm</label>
          <input id="r-t" type="range" min="1" max="8" step="0.5" value="2.5" />
        </div>
        <div id="ctrl-irreg" style="display:none;">
          <label>Volume Air Awal (V0): <span id="v-v0">80</span> mL</label>
          <input id="r-v0" type="range" min="50" max="120" step="5" value="80" />
          <label>Volume Spesimen: <span id="v-vs">36</span> cm³</label>
          <input id="r-vs" type="range" min="10" max="80" step="2" value="36" />
          <label>Kedalaman Celup: <span id="v-celup">100</span>%</label>
          <input id="r-celup" type="range" min="0" max="100" step="5" value="100" />
        </div>
        <p id="readout" style="font-weight:700;color:#047857;"></p>
        <button class="btn" id="btn-record" type="button">Rekam Data Simulasi</button>
      </div>
    </div>
    <table>
      <thead><tr><th>No</th><th>Jenis</th><th>Keterangan</th><th>Volume (cm³)</th><th>Massa (g)</th></tr></thead>
      <tbody id="tbl-body"></tbody>
    </table>
  </div>

  <div class="card">
    <h2>Kesimpulan &amp; Unduh LKPD PDF</h2>
    <label for="s-kesimpulan">Kesimpulan Hasil Pengukuran</label>
    <textarea id="s-kesimpulan" rows="3" placeholder="Tuliskan kesimpulan pengukuran benda beraturan dan tak beraturan..."></textarea>
    <br /><br />
    <button class="btn" id="btn-pdf" type="button">Unduh LKPD PDF</button>
  </div>
</div>
<script>
const CONFIG = { rhoKayu: 0.70, rhoBatu: 2.60 };
const state = { records: [] };
const $ = (id) => document.getElementById(id);

function drawLab() {
  const c = $('lab-canvas');
  const ctx = c.getContext('2d');
  ctx.clearRect(0,0,c.width,c.height);
  ctx.fillStyle = '#EBF5EE'; ctx.fillRect(0,0,c.width,c.height);
  ctx.fillStyle = '#D4AC7D'; ctx.fillRect(0,245,c.width,75);
  const mode = $('m-mode').value;
  if (mode === 'reg') {
    const p = +$('r-p').value, l = +$('r-l').value, t = +$('r-t').value;
    $('v-p').textContent = p.toFixed(1); $('v-l').textContent = l.toFixed(1); $('v-t').textContent = t.toFixed(1);
    const V = p*l*t, m = V*CONFIG.rhoKayu;
    $('readout').textContent = 'Volume = ' + V.toFixed(2) + ' cm³ · Massa = ' + m.toFixed(1) + ' g';
    ctx.fillStyle = '#B67A42'; ctx.fillRect(90, 235 - t*18, p*22, t*18);
    ctx.strokeStyle = '#78350F'; ctx.strokeRect(90, 235 - t*18, p*22, t*18);
  } else {
    const v0 = +$('r-v0').value, vs = +$('r-vs').value, celup = +$('r-celup').value;
    $('v-v0').textContent = v0; $('v-vs').textContent = vs; $('v-celup').textContent = celup;
    const vAkhir = v0 + (vs * celup / 100), m = vs * CONFIG.rhoBatu;
    $('readout').textContent = 'V0 = ' + v0 + ' mL · V_akhir = ' + vAkhir.toFixed(1) + ' mL · Massa = ' + m.toFixed(1) + ' g';
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(180, 50, 100, 190);
    ctx.strokeStyle = '#334155'; ctx.strokeRect(180, 50, 100, 190);
    const hWater = (vAkhir / 250) * 170;
    ctx.fillStyle = 'rgba(14,165,233,0.55)'; ctx.fillRect(182, 238 - hWater, 96, hWater);
    const rockY = 55 + (celup / 100) * 155;
    ctx.fillStyle = '#64748B'; ctx.beginPath(); ctx.arc(230, rockY, 14 + vs/6, 0, Math.PI*2); ctx.fill();
  }
}

$('m-mode').addEventListener('change', () => {
  const isReg = $('m-mode').value === 'reg';
  $('ctrl-reg').style.display = isReg ? 'block' : 'none';
  $('ctrl-irreg').style.display = isReg ? 'none' : 'block';
  drawLab();
});
['r-p','r-l','r-t','r-v0','r-vs','r-celup'].forEach(id => $(id).addEventListener('input', drawLab));

$('btn-record').addEventListener('click', () => {
  const mode = $('m-mode').value;
  if (mode === 'reg') {
    const p = +$('r-p').value, l = +$('r-l').value, t = +$('r-t').value;
    const V = +(p*l*t).toFixed(2), m = +(V*CONFIG.rhoKayu).toFixed(1);
    state.records.push({ jenis:'Beraturan', ket:'p='+p+', l='+l+', t='+t+' cm', V, m });
  } else {
    const v0 = +$('r-v0').value, vs = +$('r-vs').value;
    const m = +(vs*CONFIG.rhoBatu).toFixed(1);
    state.records.push({ jenis:'Tak Beraturan', ket:'V0='+v0+' mL, V1='+(v0+vs)+' mL', V:vs, m });
  }
  $('tbl-body').innerHTML = state.records.map((r,i) => '<tr><td>'+(i+1)+'</td><td>'+r.jenis+'</td><td>'+r.ket+'</td><td>'+r.V+'</td><td>'+r.m+'</td></tr>').join('');
});

$('btn-pdf').addEventListener('click', () => {
  if (!window.jspdf) { alert('Pustaka PDF memerlukan koneksi internet saat pertama kali dimuat.'); return; }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.setFontSize(14);
  doc.text('LKPD Besaran & Pengukuran - ${CONFIG_GURU.sekolah}', 14, 18);
  doc.setFontSize(10);
  doc.text('Nama: ' + ($('s-nama').value || '-') + ' | Kelas: ' + ($('s-kelas').value || '-'), 14, 28);
  let y = 38;
  doc.text('Data Simulasi:', 14, y); y += 7;
  state.records.forEach((r, i) => {
    doc.text((i+1) + '. ' + r.jenis + ' (' + r.ket + ') -> V=' + r.V + ' cm3, m=' + r.m + ' g', 14, y);
    y += 6;
  });
  y += 6;
  const lines = doc.splitTextToSize('Kesimpulan: ' + ($('s-kesimpulan').value || '-'), 180);
  doc.text(lines, 14, y);
  const safe = ($('s-nama').value || 'Siswa').replace(/[^a-zA-Z0-9]+/g,'_');
  doc.save('LKPD_Besaran_dan_Pengukuran_' + safe + '.pdf');
});
drawLab();
<\/script>
</body>
</html>`;

  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Media_Detektif_Sains_SMPN10Jember.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
