import React, { useMemo, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import type { RedFlagItem } from '../types';

interface InteractiveImageOverlayProps {
  imageUrl: string;
  altText: string;
  redFlags: RedFlagItem[];
  activeFlagId: string | null;
  onSelectFlag: (id: string) => void;
  onHoverFlag: (id: string | null) => void;
  showBoxes: boolean;
  onToggleBoxes: () => void;
}

interface PositionedBox {
  flag: RedFlagItem;
  displayIndex: number;
  x: number;
  y: number;
  w: number;
  h: number;
  area: number;
}

function getSeverityStroke(severity: RedFlagItem['severity']) {
  if (severity === 'TINGGI') {
    return {
      stroke: '#DC2626',
      fillIdle: 'rgba(220, 38, 38, 0.14)',
      fillActive: 'rgba(220, 38, 38, 0.30)',
      badgeBg: '#DC2626',
    };
  }
  if (severity === 'SEDANG') {
    return {
      stroke: '#D97706',
      fillIdle: 'rgba(217, 119, 6, 0.14)',
      fillActive: 'rgba(217, 119, 6, 0.30)',
      badgeBg: '#D97706',
    };
  }
  return {
    stroke: '#0F766E',
    fillIdle: 'rgba(15, 118, 110, 0.12)',
    fillActive: 'rgba(15, 118, 110, 0.28)',
    badgeBg: '#0F766E',
  };
}

export const InteractiveImageOverlay: React.FC<InteractiveImageOverlayProps> = ({
  imageUrl,
  altText,
  redFlags,
  activeFlagId,
  onSelectFlag,
  onHoverFlag,
  showBoxes,
  onToggleBoxes,
}) => {
  // Track natural image aspect ratio so SVG viewBox matches 1:1 with zero badge/text distortion
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number }>({ w: 1000, h: 1000 });

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
    }
  };

  // Sort largest-to-smallest area in DOM order so smaller nested boxes render last (higher z-index) and stay clickable
  const sortedBoxes = useMemo<PositionedBox[]>(() => {
    const { w: imgW, h: imgH } = naturalSize;
    const items: PositionedBox[] = [];
    redFlags.forEach((flag, idx) => {
      if (!flag.box_2d || flag.box_2d.length !== 4) return;
      const [rawYmin, rawXmin, rawYmax, rawXmax] = flag.box_2d;
      const ymin = Math.max(0, Math.min(1000, Math.min(rawYmin, rawYmax)));
      const ymax = Math.max(0, Math.min(1000, Math.max(rawYmin, rawYmax)));
      const xmin = Math.max(0, Math.min(1000, Math.min(rawXmin, rawXmax)));
      const xmax = Math.max(0, Math.min(1000, Math.max(rawXmin, rawXmax)));

      const x = (xmin / 1000) * imgW;
      const y = (ymin / 1000) * imgH;
      const w = Math.max((14 / 1000) * imgW, ((xmax - xmin) / 1000) * imgW);
      const h = Math.max((14 / 1000) * imgH, ((ymax - ymin) / 1000) * imgH);

      items.push({
        flag,
        displayIndex: idx + 1,
        x,
        y,
        w,
        h,
        area: w * h,
      });
    });

    return items.sort((a, b) => b.area - a.area);
  }, [redFlags, naturalSize]);

  const hasBoxes = sortedBoxes.length > 0;
  const baseUnit = Math.min(naturalSize.w, naturalSize.h);
  const badgeSize = Math.max(30, Math.round(baseUnit * 0.048));
  const cornerRadius = Math.max(8, Math.round(baseUnit * 0.012));

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-slate-900 truncate">Area Tanda Bahaya pada Gambar</h3>
          <p className="text-xs text-slate-500">
            {hasBoxes
              ? 'Ketuk kotak bernomor untuk menyorot penjelasannya'
              : 'Pratinjau gambar yang diperiksa'}
          </p>
        </div>

        {hasBoxes && (
          <button
            type="button"
            onClick={onToggleBoxes}
            className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            {showBoxes ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showBoxes ? 'Sembunyikan' : 'Tampilkan'}</span>
          </button>
        )}
      </div>

      <div className="p-3 sm:p-4 bg-slate-100/80 flex items-center justify-center">
        <div className="relative inline-block max-w-full rounded-xl overflow-hidden shadow-xs border border-slate-200 bg-white leading-none">
          <img
            src={imageUrl}
            alt={altText}
            onLoad={handleImageLoad}
            referrerPolicy="no-referrer"
            className="block max-h-[580px] w-auto max-w-full h-auto select-none"
          />

          {showBoxes && hasBoxes && (
            <svg
              viewBox={`0 0 ${naturalSize.w} ${naturalSize.h}`}
              preserveAspectRatio="xMidYMid meet"
              className="absolute inset-0 w-full h-full"
              aria-label="Penanda visual tanda bahaya"
            >
              {sortedBoxes.map((box) => {
                const isActive = activeFlagId === box.flag.id;
                const colors = getSeverityStroke(box.flag.severity);
                const badgeX = Math.max(6, Math.min(naturalSize.w - badgeSize - 6, box.x));
                const badgeY =
                  box.y >= badgeSize + 6
                    ? box.y - badgeSize - 2
                    : Math.min(naturalSize.h - badgeSize - 6, box.y + 6);

                return (
                  <g
                    key={box.flag.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Temuan nomor ${box.displayIndex}: ${box.flag.title}`}
                    className="cursor-pointer focus:outline-none"
                    style={{ pointerEvents: 'all' }}
                    onClick={() => onSelectFlag(box.flag.id)}
                    onMouseEnter={() => onHoverFlag(box.flag.id)}
                    onMouseLeave={() => onHoverFlag(null)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectFlag(box.flag.id);
                      }
                    }}
                  >
                    {/* Crisp white halo behind bounding stroke for high contrast on red/yellow posters */}
                    <rect
                      x={box.x}
                      y={box.y}
                      width={box.w}
                      height={box.h}
                      rx={cornerRadius}
                      ry={cornerRadius}
                      fill="none"
                      stroke="#FFFFFF"
                      strokeOpacity={isActive ? 0.95 : 0.78}
                      strokeWidth={isActive ? 9 : 6}
                      vectorEffect="non-scaling-stroke"
                    />
                    <rect
                      x={box.x}
                      y={box.y}
                      width={box.w}
                      height={box.h}
                      rx={cornerRadius}
                      ry={cornerRadius}
                      fill={isActive ? colors.fillActive : colors.fillIdle}
                      stroke={colors.stroke}
                      strokeWidth={isActive ? 4.5 : 2.8}
                      vectorEffect="non-scaling-stroke"
                    />

                    {/* Proportionally accurate numbered badge */}
                    <rect
                      x={badgeX}
                      y={badgeY}
                      width={badgeSize}
                      height={badgeSize}
                      rx={Math.round(badgeSize * 0.24)}
                      ry={Math.round(badgeSize * 0.24)}
                      fill={colors.badgeBg}
                      stroke="#FFFFFF"
                      strokeWidth={2.5}
                      vectorEffect="non-scaling-stroke"
                    />
                    <text
                      x={badgeX + badgeSize / 2}
                      y={badgeY + badgeSize / 2 + 1}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#FFFFFF"
                      fontSize={Math.round(badgeSize * 0.58)}
                      fontWeight="800"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                    >
                      {box.displayIndex}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      </div>

      {hasBoxes && (
        <div className="px-4 py-2.5 border-t border-slate-100 bg-white flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
          <span className="font-semibold text-slate-800">{sortedBoxes.length} titik ditandai</span>
          <span aria-hidden="true">·</span>
          <span>Merah: Bahaya Tinggi</span>
          <span aria-hidden="true">·</span>
          <span>Kuning: Waspada</span>
        </div>
      )}
    </div>
  );
};
