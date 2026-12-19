import React, { useRef, useState } from 'react';
import {
  BookmarkCheck,
  CheckCircle2,
  FileDown,
  Lightbulb,
  PlusCircle,
  Save,
  Sparkles,
} from 'lucide-react';
import { AreaDistributionChart } from '../components/AreaDistributionChart';
import { FloorPlanSVG } from '../components/FloorPlanSVG';
import type { DesignResponse } from '../types';
import { downloadDesignPdf } from '../utils/export';

interface ResultsPageProps {
  design: DesignResponse;
  onSaveProject: () => Promise<void>;
  onGenerateAnother: () => void;
  isSaved: boolean;
  saving: boolean;
}

export const ResultsPage: React.FC<ResultsPageProps> = ({
  design,
  onSaveProject,
  onGenerateAnother,
  isSaved,
  saving,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [exportingPdf, setExportingPdf] = useState(false);

  const handleDownloadPdf = async () => {
    setExportingPdf(true);
    try {
      await downloadDesignPdf(design, svgRef.current);
    } finally {
      setExportingPdf(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Actions */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
              {design.style}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-emerald-600" />
              {design.generation_source === 'gemini' ? 'Gemini AI' : 'Local Architect Engine'}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            {design.project_name}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Plot Size: {design.plot_dimensions.width} ft × {design.plot_dimensions.length} ft (
            {design.plot_dimensions.area_sqft.toLocaleString()} sq ft) · {design.floors.length}{' '}
            {design.floors.length === 1 ? 'Floor' : 'Floors'}
          </p>
        </div>

        {/* Three Required Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={onSaveProject}
            disabled={isSaved || saving}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              isSaved
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs'
            } disabled:opacity-80`}
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="w-4 h-4" />
                Project Saved
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Project'}
              </>
            )}
          </button>

          <button
            onClick={handleDownloadPdf}
            disabled={exportingPdf}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-all cursor-pointer disabled:opacity-60"
          >
            <FileDown className="w-4 h-4" />
            {exportingPdf ? 'Generating PDF...' : 'Download PDF'}
          </button>

          <button
            onClick={onGenerateAnother}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            Generate Another Design
          </button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Total Plot Area</p>
          <p className="text-xl font-extrabold text-slate-900 mt-1">
            {design.area_utilization.total_plot_area.toLocaleString()} sq ft
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Total Construction Area</p>
          <p className="text-xl font-extrabold text-emerald-600 mt-1">
            {design.area_utilization.total_built_area.toLocaleString()} sq ft
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Ground Coverage</p>
          <p className="text-xl font-extrabold text-slate-900 mt-1">
            {design.area_utilization.utilization_percentage}%
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Open / Outdoor Area</p>
          <p className="text-xl font-extrabold text-slate-900 mt-1">
            {design.area_utilization.open_area.toLocaleString()} sq ft
          </p>
        </div>
      </div>

      {/* Main Content Grid: SVG Floor Plan + Analytics */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-6">
          <FloorPlanSVG design={design} svgRef={svgRef} />

          {/* Room Dimensions Table */}
          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Room Dimensions Schedule</h3>
              <span className="text-xs text-slate-500">
                {design.floors.reduce((acc, fl) => acc + fl.rooms.length, 0)} spaces total
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200/70">
                    <th className="px-5 py-3">Floor</th>
                    <th className="px-5 py-3">Room Name</th>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3">Dimensions</th>
                    <th className="px-5 py-3 text-right">Area</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {design.floors.flatMap((fl) =>
                    fl.rooms.map((rm, idx) => (
                      <tr key={`${fl.floor_number}-${rm.name}-${idx}`} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3 font-medium text-slate-500">{fl.label}</td>
                        <td className="px-5 py-3 font-bold text-slate-900">{rm.name}</td>
                        <td className="px-5 py-3 capitalize text-slate-600">{rm.type}</td>
                        <td className="px-5 py-3 text-slate-700 font-medium">
                          {rm.width} ft × {rm.length} ft
                        </td>
                        <td className="px-5 py-3 text-right font-bold text-slate-900">
                          {rm.area} sq ft
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Chart + AI Explanation + Recommendations */}
        <div className="xl:col-span-4 space-y-6">
          <AreaDistributionChart design={design} />

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4.5 h-4.5 text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-900">AI Architectural Explanation</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {design.architectural_explanation}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-4.5 h-4.5 text-amber-500" />
              <h3 className="text-sm font-bold text-slate-900">Design Recommendations</h3>
            </div>
            <ul className="space-y-2.5">
              {design.design_recommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
