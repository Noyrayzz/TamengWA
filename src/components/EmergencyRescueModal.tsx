import React, { useEffect } from 'react';
import { Check, LifeBuoy, Phone, X } from 'lucide-react';
import type { EmergencyStep } from '../types';

export const DEFAULT_EMERGENCY_STEPS: EmergencyStep[] = [
  {
    id: 'def-1',
    title: 'Putuskan internet & aktifkan Mode Pesawat segera',
    detail:
      'Matikan Wi-Fi dan data seluler di HP orang tua agar file .apk atau tautan berbahaya berhenti mengirim SMS OTP secara diam-diam.',
  },
  {
    id: 'def-2',
    title: 'Jangan buka m-Banking dulu — hapus aplikasi mencurigakan',
    detail:
      'Masuk ke Pengaturan > Aplikasi, cari aplikasi yang baru terpasang (misal "Undangan", "Resi", atau tanpa nama), lalu Hapus Instalasi (Uninstall).',
  },
  {
    id: 'def-3',
    title: 'Hubungi Call Center Bank resmi dari HP anggota keluarga lain',
    detail:
      'Minta pemblokiran sementara kartu ATM & m-Banking jika sudah terlanjur memasukkan PIN, OTP, atau menginstal .apk.',
    officialContact: 'HaloBCA 1500888 · BRI 1500017 · Mandiri 14000 · BNI 1500046 · BSI 14040',
  },
  {
    id: 'def-4',
    title: 'Laporkan transaksi ke IASC OJK secepat mungkin',
    detail:
      'Jika sudah terlanjur transfer atau scan QRIS palsu, segera laporkan kronologi & bukti transfer agar dana bisa segera diblokir.',
    officialContact: 'IASC OJK 157 / iasc.ojk.go.id',
  },
  {
    id: 'def-5',
    title: 'Ganti PIN, kata sandi m-Banking & akun WhatsApp',
    detail:
      'Lakukan penggantian password email, m-Banking, dan aktifkan Verifikasi Dua Langkah (PIN 6 digit) di WhatsApp dari perangkat yang bersih.',
  },
  {
    id: 'def-6',
    title: 'Kabari keluarga & laporkan tautan/rekening penipu',
    detail:
      'Beri tahu grup keluarga agar tidak ada yang ikut tertipu, lalu laporkan tautan ke Komdigi dan rekening penipu ke CekRekening.',
    officialContact: 'Komdigi aduankonten.id · CekRekening cekrekening.id · Polisi 110',
  },
];

interface EmergencyRescueModalProps {
  isOpen: boolean;
  onClose: () => void;
  steps: EmergencyStep[];
  checkedIds: Record<string, boolean>;
  onToggleStep: (id: string) => void;
  onResetChecks: () => void;
}

export const EmergencyRescueModal: React.FC<EmergencyRescueModalProps> = ({
  isOpen,
  onClose,
  steps,
  checkedIds,
  onToggleStep,
  onResetChecks,
}) => {
  const activeSteps = steps.length > 0 ? steps : DEFAULT_EMERGENCY_STEPS;
  const completedCount = activeSteps.filter((s) => checkedIds[s.id]).length;
  const progressPct = Math.round((completedCount / activeSteps.length) * 100);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rescue-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[92vh] bg-white rounded-t-3xl sm:rounded-2xl shadow-xl border border-slate-200 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 bg-red-50 border-b border-red-200 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0 mt-0.5">
              <LifeBuoy className="w-5 h-5" />
            </div>
            <div>
              <h2 id="rescue-modal-title" className="text-lg sm:text-xl font-extrabold text-slate-900">
                Panduan Penyelamatan Darurat
              </h2>
              <p className="text-xs sm:text-sm text-red-900 mt-0.5">
                Tetap tenang. Ikuti dan centang 6 langkah ini satu per satu bersama orang tua.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan darurat"
            className="min-h-[40px] min-w-[40px] rounded-lg hover:bg-red-100 text-slate-700 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="px-5 sm:px-6 py-3.5 border-b border-slate-200 bg-white">
          <div className="flex items-center justify-between text-xs sm:text-sm font-semibold mb-2">
            <span className="text-slate-700 tabular-nums">
              Kemajuan: {completedCount} dari {activeSteps.length} langkah selesai
            </span>
            <span className="font-mono tabular-nums text-teal-800">{progressPct}%</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-teal-700 rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Checkable Steps */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 space-y-2.5">
          {activeSteps.map((step, index) => {
            const isChecked = Boolean(checkedIds[step.id]);
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => onToggleStep(step.id)}
                className={`w-full text-left p-4 rounded-xl border transition-colors flex items-start gap-3.5 cursor-pointer ${
                  isChecked
                    ? 'bg-emerald-50/70 border-emerald-200'
                    : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                    isChecked
                      ? 'bg-teal-700 border-teal-700 text-white'
                      : 'bg-white border-slate-300 text-transparent'
                  }`}
                >
                  <Check className="w-4 h-4" />
                </span>
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm sm:text-base font-bold leading-snug ${
                      isChecked ? 'text-teal-900 line-through' : 'text-slate-900'
                    }`}
                  >
                    {index + 1}. {step.title}
                  </p>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">{step.detail}</p>
                  {step.officialContact && (
                    <p className="text-xs font-semibold text-teal-800 mt-1.5 tabular-nums">
                      Kontak resmi: {step.officialContact}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Emergency Quick Call Footer */}
        <div className="px-5 sm:px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="tel:157"
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>IASC OJK 157</span>
            </a>
            <a
              href="tel:110"
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Polisi 110</span>
            </a>
          </div>

          <div className="flex items-center gap-2">
            {completedCount > 0 && (
              <button
                type="button"
                onClick={onResetChecks}
                className="min-h-[42px] px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Ulangi Centang
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-sm font-semibold text-slate-800 cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
