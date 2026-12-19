import React, { useRef, useState } from 'react';
import {
  Armchair,
  Download,
  Maximize2,
  Minimize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { DesignResponse, Room } from '../types';
import { downloadSvgAsPng } from '../utils/export';

interface FloorPlanSVGProps {
  design: DesignResponse;
  svgRef?: React.RefObject<SVGSVGElement | null>;
}

const ROOM_COLORS: Record<string, { fill: string; stroke: string; text: string; badge: string }> = {
  bedroom: { fill: '#eef2ff', stroke: '#4f46e5', text: '#312e81', badge: '#c7d2fe' },
  bathroom: { fill: '#ecfeff', stroke: '#0891b2', text: '#164e63', badge: '#a5f3fc' },
  kitchen: { fill: '#fffbeb', stroke: '#d97706', text: '#78350f', badge: '#fde68a' },
  living: { fill: '#ecfdf5', stroke: '#059669', text: '#064e3b', badge: '#a7f3d0' },
  drawing: { fill: '#f5f3ff', stroke: '#7c3aed', text: '#4c1d95', badge: '#ddd6fe' },
  parking: { fill: '#f1f5f9', stroke: '#475569', text: '#1e293b', badge: '#cbd5e1' },
  balcony: { fill: '#f0fdf4', stroke: '#16a34a', text: '#14532d', badge: '#bbf7d0' },
  garden: { fill: '#dcfce7', stroke: '#15803d', text: '#14532d', badge: '#86efac' },
  staircase: { fill: '#faf5ff', stroke: '#9333ea', text: '#581c87', badge: '#e9d5ff' },
};

const DEFAULT_STYLE = { fill: '#f8fafc', stroke: '#475569', text: '#1e293b', badge: '#e2e8f0' };

export const FloorPlanSVG: React.FC<FloorPlanSVGProps> = ({ design, svgRef }) => {
  const internalRef = useRef<SVGSVGElement | null>(null);
  const activeSvgRef = svgRef || internalRef;

  const [activeFloorIdx, setActiveFloorIdx] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [showFurniture, setShowFurniture] = useState(true);

  const floor = design.floors[activeFloorIdx] || design.floors[0];
  const plotW = design.plot_dimensions.width;
  const plotL = design.plot_dimensions.length;

  // Scale feet to SVG units
  const SCALE = 18; // 18 px per foot
  const PAD_LEFT = 64;
  const PAD_RIGHT = 48;
  const PAD_TOP = 60;
  const PAD_BOTTOM = 68;

  const drawW = plotW * SCALE;
  const drawH = plotL * SCALE;
  const vbW = drawW + PAD_LEFT + PAD_RIGHT;
  const vbH = drawH + PAD_TOP + PAD_BOTTOM;

  const handlePngDownload = async () => {
    if (!activeSvgRef.current) return;
    setDownloading(true);
    try {
      const slug = design.project_name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      await downloadSvgAsPng(
        activeSvgRef.current,
        `${slug}-floor-${floor.floor_number}.png`
      );
    } finally {
      setDownloading(false);
    }
  };

  const renderOpenings = (room: Room) => {
    const rx = PAD_LEFT + room.x * SCALE;
    const ry = PAD_TOP + room.y * SCALE;
    const rw = room.width * SCALE;
    const rl = room.length * SCALE;

    return (
      <g key={`openings-${room.name}-${room.x}-${room.y}`}>
        {/* Windows */}
        {room.windows?.map((win, idx) => {
          const winPx = win.width * SCALE;
          if (win.wall === 'top' || win.wall === 'bottom') {
            const wx = rx + rw * win.offset - winPx / 2;
            const wy = win.wall === 'top' ? ry : ry + rl;
            return (
              <g key={`w-${idx}`}>
                <line x1={wx} y1={wy} x2={wx + winPx} y2={wy} stroke="#ffffff" strokeWidth={5} />
                <line x1={wx} y1={wy - 1.5} x2={wx + winPx} y2={wy - 1.5} stroke="#0284c7" strokeWidth={1.5} />
                <line x1={wx} y1={wy + 1.5} x2={wx + winPx} y2={wy + 1.5} stroke="#0284c7" strokeWidth={1.5} />
              </g>
            );
          } else {
            const wx = win.wall === 'left' ? rx : rx + rw;
            const wy = ry + rl * win.offset - winPx / 2;
            return (
              <g key={`w-${idx}`}>
                <line x1={wx} y1={wy} x2={wx} y2={wy + winPx} stroke="#ffffff" strokeWidth={5} />
                <line x1={wx - 1.5} y1={wy} x2={wx - 1.5} y2={wy + winPx} stroke="#0284c7" strokeWidth={1.5} />
                <line x1={wx + 1.5} y1={wy} x2={wx + 1.5} y2={wy + winPx} stroke="#0284c7" strokeWidth={1.5} />
              </g>
            );
          }
        })}

        {/* Doors */}
        {room.doors?.map((door, idx) => {
          const dPx = Math.min(door.width * SCALE, (door.wall === 'top' || door.wall === 'bottom' ? rw : rl) * 0.65);
          if (door.wall === 'top' || door.wall === 'bottom') {
            const dx = rx + rw * door.offset;
            const dy = door.wall === 'top' ? ry : ry + rl;
            const swingDir = door.wall === 'top' ? 1 : -1;
            const arcY = dy + swingDir * dPx * 0.7;
            return (
              <g key={`d-${idx}`}>
                <line x1={dx} y1={dy} x2={dx + dPx} y2={dy} stroke="#ffffff" strokeWidth={5} />
                {room.type !== 'parking' && (
                  <>
                    <line x1={dx} y1={dy} x2={dx} y2={arcY} stroke="#0f172a" strokeWidth={1.4} />
                    <path
                      d={`M ${dx} ${arcY} A ${dPx * 0.7} ${dPx * 0.7} 0 0 ${swingDir > 0 ? 0 : 1} ${dx + dPx * 0.7} ${dy}`}
                      fill="none"
                      stroke="#64748b"
                      strokeWidth={1}
                      strokeDasharray="2 2"
                    />
                  </>
                )}
              </g>
            );
          } else {
            const dx = door.wall === 'left' ? rx : rx + rw;
            const dy = ry + rl * door.offset;
            const swingDir = door.wall === 'left' ? 1 : -1;
            const arcX = dx + swingDir * dPx * 0.7;
            return (
              <g key={`d-${idx}`}>
                <line x1={dx} y1={dy} x2={dx} y2={dy + dPx} stroke="#ffffff" strokeWidth={5} />
                <line x1={dx} y1={dy} x2={arcX} y2={dy} stroke="#0f172a" strokeWidth={1.4} />
                <path
                  d={`M ${arcX} ${dy} A ${dPx * 0.7} ${dPx * 0.7} 0 0 ${swingDir > 0 ? 1 : 0} ${dx} ${dy + dPx * 0.7}`}
                  fill="none"
                  stroke="#64748b"
                  strokeWidth={1}
                  strokeDasharray="2 2"
                />
              </g>
            );
          }
        })}
      </g>
    );
  };

  const containerClasses = isFullscreen
    ? 'fixed inset-0 z-50 bg-slate-900/90 backdrop-blur-sm p-4 sm:p-8 flex flex-col'
    : 'bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col';

  return (
    <div className={containerClasses}>
      {/* Toolbar */}
      <div className="px-4 py-3 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 rounded-t-2xl">
        <div className="flex items-center gap-2">
          {design.floors.map((fl, idx) => (
            <button
              key={fl.floor_number}
              onClick={() => setActiveFloorIdx(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                idx === activeFloorIdx
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {fl.label}
            </button>
          ))}
          <span className="hidden sm:inline-block text-xs text-slate-400 ml-2">
            Scale: 1 ft = {SCALE}px
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setShowFurniture((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
              showFurniture
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
            title="Toggle Schematic Furniture"
          >
            <Armchair className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Furniture</span>
          </button>
          <button
            onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))}
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 border border-slate-200"
            title="Zoom Out"
            aria-label="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs font-semibold text-slate-600 w-12 text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))}
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 border border-slate-200"
            title="Zoom In"
            aria-label="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoom(1)}
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 border border-slate-200"
            title="Reset View"
            aria-label="Reset View"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 border border-slate-200"
            title={isFullscreen ? 'Exit Full-screen' : 'Full-screen Mode'}
            aria-label="Toggle Full-screen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button
            onClick={handlePngDownload}
            disabled={downloading}
            className="ml-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            {downloading ? 'Exporting...' : 'PNG'}
          </button>
        </div>
      </div>

      {/* Interactive Blueprint Canvas */}
      <div
        className={`flex-1 overflow-auto bg-slate-50/80 p-4 flex items-center justify-center ${
          isFullscreen ? 'rounded-b-2xl' : 'min-h-[440px] max-h-[650px]'
        }`}
      >
        <div
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: 'center center',
            transition: 'transform 150ms ease-out',
          }}
        >
          <svg
            ref={activeSvgRef}
            viewBox={`0 0 ${vbW} ${vbH}`}
            className="w-full max-w-[760px] h-auto bg-white rounded-xl shadow-sm border border-slate-200"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern id="arch-grid" width={SCALE} height={SCALE} patternUnits="userSpaceOnUse">
                <path
                  d={`M ${SCALE} 0 L 0 0 0 ${SCALE}`}
                  fill="none"
                  stroke="#f1f5f9"
                  strokeWidth="0.8"
                />
              </pattern>
            </defs>

            {/* Background & Grid */}
            <rect width={vbW} height={vbH} fill="#ffffff" />
            <rect x={PAD_LEFT} y={PAD_TOP} width={drawW} height={drawH} fill="url(#arch-grid)" />

            {/* Top Dimension Line (Plot Width) */}
            <g stroke="#64748b" strokeWidth="1.2">
              <line x1={PAD_LEFT} y1={PAD_TOP - 24} x2={PAD_LEFT + drawW} y2={PAD_TOP - 24} />
              <line x1={PAD_LEFT} y1={PAD_TOP - 30} x2={PAD_LEFT} y2={PAD_TOP - 18} />
              <line x1={PAD_LEFT + drawW} y1={PAD_TOP - 30} x2={PAD_LEFT + drawW} y2={PAD_TOP - 18} />
            </g>
            <rect
              x={PAD_LEFT + drawW / 2 - 42}
              y={PAD_TOP - 34}
              width={84}
              height={20}
              rx={4}
              fill="#ffffff"
            />
            <text
              x={PAD_LEFT + drawW / 2}
              y={PAD_TOP - 20}
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="#0f172a"
            >
              {plotW} ft (Width)
            </text>

            {/* Left Dimension Line (Plot Length) */}
            <g stroke="#64748b" strokeWidth="1.2">
              <line x1={PAD_LEFT - 26} y1={PAD_TOP} x2={PAD_LEFT - 26} y2={PAD_TOP + drawH} />
              <line x1={PAD_LEFT - 32} y1={PAD_TOP} x2={PAD_LEFT - 20} y2={PAD_TOP} />
              <line x1={PAD_LEFT - 32} y1={PAD_TOP + drawH} x2={PAD_LEFT - 20} y2={PAD_TOP + drawH} />
            </g>
            <text
              x={PAD_LEFT - 32}
              y={PAD_TOP + drawH / 2}
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="#0f172a"
              transform={`rotate(-90 ${PAD_LEFT - 32} ${PAD_TOP + drawH / 2})`}
            >
              {plotL} ft (Length)
            </text>

            {/* Rooms */}
            {floor.rooms.map((room, idx) => {
              const rx = PAD_LEFT + room.x * SCALE;
              const ry = PAD_TOP + room.y * SCALE;
              const rw = room.width * SCALE;
              const rl = room.length * SCALE;
              const palette = ROOM_COLORS[room.type] || DEFAULT_STYLE;

              const minDim = Math.min(rw, rl);
              const titleSize = minDim < 75 ? 9 : minDim < 110 ? 10.5 : 12;
              const subSize = minDim < 75 ? 7.5 : 9;

              return (
                <g key={`${room.name}-${idx}`}>
                  {/* Room Fill */}
                  <rect
                    x={rx}
                    y={ry}
                    width={rw}
                    height={rl}
                    fill={palette.fill}
                    stroke="#334155"
                    strokeWidth={2}
                  />

                  {/* Subtle architectural details for special room types */}
                  {room.type === 'staircase' && (
                    <g stroke={palette.stroke} strokeWidth="0.9" opacity="0.55">
                      {[0.2, 0.35, 0.5, 0.65, 0.8].map((t, i) => (
                        <line
                          key={i}
                          x1={rx + 4}
                          y1={ry + rl * t}
                          x2={rx + rw - 4}
                          y2={ry + rl * t}
                        />
                      ))}
                    </g>
                  )}

                  {room.type === 'parking' && (
                    <rect
                      x={rx + 8}
                      y={ry + 10}
                      width={Math.max(10, rw - 16)}
                      height={Math.max(10, rl - 20)}
                      fill="none"
                      stroke="#94a3b8"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                      rx={4}
                    />
                  )}

                  {/* Schematic Architectural Furniture */}
                  {showFurniture && rw > 52 && rl > 52 && (
                    <g opacity="0.35" stroke={palette.stroke} fill="none" strokeWidth="1.1">
                      {room.type === 'bedroom' && (
                        <>
                          <rect
                            x={rx + rw * 0.25}
                            y={ry + 8}
                            width={rw * 0.5}
                            height={Math.min(rl * 0.45, 52)}
                            rx={3}
                            fill="#ffffff"
                          />
                          <rect
                            x={rx + rw * 0.29}
                            y={ry + 11}
                            width={rw * 0.19}
                            height={10}
                            rx={2}
                          />
                          <rect
                            x={rx + rw * 0.52}
                            y={ry + 11}
                            width={rw * 0.19}
                            height={10}
                            rx={2}
                          />
                        </>
                      )}
                      {(room.type === 'living' || room.type === 'drawing') && (
                        <>
                          <rect
                            x={rx + 10}
                            y={ry + 10}
                            width={Math.min(rw * 0.48, 70)}
                            height={14}
                            rx={3}
                            fill="#ffffff"
                          />
                          <rect
                            x={rx + 10}
                            y={ry + 28}
                            width={14}
                            height={Math.min(rl * 0.35, 42)}
                            rx={3}
                            fill="#ffffff"
                          />
                          <rect
                            x={rx + 32}
                            y={ry + 32}
                            width={24}
                            height={16}
                            rx={2}
                          />
                        </>
                      )}
                      {room.type === 'kitchen' && (
                        <>
                          <path
                            d={`M ${rx + 4} ${ry + 4} H ${rx + rw - 4} V ${ry + 18} H ${rx + 18} V ${ry + rl - 4} H ${rx + 4} Z`}
                            fill="#ffffff"
                          />
                          <circle cx={rx + rw - 16} cy={ry + 11} r={3} />
                          <circle cx={rx + rw - 26} cy={ry + 11} r={3} />
                        </>
                      )}
                      {room.type === 'bathroom' && (
                        <>
                          <rect x={rx + 6} y={ry + 6} width={14} height={10} rx={3} fill="#ffffff" />
                          <ellipse cx={rx + rw - 14} cy={ry + 12} rx={5} ry={7} fill="#ffffff" />
                        </>
                      )}
                      {room.type === 'garden' && (
                        <>
                          <circle cx={rx + 18} cy={ry + 18} r={7} fill="#86efac" />
                          <circle cx={rx + rw - 18} cy={ry + rl - 18} r={8} fill="#86efac" />
                        </>
                      )}
                    </g>
                  )}

                  {/* Room Label & Dimensions */}
                  <text
                    x={rx + rw / 2}
                    y={ry + rl / 2 - 4}
                    textAnchor="middle"
                    fontSize={titleSize}
                    fontWeight="700"
                    fill={palette.text}
                  >
                    {room.name}
                  </text>
                  <text
                    x={rx + rw / 2}
                    y={ry + rl / 2 + 10}
                    textAnchor="middle"
                    fontSize={subSize}
                    fontWeight="500"
                    fill="#475569"
                  >
                    {room.width}&apos; × {room.length}&apos; ({room.area} sq ft)
                  </text>
                </g>
              );
            })}

            {/* Exterior Plot Perimeter Wall */}
            <rect
              x={PAD_LEFT}
              y={PAD_TOP}
              width={drawW}
              height={drawH}
              fill="none"
              stroke="#0f172a"
              strokeWidth={4.5}
            />

            {/* Schematic Doors & Windows */}
            {floor.rooms.map((room) => renderOpenings(room))}

            {/* North Compass Rose */}
            <g transform={`translate(${vbW - 26}, 28)`}>
              <circle cx="0" cy="0" r="14" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
              <polygon points="0,-10 3.5,2 0,-1 -3.5,2" fill="#059669" />
              <text x="0" y="10" textAnchor="middle" fontSize="7" fontWeight="800" fill="#334155">
                N
              </text>
            </g>

            {/* Street / Front & Rear Indicators */}
            <text
              x={PAD_LEFT + drawW / 2}
              y={PAD_TOP + drawH + 28}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill="#059669"
              letterSpacing="1.5"
            >
              ▲ STREET / FRONT ELEVATION ▲
            </text>
          </svg>
        </div>
      </div>

      {/* Legend */}
      <div className="px-4 py-2.5 bg-white border-t border-slate-100 flex flex-wrap items-center gap-4 text-[11px] text-slate-600">
        <span className="font-semibold text-slate-700">Legend:</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-[#eef2ff] border border-[#4f46e5]" /> Bedroom
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-[#ecfeff] border border-[#0891b2]" /> Bathroom
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-[#ecfdf5] border border-[#059669]" /> Living / Lounge
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-[#fffbeb] border border-[#d97706]" /> Kitchen
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-[#f5f3ff] border border-[#7c3aed]" /> Drawing Room
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-[#f1f5f9] border border-[#475569]" /> Parking
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-[#0284c7]" /> Window
        </span>
      </div>
    </div>
  );
};
