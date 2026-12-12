import React, { useEffect, useState } from 'react';
import { Check, Code2, Copy, X } from 'lucide-react';
import type { TamengAnalysisResult } from '../types';

interface HowAiWorksModalProps {
  isOpen: boolean;
  onClose: () => void;
  liveResult: TamengAnalysisResult | null;
  modelName: string | null;
  analyzedAt: string | null;
}

export const HowAiWorksModal: React.FC<HowAiWorksModalProps> = ({
  isOpen,
  onClose,
  liveResult,
  modelName,
  analyzedAt,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const jsonPayload = liveResult
    ? JSON.stringify(
        {
          model: modelName || 'gemini-4-hydrogen',
          analyzedAt: analyzedAt || undefined,
          structuredOutput: liveResult,
        },
        null,
        2
      )
    : null;

  const handleCopyJson = async () => {
    if (!jsonPayload) return;
    try {
      await navigator.clipboard.writeText(jsonPayload);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="how-ai-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-3xl max-h-[90vh] bg-white rounded-t-3xl sm:rounded-2xl shadow-xl border border-slate-200 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-700/10 text-teal-800 flex items-center justify-center shrink-0">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <h2 id="how-ai-modal-title" className="text-lg font-extrabold text-slate-900">
                Cara Kerja AI &amp; Bukti Output Terstruktur
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Transparansi analisis multimodal Gemini Flash dengan skema JSON ketat
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal Cara Kerja AI"
            className="min-h-[40px] min-w-[40px] rounded-lg hover:bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-700">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <p className="font-bold text-slate-900 mb-1">1. Privasi Perangkat</p>
              <p className="leading-relaxed">
                Tanpa login. Gambar diperkecil di perangkat (&lt;1280px) dan riwayat hanya tersimpan lokal di browser Anda.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <p className="font-bold text-slate-900 mb-1">2. Deteksi Spasial box_2d</p>
              <p className="leading-relaxed">
                Model multimodal mengembalikan koordinat 0–1000 untuk melingkari elemen mencurigakan langsung di gambar.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <p className="font-bold text-slate-900 mb-1">3. Pagar Keamanan</p>
              <p className="leading-relaxed">
                Kontak resmi dikunci ke direktori terverifikasi (OJK, Komdigi, Bank, Polri) dan tidak pernah mengklaim 100% aman.
              </p>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <h3 className="text-sm font-bold text-slate-900">
                Output JSON Langsung dari Gemini ({modelName || 'gemini-4-hydrogen'})
              </h3>
              {jsonPayload && (
                <button
                  type="button"
                  onClick={() => void handleCopyJson()}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-teal-700" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'JSON Tersalin' : 'Salin JSON'}</span>
                </button>
              )}
            </div>

            {jsonPayload ? (
              <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs leading-relaxed overflow-x-auto max-h-[360px] overflow-y-auto">
                {jsonPayload}
              </pre>
            ) : (
              <div className="p-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-center">
                <p className="text-sm font-semibold text-slate-800 mb-1">
                  Belum ada pemeriksaan aktif
                </p>
                <p className="text-xs text-slate-600">
                  Klik salah satu Contoh Nyata (1-Klik) atau unggah gambar/pesan terlebih dahulu untuk melihat output JSON langsung dari Gemini di sini.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="px-5 sm:px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
