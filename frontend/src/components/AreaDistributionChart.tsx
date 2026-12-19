import React from 'react';
import type { DesignResponse } from '../types';

interface AreaDistributionChartProps {
  design: DesignResponse;
}

const CATEGORY_META: Record<string, { label: string; color: string }> = {
  bedroom: { label: 'Bedrooms', color: 'bg-indigo-500' },
  living: { label: 'Living / Lounge', color: 'bg-emerald-500' },
  drawing: { label: 'Drawing Room', color: 'bg-violet-500' },
  kitchen: { label: 'Kitchen', color: 'bg-amber-500' },
  bathroom: { label: 'Bathrooms', color: 'bg-cyan-500' },
  parking: { label: 'Car Parking', color: 'bg-slate-500' },
  balcony: { label: 'Balcony / Terrace', color: 'bg-green-500' },
  garden: { label: 'Lawn / Garden', color: 'bg-lime-600' },
  staircase: { label: 'Circulation / Stairs', color: 'bg-purple-500' },
};

export const AreaDistributionChart: React.FC<AreaDistributionChartProps> = ({ design }) => {
  const totals: Record<string, number> = {};
  let grandTotal = 0;

  for (const fl of design.floors) {
    for (const room of fl.rooms) {
      totals[room.type] = (totals[room.type] || 0) + room.area;
      grandTotal += room.area;
    }
  }

  const entries = Object.entries(totals)
    .sort((a, b) => b[1] - a[1])
    .map(([type, area]) => ({
      type,
      area: Math.round(area * 10) / 10,
      pct: grandTotal > 0 ? Math.round((area / grandTotal) * 1000) / 10 : 0,
      meta: CATEGORY_META[type] || { label: type, color: 'bg-slate-400' },
    }));

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-slate-900">Room Area Distribution</h3>
        <span className="text-xs font-medium text-slate-500">
          Total: {Math.round(grandTotal)} sq ft
        </span>
      </div>

      {/* Stacked Progress Bar */}
      <div className="h-3.5 w-full rounded-full overflow-hidden flex bg-slate-100 mb-5">
        {entries.map((item) => (
          <div
            key={item.type}
            style={{ width: `${item.pct}%` }}
            className={`${item.meta.color} transition-all duration-500`}
            title={`${item.meta.label}: ${item.area} sq ft (${item.pct}%)`}
          />
        ))}
      </div>

      {/* Breakdown List */}
      <div className="space-y-3">
        {entries.map((item) => (
          <div key={item.type} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 font-medium text-slate-700">
                <span className={`w-2.5 h-2.5 rounded-full ${item.meta.color}`} />
                {item.meta.label}
              </span>
              <span className="text-slate-600 font-semibold">
                {item.area} sq ft <span className="text-slate-400 font-normal">({item.pct}%)</span>
              </span>
            </div>
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${item.meta.color}`}
                style={{ width: `${item.pct}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
