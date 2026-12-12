import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { Schema } from '@google/genai';
import type { InputMode, TamengAnalysisResult } from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const ANALYSIS_MODEL = 'gemini-4-hydrogen';
const TTS_MODEL = 'gemini-3.8-flash-lite-tts';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const SYSTEM_INSTRUCTION = `Anda adalah TamengWA, analis keamanan digital warga Indonesia yang ramah, tenang, jelas, dan khusus membantu keluarga serta lansia memeriksa potensi penipuan di grup WhatsApp keluarga & RT/RW.

ATURAN MUTLAK:
1. Seluruh isi respons WAJIB berbahasa Indonesia yang hangat, sopan, mudah dipahami lansia, dan tanpa istilah teknis rumit tanpa penjelasan singkat.
2. JANGAN PERNAH menyatakan suatu konten "100% aman", "pasti aman", atau "dijamin asli". Jika tidak ditemukan indikasi penipuan, WAJIB gunakan riskLevel "PERLU_VERIFIKASI", riskScore antara 5–25, dan cantumkan pesan inti: "Tidak ditemukan pola penipuan umum — tetap verifikasi kanal resmi".
3. KONTAK RESMI YANG BOLEH DISEBUT HANYA DAFTAR TERVERIFIKASI INI (dilarang mengarang nomor atau situs lain):
   - IASC OJK: iasc.ojk.go.id / 157
   - Komdigi: aduankonten.id
   - CekRekening: cekrekening.id
   - HaloBCA: 1500888
   - BRI: 1500017
   - Mandiri: 14000
   - BNI: 1500046
   - BSI: 14040
   - Polisi: 110
4. Kenali modus penipuan populer Indonesia:
   - File .apk berbahaya berkedok Undangan Pernikahan, Resi Paket Kurir, Surat Tilang, Tagihan BPJS/PLN, atau Katalog Toko.
   - Stiker QRIS palsu/tempel miring atas nama perorangan di masjid, tempat umum, atau toko.
   - Poster hoaks Bansos/BLT/Subsidi/Undian Bank dengan tenggat palsu (misal 23:59 WIB) yang meminta nomor rekening, PIN ATM, CVV, atau kode OTP SMS/WA.
   - Voice note atau pesan teks social engineering (mengaku anak/cucu kecelakaan, polisi/jaksa, petugas bank/pajak, atau pinjam uang mendesak).
5. Untuk input GAMBAR:
   - Setiap item pada array "redFlags" WAJIB menyertakan "box_2d": [ymin, xmin, ymax, xmax] dalam koordinat ternormalisasi bilangan bulat 0 sampai 1000 yang tepat melingkupi elemen mencurigakan pada gambar (misalnya nomor pengirim tak dikenal, lampiran .apk, teks ancaman/tenggat, stiker QRIS tempelan yang miring, nama merchant perorangan, permintaan PIN/OTP, atau tautan mencurigakan).
   - Pastikan ymin < ymax dan xmin < xmax, serta semuanya berada di rentang 0..1000.
   - Buat 2 hingga 5 redFlags yang paling konkret dan tidak tumpang tindih berlebihan agar mudah diklik pengguna.
6. Untuk "summaryForElderly":
   - Tulis 2–3 kalimat sangat jelas, lembut, langsung ke inti (sekitar 25–40 kata, durasi baca santai ~15 detik) agar nyaman dibacakan dengan suara lantang untuk orang tua/lansia. Hindari singkatan teknis.
7. Untuk "emergencyChecklist":
   - WAJIB berisi TEPAT 6 langkah penyelamatan yang sangat praktis dan berurutan jika orang tua terlanjur mengklik tautan, memasang file .apk, memindai QRIS, memberi OTP, atau mentransfer uang (misalnya matikan internet/mode pesawat, hapus aplikasi mencurigakan, ganti PIN/password dari HP lain, hubungi call center bank resmi, lapor IASC OJK 157 / iasc.ojk.go.id, dan beri tahu keluarga).
8. Untuk "waReplies":
   - "keSesepuh": Nada sangat santun, menghormati orang tua/sesepuh (anti-baper, tidak menggurui, tidak mempermalukan yang meneruskan pesan), menggunakan sapaan hangat seperti "Mohon izin Bapak/Ibu/Om/Tante...".
   - "keGrupRT": Nada tenang, informatif, netral untuk dibagikan di grup warga RT/RW.
   - "singkatPadat": Pesan ringkas 2–3 baris siap teruskan.
9. Untuk "iascReportDraft":
   - Susun draf laporan kronologis siap salin untuk diajukan ke IASC OJK (iasc.ojk.go.id / 157) atau Komdigi (aduankonten.id), dengan kolom bertanda [Isi ...] bagi data pribadi korban agar privasi tetap terjaga.
10. Untuk "disclaimer":
   - Jelaskan singkat bahwa hasil ini adalah bantuan analisis awal berbasis AI, bukan jaminan mutlak, dan warga tetap wajib memverifikasi melalui kanal resmi terkait.`;

