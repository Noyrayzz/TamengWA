import React from 'react';
import { Clock, FileAudio, Image as ImageIcon, MessageSquareText, Trash2 } from 'lucide-react';
import type { RiskLevel, ScanHistoryItem } from '../types';
import { formatIndonesianTime } from '../utils/media';

interface HistorySectionProps {
  items: ScanHistoryItem[];
  activeHistoryId: string | null;
  onSelectItem: (item: ScanHistoryItem) => void;
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
}

function getRiskLabel(level: RiskLevel): { text: string; className: string } {
  if (level === 'BAHAYA') return { text: 'BAHAYA', className: 'text-red-700 font-bold' };
  if (level === 'WASPADA') return { text: 'WASPADA', className: 'text-amber-700 font-bold' };
  return { text: 'PERLU VERIFIKASI', className: 'text-teal-800 font-bold' };
}

export const HistorySection: React.FC<HistorySectionProps> = ({
  items,
  activeHistoryId,
  onSelectItem,
  onDeleteItem,
  onClearAll,
}) => {
  return (
    <section
      id="riwayat"
      aria-label="Riwayat pemeriksaan lokal"
      className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Riwayat Pemeriksaan di Perangkat Ini</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tersimpan lokal di browser Anda tanpa akun · Bisa dihapus kapan saja
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-red-700 hover:bg-red-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Hapus Semua
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="py-8 px-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 text-center">
          <Clock className="w-6 h-6 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-700">Belum ada riwayat pemeriksaan</p>
          <p className="text-xs text-slate-500 mt-1">
            Setiap hasil pemeriksaan akan muncul di sini agar mudah dibuka kembali untuk ditunjukkan ke keluarga.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
          {items.map((item) => {
            const risk = getRiskLabel(item.result.riskLevel);
            const isSelected = activeHistoryId === item.id;
            return (
              <div
                key={item.id}
                className={`flex items-center gap-3 p-3.5 transition-colors ${
                  isSelected ? 'bg-teal-50/70' : 'bg-white hover:bg-slate-50'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectItem(item)}
                  className="flex-1 min-w-0 flex items-center gap-3.5 text-left cursor-pointer"
                >
                  {item.previewImage ? (
                    <img
                      src={item.previewImage}
                      alt={item.label}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-lg object-cover border border-slate-200 bg-slate-100 shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center shrink-0">
                      {item.mode === 'audio' ? (
                        <FileAudio className="w-5 h-5" />
                      ) : item.mode === 'text' ? (
                        <MessageSquareText className="w-5 h-5" />
                      ) : (
                        <ImageIcon className="w-5 h-5" />
                      )}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                      <span className={risk.className}>{risk.text}</span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="font-mono tabular-nums font-semibold text-slate-700">
                        Skor {item.result.riskScore}/100
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="text-slate-500">{formatIndonesianTime(item.createdAt)}</span>
                    </div>
                    <p className="text-sm font-bold text-slate-900 truncate mt-0.5">
                      {item.result.headline || item.label}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{item.result.scamCategory}</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onDeleteItem(item.id)}
                  aria-label={`Hapus riwayat ${item.label}`}
                  className="min-h-[40px] min-w-[40px] rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
