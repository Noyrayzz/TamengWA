import React, { useEffect, useRef } from 'react';
import type { RedFlagItem } from '../types';

interface RedFlagsListProps {
  redFlags: RedFlagItem[];
  activeFlagId: string | null;
  scrollTrigger?: number;
  onSelectFlag: (id: string) => void;
  onHoverFlag: (id: string | null) => void;
  hasImageOverlay: boolean;
}

function getSeverityMeta(severity: RedFlagItem['severity']) {
  if (severity === 'TINGGI') {
    return {
      label: 'Bahaya Tinggi',
      numBg: 'bg-red-600 text-white',
      textClass: 'text-red-700',
      activeRing: 'border-red-500 bg-red-50/70 ring-2 ring-red-500/25',
    };
  }
  if (severity === 'SEDANG') {
    return {
      label: 'Perlu Waspada',
      numBg: 'bg-amber-600 text-white',
      textClass: 'text-amber-700',
      activeRing: 'border-amber-500 bg-amber-50/70 ring-2 ring-amber-500/25',
    };
  }
  return {
    label: 'Catatan Verifikasi',
    numBg: 'bg-teal-700 text-white',
    textClass: 'text-teal-700',
    activeRing: 'border-teal-600 bg-teal-50/70 ring-2 ring-teal-600/25',
  };
}

export const RedFlagsList: React.FC<RedFlagsListProps> = ({
  redFlags,
  activeFlagId,
  scrollTrigger = 0,
  onSelectFlag,
  onHoverFlag,
  hasImageOverlay,
}) => {
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (!activeFlagId || scrollTrigger === 0) return;
    const node = cardRefs.current[activeFlagId];
    if (node) {
      node.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeFlagId, scrollTrigger]);

  if (redFlags.length === 0) {
    return null;
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-4">
        <h3 className="text-base font-bold text-slate-900">
          Rincian Tanda Bahaya ({redFlags.length} Temuan)
        </h3>
        {hasImageOverlay && (
          <p className="text-xs text-slate-500">
            Ketuk kartu untuk menyorot lokasinya di gambar
          </p>
        )}
      </div>

      <div className="space-y-3">
        {redFlags.map((flag, idx) => {
          const isActive = activeFlagId === flag.id;
          const meta = getSeverityMeta(flag.severity);

          return (
            <button
              key={flag.id}
              ref={(el) => {
                cardRefs.current[flag.id] = el;
              }}
              type="button"
              onClick={() => onSelectFlag(flag.id)}
              onMouseEnter={() => onHoverFlag(flag.id)}
              onMouseLeave={() => onHoverFlag(null)}
              className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer focus-visible:ring-2 focus-visible:ring-teal-700 ${
                isActive
                  ? meta.activeRing
                  : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <span
                  className={`w-7 h-7 rounded-lg font-mono text-sm font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums ${meta.numBg}`}
                >
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs mb-1">
                    <span className={`font-bold ${meta.textClass}`}>{meta.label}</span>
                    <span aria-hidden="true" className="text-slate-400">
                      ·
                    </span>
                    <span className="font-medium text-slate-600">{flag.manipulationTactic}</span>
                  </div>
                  <h4 className="text-sm sm:text-base font-bold text-slate-900 mb-1">
                    {flag.title}
                  </h4>
                  <p className="text-sm text-slate-700 leading-relaxed">{flag.explanation}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