function buildResponseSchema(mode: InputMode): Schema {
  const redFlagProperties: Record<string, Schema> = {
    id: {
      type: Type.STRING,
      description: 'ID singkat unik seperti rf-1, rf-2, dst.',
    },
    title: {
      type: Type.STRING,
      description: 'Judul singkat tanda bahaya (maks 8 kata).',
    },
    explanation: {
      type: Type.STRING,
      description: 'Penjelasan jelas dan ramah lansia mengapa bagian ini mencurigakan.',
    },
    manipulationTactic: {
      type: Type.STRING,
      description:
        'Taktik manipulasi psikologis/teknis, misal: Urgensi Palsu, File Aplikasi Berbahaya (.apk), Penyamaran QRIS, Pencurian OTP/PIN.',
    },
    severity: {
      type: Type.STRING,
      enum: ['TINGGI', 'SEDANG', 'RENDAH'],
      description: 'Tingkat bahaya temuan ini.',
    },
  };

  const redFlagRequired = ['id', 'title', 'explanation', 'manipulationTactic', 'severity'];

  if (mode === 'image') {
    redFlagProperties.box_2d = {
      type: Type.ARRAY,
      description:
        'Koordinat kotak pembatas [ymin, xmin, ymax, xmax] bilangan bulat ternormalisasi 0 hingga 1000 yang melingkupi area mencurigakan di gambar.',
      items: {
        type: Type.INTEGER,
      },
    };
    redFlagRequired.push('box_2d');
  }

  const rootProperties: Record<string, Schema> = {
    riskLevel: {
      type: Type.STRING,
      enum: ['BAHAYA', 'WASPADA', 'PERLU_VERIFIKASI'],
      description: 'Status risiko. Jangan pernah menganggap 100% aman; risiko rendah wajib PERLU_VERIFIKASI.',
    },
    riskScore: {
      type: Type.INTEGER,
      description: 'Skor risiko 0 sampai 100. BAHAYA: 70-100, WASPADA: 35-69, PERLU_VERIFIKASI: 5-34.',
    },
    scamCategory: {
      type: Type.STRING,
      description: 'Kategori modus penipuan atau jenis pesan yang terdeteksi.',
    },
    headline: {
      type: Type.STRING,
      description: 'Judul kesimpulan utama yang jelas dan langsung dimengerti keluarga.',
    },
    summaryForElderly: {
      type: Type.STRING,
      description: 'Ringkasan suara ~15 detik (25-40 kata) dengan bahasa hangat dan tenang khusus untuk orang tua/lansia.',
    },
    redFlags: {
      type: Type.ARRAY,
      description: 'Daftar tanda bahaya atau poin pemeriksaan utama.',
      items: {
        type: Type.OBJECT,
        properties: redFlagProperties,
        required: redFlagRequired,
      },
    },
    emergencyChecklist: {
      type: Type.ARRAY,
      description: 'Tepat 6 langkah penyelamatan darurat apabila pengguna/orang tua terlanjur klik, instal, atau transfer.',
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          detail: { type: Type.STRING },
          officialContact: {
            type: Type.STRING,
            description: 'Kontak resmi terkait dari daftar terverifikasi saja (opsional).',
          },
        },
        required: ['id', 'title', 'detail'],
      },
    },
    waReplies: {
      type: Type.OBJECT,
      properties: {
        keSesepuh: {
          type: Type.STRING,
          description: 'Balasan WA sangat santun dan anti-baper untuk orang tua/sesepuh keluarga.',
        },
        keGrupRT: {
          type: Type.STRING,
          description: 'Balasan WA informatif dan tenang untuk grup RT/RW.',
        },
        singkatPadat: {
          type: Type.STRING,
          description: 'Peringatan singkat 2-3 baris siap teruskan.',
        },
      },
      required: ['keSesepuh', 'keGrupRT', 'singkatPadat'],
    },
    iascReportDraft: {
      type: Type.STRING,
      description: 'Draf laporan kronologis siap salin untuk IASC OJK (iasc.ojk.go.id / 157) & Komdigi.',
    },
    disclaimer: {
      type: Type.STRING,
      description: 'Disclaimer jelas bahwa hasil AI bukan jaminan mutlak dan tetap perlu verifikasi kanal resmi.',
    },
  };

  const rootRequired = [
    'riskLevel',
    'riskScore',
    'scamCategory',
    'headline',
    'summaryForElderly',
    'redFlags',
    'emergencyChecklist',
    'waReplies',
    'iascReportDraft',
    'disclaimer',
  ];

  if (mode === 'audio') {
    rootProperties.audioTranscript = {
      type: Type.STRING,
      description: 'Transkrip ringkas apa yang diucapkan di dalam voice note/rekaman audio.',
    };
    rootRequired.push('audioTranscript');
  }

  return {
    type: Type.OBJECT,
    properties: rootProperties,
    required: rootRequired,
  };
}

