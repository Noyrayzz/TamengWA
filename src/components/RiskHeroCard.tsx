import React from 'react';
import { AlertOctagon, AlertTriangle, LifeBuoy, RotateCcw, ShieldCheck } from 'lucide-react';
import type { TamengAnalysisResult } from '../types';

interface RiskHeroCardProps {
  result: TamengAnalysisResult;
  onOpenEmergency: () => void;
  onNewScan: () => void;
}

const RISK_STYLES = {
  BAHAYA: {
    label: 'BAHAYA — INDIKASI KUAT PENIPUAN',
    shortLabel: 'BAHAYA',
    surface: 'bg-red-50/70 border-red-200',
    badgeBg: 'bg-red-600 text-white',
    gaugeStroke: '#DC2626',
    gaugeTrack: '#FEE2E2',
    scoreText: 'text-red-700',
    Icon: AlertOctagon,
  },
  WASPADA: {
    label: 'WASPADA — BANYAK TANDA MENCURIGAKAN',
    shortLabel: 'WASPADA',
    surface: 'bg-amber-50/70 border-amber-200',
    badgeBg: 'bg-amber-600 text-white',
    gaugeStroke: '#D97706',
    gaugeTrack: '#FEF3C7',
    scoreText: 'text-amber-700',
    Icon: AlertTriangle,
  },
  PERLU_VERIFIKASI: {
    label: 'PERLU VERIFIKASI — TETAP CEK KANAL RESMI',
    shortLabel: 'PERLU VERIFIKASI',
    surface: 'bg-emerald-50/70 border-emerald-200',
    badgeBg: 'bg-teal-700 text-white',
    gaugeStroke: '#0F766E',
    gaugeTrack: '#D1FAE5',
    scoreText: 'text-teal-800',
    Icon: ShieldCheck,
  },
} as const;

export const RiskHeroCard: React.FC<RiskHeroCardProps> = ({ result, onOpenEmergency, onNewScan }) => {
  const theme = RISK_STYLES[result.riskLevel] || RISK_STYLES.PERLU_VERIFIKASI;
  const Icon = theme.Icon;

  const clampedScore = Math.max(0, Math.min(100, result.riskScore));
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  // Semi-circle 240-degree arc
  const arcFraction = 240 / 360;
  const arcLength = circumference * arcFraction;
  const filledLength = arcLength * (clampedScore / 100);

  return (
    <div className={`rounded-2xl border p-5 sm:p-6 ${theme.surface}`}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
        {/* Radial Risk Score Gauge */}
        <div className="relative w-28 h-28 shrink-0 flex items-center justify-center self-center sm:self-start">
          <svg viewBox="0 0 112 112" className="w-28 h-28" aria-hidden="true">
            <circle
              cx="56"
              cy="56"
              r={radius}
              fill="none"
              stroke={theme.gaugeTrack}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${arcLength} ${circumference}`}
              transform="rotate(150 56 56)"
            />
            <circle
              cx="56"
              cy="56"
              r={radius}
              fill="none"
              stroke={theme.gaugeStroke}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${filledLength} ${circumference}`}
              transform="rotate(150 56 56)"
              className="transition-all duration-500"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center pt-1">
            <span className={`text-3xl font-extrabold font-mono tabular-nums leading-none ${theme.scoreText}`}>
              {clampedScore}
            </span>
            <span className="text-[11px] font-semibold text-slate-600 mt-1">dari 100</span>
          </div>
        </div>

        {/* Main Verdict Copy */}
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-bold tracking-tight ${theme.badgeBg}`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{theme.shortLabel}</span>
            </span>
            <span aria-hidden="true" className="text-slate-400">
              ·
            </span>
            <span className="font-semibold text-slate-700">{result.scamCategory}</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">{result.headline}</h2>

          {result.riskLevel === 'PERLU_VERIFIKASI' && (
            <p className="text-sm font-medium text-teal-900">
              Tidak ditemukan pola penipuan umum — tetap verifikasi kanal resmi sebelum mengirim uang atau data pribadi.
            </p>
          )}
        </div>
      </div>

      {/* Primary Rescue CTA + Secondary Action */}
      <div className="mt-5 pt-4 border-t border-slate-900/10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <button
          type="button"
          onClick={onOpenEmergency}
          className="min-h-[48px] px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 active:scale-[0.99] text-white text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
        >
          <LifeBuoy className="w-5 h-5 shrink-0" />
          <span>Aduh, Orang Tua Terlanjur Klik!</span>
        </button>

        <button
          type="button"
          onClick={onNewScan}
          className="min-h-[46px] px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4 shrink-0" />
          <span>Periksa Pesan Lain</span>
        </button>
      </div>
    </div>
  );
};
