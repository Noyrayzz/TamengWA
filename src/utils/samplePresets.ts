export interface SamplePreset {
  id: 'wa-apk' | 'qris-palsu' | 'bansos-hoaks';
  title: string;
  shortTag: string;
  description: string;
  contextHint: string;
}

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'wa-apk',
    title: 'Undangan Nikah .APK',
    shortTag: 'Screenshot WA',
    description: 'Nomor +62 812-0000-1234 mengirim Undangan_Pernikahan_Resmi.apk (4.8 MB) secara mendesak.',
    contextHint:
      'Simulasi screenshot WhatsApp dari +62 812-0000-1234 mengirim lampiran Undangan_Pernikahan_Resmi.apk (4.8 MB) dengan pesan mendesak.',
  },
  {
    id: 'qris-palsu',
    title: 'QRIS Stiker Tempel',
    shortTag: 'Papan Masjid',
    description: 'Papan QRIS MASJID AL-IKHLAS RT 05 tertempel stiker miring DONASI_CEPAT_889 (PERORANGAN).',
    contextHint:
      'Simulasi papan QRIS MASJID AL-IKHLAS RT 05 yang tertempel stiker miring atas nama perorangan DONASI_CEPAT_889.',
  },
  {
    id: 'bansos-hoaks',
    title: 'Poster Hoaks Bansos',
    shortTag: 'Poster Grup RT',
    description: 'Poster BLT Rp 1.500.000 cair hari ini batas 23:59 WIB meminta rekening, PIN ATM & OTP.',
    contextHint:
      'Simulasi poster hoaks BANSOS BLT Rp 1.500.000 cair hari ini batas 23:59 WIB yang meminta nomor rekening, PIN ATM, dan OTP.',
  },
];

const UI_FONT = '"Plus Jakarta Sans", "Public Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
const MONO_FONT = '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let currentY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

function renderWaApkCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 840;
  canvas.height = 1120;
  const ctx = canvas.getContext('2d')!;

  // Classic WhatsApp warm chat background
  ctx.fillStyle = '#EAE2D7';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle wallpaper pattern
  ctx.fillStyle = 'rgba(15, 23, 42, 0.04)';
  for (let gx = 24; gx < canvas.width; gx += 52) {
    for (let gy = 160; gy < canvas.height - 96; gy += 52) {
      ctx.beginPath();
      ctx.arc(gx + ((gy / 52) % 2) * 18, gy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Android Status Bar
  ctx.fillStyle = '#054D44';
  ctx.fillRect(0, 0, canvas.width, 40);
  ctx.fillStyle = '#E2F2F0';
  ctx.font = `600 19px ${UI_FONT}`;
  ctx.fillText('19:43', 28, 27);
  ctx.textAlign = 'right';
  ctx.fillText('4G · 84%', canvas.width - 28, 27);
  ctx.textAlign = 'left';

  // WhatsApp Header
  ctx.fillStyle = '#075E54';
  ctx.fillRect(0, 40, canvas.width, 108);

  // Back arrow
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(46, 94);
  ctx.lineTo(26, 94);
  ctx.lineTo(38, 82);
  ctx.moveTo(26, 94);
  ctx.lineTo(38, 106);
  ctx.stroke();

  // Unknown avatar silhouette
  ctx.fillStyle = '#CBD5E1';
  ctx.beginPath();
  ctx.arc(98, 94, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#64748B';
  ctx.beginPath();
  ctx.arc(98, 85, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(98, 117, 19, Math.PI, 0);
  ctx.fill();

  // Sender Phone Number & Status
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 30px ${UI_FONT}`;
  ctx.fillText('+62 812-0000-1234', 148, 89);
  ctx.fillStyle = '#CCFBF1';
  ctx.font = `600 20px ${UI_FONT}`;
  ctx.fillText('Bukan di kontak Anda · Online', 148, 120);

  // Unknown Sender Warning Banner
  drawRoundedRect(ctx, 44, 168, canvas.width - 88, 60, 14);
  ctx.fillStyle = '#FEF3C7';
  ctx.fill();
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#78350F';
  ctx.font = `700 20px ${UI_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('Nomor ini tidak tersimpan di daftar kontak Anda', canvas.width / 2, 205);
  ctx.textAlign = 'left';

  // Date chip
  drawRoundedRect(ctx, 345, 248, 150, 38, 10);
  ctx.fillStyle = '#E0F2FE';
  ctx.fill();
  ctx.fillStyle = '#1E293B';
  ctx.font = `700 17px ${UI_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('HARI INI', 420, 273);
  ctx.textAlign = 'left';

  // Bubble 1: Intro message
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.08)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 2;
  drawRoundedRect(ctx, 36, 306, 680, 194, 18);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#0F172A';
  ctx.font = `500 24px ${UI_FONT}`;
  drawWrappedText(
    ctx,
    'Assalamualaikum Pak/Bu, kami mengundang kehadiran Bapak/Ibu di acara pernikahan putra kami besok. Mohon segera buka file undangan resmi di bawah untuk melihat lokasi & daftar tamu:',
    62,
    350,
    628,
    35
  );
  ctx.fillStyle = '#64748B';
  ctx.font = `600 16px ${UI_FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText('19:41', 694, 484);
  ctx.textAlign = 'left';

  // Bubble 2: Malicious .APK Attachment Card
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.1)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  drawRoundedRect(ctx, 36, 522, 700, 236, 18);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Inner APK file card
  drawRoundedRect(ctx, 56, 542, 660, 138, 14);
  ctx.fillStyle = '#F1F5F9';
  ctx.fill();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // High-contrast APK file icon
  drawRoundedRect(ctx, 74, 564, 80, 92, 12);
  ctx.fillStyle = '#15803D';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 23px ${UI_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('APK', 114, 619);
  ctx.textAlign = 'left';

  // Exact filename & size
  ctx.fillStyle = '#0F172A';
  ctx.font = `800 25px ${UI_FONT}`;
  ctx.fillText('Undangan_Pernikahan_Resmi.apk', 172, 602);
  ctx.fillStyle = '#475569';
  ctx.font = `700 20px ${UI_FONT}`;
  ctx.fillText('4.8 MB  ·  Paket Aplikasi Android (.apk)', 172, 638);

  // Download icon button
  ctx.strokeStyle = '#0F766E';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(674, 611, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(674, 598);
  ctx.lineTo(674, 622);
  ctx.moveTo(665, 614);
  ctx.lineTo(674, 624);
  ctx.lineTo(683, 614);
  ctx.stroke();

  // Suspicious install instruction caption
  ctx.fillStyle = '#0F172A';
  ctx.font = `700 22px ${UI_FONT}`;
  ctx.fillText('Klik & Izinkan Instal dari Sumber Ini agar foto terbuka', 62, 722);
  ctx.fillStyle = '#64748B';
  ctx.font = `600 16px ${UI_FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText('19:42', 714, 744);
  ctx.textAlign = 'left';

  // Bubble 3: High-urgency pressure message
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.08)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 2;
  drawRoundedRect(ctx, 36, 780, 680, 174, 18);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#FCA5A5';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#B91C1C';
  ctx.font = `800 24px ${UI_FONT}`;
  drawWrappedText(
    ctx,
    'SEGERA DIBUKA SEKARANG YA PAK/BU! Konfirmasi kehadiran ditutup malam ini jam 21.00 WIB, jangan sampai tidak terdata.',
    62,
    826,
    628,
    35
  );
  ctx.fillStyle = '#64748B';
  ctx.font = `600 16px ${UI_FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText('19:42', 694, 938);
  ctx.textAlign = 'left';

  // Synthetic education note
  ctx.fillStyle = '#475569';
  ctx.font = `600 15px ${UI_FONT}`;
  ctx.fillText('CONTOH SIMULASI EDUKASI TAMENGWA (BUKAN DATA PRIBADI ASLI)', 36, 998);

  // Bottom WA composer bar
  ctx.fillStyle = '#F0F2F5';
  ctx.fillRect(0, 1022, canvas.width, 98);
  drawRoundedRect(ctx, 22, 1040, 704, 62, 31);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.fillStyle = '#94A3B8';
  ctx.font = `500 22px ${UI_FONT}`;
  ctx.fillText('Ketik pesan', 56, 1078);
  ctx.fillStyle = '#00A884';
  ctx.beginPath();
  ctx.arc(778, 1071, 31, 0, Math.PI * 2);
  ctx.fill();

  return canvas;
}

function drawFakeQrMatrix(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, seed: number) {
  const cells = 21;
  const cell = size / cells;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x, y, size, size);

  const drawFinder = (fx: number, fy: number) => {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(x + fx * cell, y + fy * cell, 7 * cell, 7 * cell);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x + (fx + 1) * cell, y + (fy + 1) * cell, 5 * cell, 5 * cell);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(x + (fx + 2) * cell, y + (fy + 2) * cell, 3 * cell, 3 * cell);
  };

  drawFinder(0, 0);
  drawFinder(cells - 7, 0);
  drawFinder(0, cells - 7);

  ctx.fillStyle = '#0F172A';
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= cells - 8;
      const inBottomLeft = r >= cells - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;
      const hash = ((r * 37 + c * 17 + seed * 13) * 2654435761) >>> 0;
      if (hash % 3 === 0 || (r + c + seed) % 5 === 0) {
        ctx.fillRect(x + c * cell, y + r * cell, cell - 0.5, cell - 0.5);
      }
    }
  }
}

function renderQrisPalsuCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 860;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d')!;

  // Warm wooden mosque table backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bgGrad.addColorStop(0, '#D4C3AD');
  bgGrad.addColorStop(1, '#AE9575');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(71, 51, 31, 0.14)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    ctx.beginPath();
    ctx.moveTo(0, i * 44);
    ctx.lineTo(canvas.width, i * 44 + 12);
    ctx.stroke();
  }

  // Acrylic Standee Frame
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.28)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 12;
  drawRoundedRect(ctx, 84, 52, 692, 976, 28);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  drawRoundedRect(ctx, 84, 52, 692, 976, 28);
  ctx.strokeStyle = '#0F766E';
  ctx.lineWidth = 7;
  ctx.stroke();

  // Official Mosque Green Header
  drawRoundedRect(ctx, 84, 52, 692, 224, 24);
  ctx.fillStyle = '#065F46';
  ctx.fill();
  ctx.fillRect(84, 228, 692, 48);

  // Subtle crescent/dome badge top center
  ctx.fillStyle = '#FDE047';
  ctx.beginPath();
  ctx.arc(430, 88, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#065F46';
  ctx.beginPath();
  ctx.arc(435, 85, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#A7F3D0';
  ctx.font = `700 22px ${UI_FONT}`;
  ctx.fillText('KOTAK AMAL DIGITAL RESMI', 430, 128);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 40px ${UI_FONT}`;
  ctx.fillText('MASJID AL-IKHLAS RT 05', 430, 182);

  ctx.fillStyle = '#D1FAE5';
  ctx.font = `600 21px ${UI_FONT}`;
  ctx.fillText('RW 02 · Pengurus DKM Masjid Al-Ikhlas', 430, 220);

  ctx.fillStyle = '#FEF08A';
  ctx.font = `700 19px ${UI_FONT}`;
  ctx.fillText('Pastikan nama penerima: MASJID AL-IKHLAS RT 05', 430, 256);

  // Original official printed QRIS frame (peeking out from underneath)
  ctx.fillStyle = '#0F172A';
  ctx.font = `800 26px ${UI_FONT}`;
  ctx.fillText('QRIS RESMI DKM MASJID', 430, 326);

  drawRoundedRect(ctx, 196, 348, 468, 520, 16);
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#475569';
  ctx.font = `600 18px ${MONO_FONT}`;
  ctx.fillText('NMID: ID102030405060 (DKM MASJID)', 430, 846);

  ctx.globalAlpha = 0.32;
  drawFakeQrMatrix(ctx, 270, 388, 320, 3);
  ctx.globalAlpha = 1;

  // CROOKED FAKE STICKER PASTED ON TOP
  ctx.save();
  ctx.translate(442, 622);
  ctx.rotate((-7 * Math.PI) / 180);

  ctx.shadowColor = 'rgba(0, 0, 0, 0.44)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetX = 8;
  ctx.shadowOffsetY = 10;

  // Sticker white adhesive paper
  ctx.fillStyle = '#FFFDF5';
  ctx.fillRect(-254, -262, 508, 534);
  ctx.shadowColor = 'transparent';

  // Visibly peeled top-right corner fold
  ctx.fillStyle = '#CBD5E1';
  ctx.beginPath();
  ctx.moveTo(206, -262);
  ctx.lineTo(254, -214);
  ctx.lineTo(206, -214);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Sharp outer sticker edge
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 3;
  ctx.strokeRect(-254, -262, 508, 534);

  // Fake red sticker top header
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(-254, -262, 508, 60);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 26px ${UI_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('QRIS · SCAN INFAQ CEPAT', 0, -223);

  // Suspicious personal account name
  ctx.fillStyle = '#0F172A';
  ctx.font = `800 29px ${UI_FONT}`;
  ctx.fillText('DONASI_CEPAT_889', 0, -162);
  ctx.fillStyle = '#B91C1C';
  ctx.font = `800 21px ${UI_FONT}`;
  ctx.fillText('(PERORANGAN) · NMID: ID00000000889', 0, -128);

  // Fake QR matrix
  drawFakeQrMatrix(ctx, -148, -104, 296, 9);

  // Bottom text of sticker
  ctx.fillStyle = '#334155';
  ctx.font = `700 18px ${UI_FONT}`;
  ctx.fillText('STIKER TEMPELAN · SIMULASI QR NON-AKTIF', 0, 232);

  ctx.restore();

  // Footer on standee
  ctx.textAlign = 'center';
  ctx.fillStyle = '#334155';
  ctx.font = `700 19px ${UI_FONT}`;
  ctx.fillText('Dicetak oleh Pengurus DKM Masjid Al-Ikhlas RT 05', 430, 962);
  ctx.fillStyle = '#64748B';
  ctx.font = `600 14px ${UI_FONT}`;
  ctx.fillText('CONTOH SIMULASI EDUKASI TAMENGWA (BUKAN QRIS ASLI)', 430, 998);
  ctx.textAlign = 'left';

  return canvas;
}

function renderBansosHoaksCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 860;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d')!;

  // High-contrast red sensationalist poster background
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#991B1B');
  grad.addColorStop(0.5, '#DC2626');
  grad.addColorStop(1, '#7F1D1D');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Bright yellow top & bottom hazard bars
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(0, 0, canvas.width, 22);
  ctx.fillRect(0, canvas.height - 22, canvas.width, 22);

  // Top banner
  drawRoundedRect(ctx, 110, 52, 640, 62, 14);
  ctx.fillStyle = '#FEF08A';
  ctx.fill();
  ctx.fillStyle = '#7F1D1D';
  ctx.font = `800 26px ${UI_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('PENGUMUMAN PENTING · KHUSUS WARGA RI', 430, 92);

  // Massive Hoax Headline
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 50px ${UI_FONT}`;
  ctx.fillText('BANSOS BLT', 430, 184);
  ctx.fillStyle = '#FDE047';
  ctx.font = `900 72px ${UI_FONT}`;
  ctx.fillText('Rp 1.500.000', 430, 266);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 46px ${UI_FONT}`;
  ctx.fillText('CAIR HARI INI JUGA!', 430, 326);

  // Fake Urgency Countdown Banner
  drawRoundedRect(ctx, 56, 360, 748, 96, 16);
  ctx.fillStyle = '#0F172A';
  ctx.fill();
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#FACC15';
  ctx.font = `800 30px ${UI_FONT}`;
  ctx.fillText('BATAS AKHIR: HARI INI 23:59 WIB', 430, 404);
  ctx.fillStyle = '#FCA5A5';
  ctx.font = `700 21px ${UI_FONT}`;
  ctx.fillText('Lewat jam 23:59 WIB bantuan otomatis HANGUS!', 430, 439);

  // White Card demanding Bank Account, ATM PIN & OTP
  drawRoundedRect(ctx, 56, 488, 748, 328, 22);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  ctx.fillStyle = '#991B1B';
  ctx.font = `800 27px ${UI_FONT}`;
  ctx.fillText('SYARAT PENCAIRAN CEPAT (WAJIB DIISI):', 430, 540);

  ctx.textAlign = 'left';
  const items = [
    '1. Masukkan Nomor Rekening Bank Aktif Anda',
    '2. Masukkan PIN ATM (6 Digit) untuk Validasi',
    '3. Kirim Kode OTP SMS / WhatsApp agar dana cair',
  ];

  items.forEach((line, idx) => {
    const yPos = 602 + idx * 68;
    drawRoundedRect(ctx, 84, yPos - 36, 692, 54, 12);
    ctx.fillStyle = '#FEF2F2';
    ctx.fill();
    ctx.strokeStyle = '#FCA5A5';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.font = `800 24px ${UI_FONT}`;
    ctx.fillText(line, 108, yPos);
  });

  // Suspicious Shortened Link CTA Box
  drawRoundedRect(ctx, 84, 846, 692, 128, 18);
  ctx.fillStyle = '#15803D';
  ctx.fill();
  ctx.strokeStyle = '#FDE047';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 28px ${UI_FONT}`;
  ctx.fillText('KLIK LINK PENDAFTARAN SEKARANG:', 430, 896);
  ctx.fillStyle = '#FEF08A';
  ctx.font = `800 32px ${MONO_FONT}`;
  ctx.fillText('bit.ly/blt-cair-cepat-2026', 430, 946);

  // Footer
  ctx.fillStyle = '#FEF08A';
  ctx.font = `700 19px ${UI_FONT}`;
  ctx.fillText('Teruskan ke 5 Grup WA Keluarga agar segera diproses!', 430, 1012);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.font = `600 14px ${UI_FONT}`;
  ctx.fillText('CONTOH SIMULASI EDUKASI TAMENGWA (BUKAN PROGRAM ASLI)', 430, 1044);
  ctx.textAlign = 'left';

  return canvas;
}

const presetCache: Partial<Record<SamplePreset['id'], { dataUrl: string; base64: string; mimeType: string }>> = {};

export function generatePresetImage(presetId: SamplePreset['id']): {
  dataUrl: string;
  base64: string;
  mimeType: string;
} {
  const cached = presetCache[presetId];
  if (cached) return cached;

  let canvas: HTMLCanvasElement;
  if (presetId === 'wa-apk') {
    canvas = renderWaApkCanvas();
  } else if (presetId === 'qris-palsu') {
    canvas = renderQrisPalsuCanvas();
  } else {
    canvas = renderBansosHoaksCanvas();
  }

  const mimeType = 'image/jpeg';
  const dataUrl = canvas.toDataURL(mimeType, 0.9);
  const base64 = dataUrl.split(',')[1] || '';
  const result = { dataUrl, base64, mimeType };
  presetCache[presetId] = result;
  return result;
}