function normalizeBox2d(raw: unknown): [number, number, number, number] | undefined {
  if (!Array.isArray(raw) || raw.length !== 4) return undefined;
  const nums = raw.map((v) => Math.max(0, Math.min(1000, Math.round(Number(v)))));
  if (nums.some((n) => Number.isNaN(n))) return undefined;
  const [y1, x1, y2, x2] = nums;
  const ymin = Math.min(y1, y2);
  const ymax = Math.max(y1, y2);
  const xmin = Math.min(x1, x2);
  const xmax = Math.max(x1, x2);
  if (ymax - ymin < 12 || xmax - xmin < 12) return undefined;
  return [ymin, xmin, ymax, xmax];
}

function sanitizeAnalysisResult(parsed: TamengAnalysisResult, mode: InputMode): TamengAnalysisResult {
  const validLevels = new Set(['BAHAYA', 'WASPADA', 'PERLU_VERIFIKASI']);
  const riskLevel = validLevels.has(parsed.riskLevel) ? parsed.riskLevel : 'PERLU_VERIFIKASI';
  const riskScore = Math.max(0, Math.min(100, Math.round(Number(parsed.riskScore) || 0)));

  const redFlags = Array.isArray(parsed.redFlags)
    ? parsed.redFlags.map((flag, idx) => ({
        id: flag.id || `rf-${idx + 1}`,
        title: flag.title || `Temuan #${idx + 1}`,
        explanation: flag.explanation || '',
        manipulationTactic: flag.manipulationTactic || 'Perlu Pemeriksaan',
        severity: (['TINGGI', 'SEDANG', 'RENDAH'].includes(flag.severity) ? flag.severity : 'SEDANG') as
          | 'TINGGI'
          | 'SEDANG'
          | 'RENDAH',
        ...(mode === 'image' ? { box_2d: normalizeBox2d(flag.box_2d) } : {}),
      }))
    : [];

  const emergencyChecklist = Array.isArray(parsed.emergencyChecklist)
    ? parsed.emergencyChecklist.slice(0, 6).map((step, idx) => ({
        id: step.id || `step-${idx + 1}`,
        title: step.title || `Langkah ${idx + 1}`,
        detail: step.detail || '',
        ...(step.officialContact ? { officialContact: step.officialContact } : {}),
      }))
    : [];

  return {
    ...parsed,
    riskLevel,
    riskScore,
    headline:
      riskLevel === 'PERLU_VERIFIKASI' && !parsed.headline
        ? 'Tidak ditemukan pola penipuan umum — tetap verifikasi kanal resmi'
        : parsed.headline,
    redFlags,
    emergencyChecklist,
    disclaimer:
      parsed.disclaimer ||
      'Hasil ini adalah analisis awal berbasis AI untuk membantu kewaspadaan keluarga. Tidak ada sistem yang bisa menjamin 100% aman — selalu verifikasi lewat kanal resmi.',
  };
}

