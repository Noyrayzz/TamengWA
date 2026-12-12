import React, { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import type { WaReplies } from '../types';

interface WaReplyBoxProps {
  replies: WaReplies;
}

type ReplyTone = keyof WaReplies;

const REPLY_TABS: Array<{ key: ReplyTone; label: string; hint: string }> = [
  {
    key: 'keSesepuh',
    label: 'Ke Sesepuh Keluarga',
    hint: 'Nada sangat santun, menghormati orang tua & anti-baper',
  },
  {
    key: 'keGrupRT',
    label: 'Ke Grup RT/RW',
    hint: 'Nada tenang dan informatif untuk peringatan bersama warga',
  },
  {
    key: 'singkatPadat',
    label: 'Singkat & Padat',
    hint: 'Peringatan cepat 2–3 baris agar langsung dibaca',
  },
];

export const WaReplyBox: React.FC<WaReplyBoxProps> = ({ replies }) => {
  const [activeTone, setActiveTone] = useState<ReplyTone>('keSesepuh');
  const [drafts, setDrafts] = useState<WaReplies>(replies);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setDrafts(replies);
    setCopied(false);
  }, [replies]);

  const activeText = drafts[activeTone] || '';
  const activeMeta = REPLY_TABS.find((t) => t.key === activeTone) || REPLY_TABS[0];
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(activeText)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback copy
      const el = document.createElement('textarea');
      el.value = activeText;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
      <div className="mb-4">
        <h3 className="text-base font-bold text-slate-900">Balasan Grup WA Santun (Anti-Baper)</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Bantu luruskan pesan di grup keluarga tanpa membuat yang meneruskan merasa malu
        </p>
      </div>

      {/* 3 Segmented Tabs */}
      <div
        role="tablist"
        aria-label="Pilih gaya bahasa balasan WhatsApp"
        className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl mb-3"
      >
        {REPLY_TABS.map((tab) => (
          <button
            key={tab.key}
            role="tab"
            type="button"
            aria-selected={activeTone === tab.key}
            onClick={() => {
              setActiveTone(tab.key);
              setCopied(false);
            }}
            className={`min-h-[42px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTone === tab.key
                ? 'bg-white text-teal-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <p className="text-xs text-slate-500 mb-2.5">{activeMeta.hint}</p>

      <textarea
        aria-label={`Teks balasan ${activeMeta.label}`}
        rows={5}
        value={activeText}
        onChange={(e) =>
          setDrafts((prev) => ({
            ...prev,
            [activeTone]: e.target.value,
          }))
        }
        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm sm:text-base text-slate-900 leading-relaxed focus:bg-white focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 outline-none resize-y"
      />

      <div className="mt-3.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-teal-700" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Pesan Tersalin!' : 'Salin Pesan'}</span>
        </button>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
        >
          <ExternalLink className="w-4 h-4 shrink-0" />
          <span>Buka di WhatsApp</span>
        </a>
      </div>
    </div>
  );
};