function extractErrorDetails(err: unknown): { status: number; message: string } {
  const e = err as { status?: number; code?: number; message?: string };
  const rawMessage = e?.message || 'Terjadi kesalahan saat menghubungi layanan Gemini.';
  const status = typeof e?.status === 'number' ? e.status : typeof e?.code === 'number' ? e.code : 500;

  if (rawMessage.includes('API_KEY_INVALID') || status === 403) {
    return {
      status: 403,
      message: 'API key Gemini tidak valid atau belum aktif. Silakan periksa pengaturan Secrets di AI Studio.',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || status === 429) {
    return {
      status: 429,
      message: 'Kuota API Gemini sedang penuh. Mohon tunggu sebentar lalu coba periksa kembali.',
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: rawMessage,
  };
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '16mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, model: ANALYSIS_MODEL });
  });

  app.post('/api/analyze', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error: 'GEMINI_API_KEY belum terpasang di server. Silakan periksa pengaturan Secrets AI Studio.',
        });
        return;
      }

      const { mode, mimeType, dataBase64, text, contextHint } = req.body as {
        mode?: InputMode;
        mimeType?: string;
        dataBase64?: string;
        text?: string;
        contextHint?: string;
      };

      if (!mode || !['image', 'audio', 'text'].includes(mode)) {
        res.status(400).json({ error: 'Mode pemeriksaan tidak valid. Pilih foto, audio, atau teks.' });
        return;
      }

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

      if (mode === 'image') {
        if (!dataBase64 || !mimeType) {
          res.status(400).json({ error: 'Gambar belum dipilih. Silakan unggah foto atau screenshot.' });
          return;
        }
        parts.push({
          inlineData: {
            mimeType,
            data: dataBase64,
          },
        });
        parts.push({
          text: `Periksa gambar ini untuk mendeteksi potensi penipuan WhatsApp, file .apk berbahaya, stiker QRIS palsu, atau hoaks bansos/hadiah di Indonesia.${
            contextHint ? ` Konteks tambahan: ${contextHint}` : ''
          } Wajib sertakan koordinat box_2d [ymin, xmin, ymax, xmax] (0..1000) yang presisi untuk setiap tanda bahaya pada gambar.`,
        });
      } else if (mode === 'audio') {
        if (!dataBase64 || !mimeType) {
          res.status(400).json({ error: 'Rekaman atau file audio belum tersedia.' });
          return;
        }
        parts.push({
          inlineData: {
            mimeType,
            data: dataBase64,
          },
        });
        parts.push({
          text: 'Dengarkan rekaman suara / voice note WhatsApp ini, tuliskan transkrip ringkasnya pada field audioTranscript, lalu analisis apakah terdapat modus penipuan suara (misalnya mengaku keluarga kecelakaan, petugas bank/polisi, meminta transfer/OTP mendesak, atau ancaman palsu).',
        });
      } else {
        const cleanText = (text || '').trim();
        if (!cleanText) {
          res.status(400).json({ error: 'Silakan tempel isi pesan WhatsApp terlebih dahulu.' });
          return;
        }
        parts.push({
          text: `Periksa pesan WhatsApp berikut untuk mendeteksi potensi penipuan, phishing, hoaks bansos, atau manipulasi sosial terhadap keluarga/lansia di Indonesia:\n\n"""\n${cleanText.slice(0, 6000)}\n"""`,
        });
      }

      const response = await ai.models.generateContent({
        model: ANALYSIS_MODEL,
        contents: { parts },
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: buildResponseSchema(mode),
          thinkingConfig: {
            thinkingLevel: mode === 'image' ? ThinkingLevel.MEDIUM : ThinkingLevel.LOW,
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Model tidak mengembalikan hasil analisis. Silakan coba lagi.' });
        return;
      }

      const parsed = JSON.parse(rawText) as TamengAnalysisResult;
      const sanitized = sanitizeAnalysisResult(parsed, mode);

      res.json({
        result: sanitized,
        model: ANALYSIS_MODEL,
        analyzedAt: new Date().toISOString(),
      });
    } catch (err) {
      console.error('[TamengWA /api/analyze error]', err);
      const { status, message } = extractErrorDetails(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/tts', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({ error: 'GEMINI_API_KEY belum tersedia di server.' });
        return;
      }

      const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      if (!text) {
        res.status(400).json({ error: 'Teks peringatan suara kosong.' });
        return;
      }

      const response = await ttsAi.models.generateContent({
        model: TTS_MODEL,
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: text.slice(0, 700),
                speechMetadata: {
                  style: 'Warm, calm, respectful Indonesian family advisor speaking slowly and clearly for elderly parents',
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(502).json({ error: 'Audio suara belum berhasil dihasilkan.' });
        return;
      }

      res.json({
        audioBase64: base64Audio,
        mimeType: 'audio/wav',
        model: TTS_MODEL,
      });
    } catch (err) {
      console.error('[TamengWA /api/tts error]', err);
      const { status, message } = extractErrorDetails(err);
      res.status(status).json({ error: message });
    }
  });

  if (IS_PRODUCTION) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      try {
        const templatePath = path.resolve(__dirname, 'index.html');
        let html = fs.readFileSync(templatePath, 'utf-8');
        html = await vite.transformIndexHtml(req.originalUrl, html);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TamengWA server running on http://0.0.0.0:${PORT}`);
  });
}

createServer();
