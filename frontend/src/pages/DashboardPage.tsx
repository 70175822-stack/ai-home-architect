import React from 'react';
import {
  ArrowRight,
  Compass,
  FolderKanban,
  Layers,
  PlusCircle,
  Ruler,
  Sparkles,
} from 'lucide-react';
import { GALLERY_DESIGNS, type GalleryDesign } from '../data/gallery';
import type { PageId, SavedProject } from '../types';

interface DashboardPageProps {
  projects: SavedProject[];
  onNavigate: (page: PageId) => void;
  onOpenProject: (project: SavedProject) => void;
  onLoadPreset: (preset: GalleryDesign['preset']) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  projects,
  onNavigate,
  onOpenProject,
  onLoadPreset,
}) => {
  const recentProjects = projects.slice(0, 3);
  const sampleDesigns = GALLERY_DESIGNS.slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-900 text-white shadow-lg">
        <div className="grid lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 p-7 sm:p-10 space-y-5 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              AI-Powered Architectural Studio
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Design Your Dream Home with AI
            </h1>
            <p className="text-slate-300 text-sm sm:text-base max-w-xl leading-relaxed">
              Enter your plot dimensions, select room requirements and architectural style,
              and generate proportional 2D SVG floor plans with spatial analysis and PDF
              blueprints in seconds.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => onNavigate('create')}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-md transition-all cursor-pointer"
              >
                <PlusCircle className="w-5 h-5" />
                Create New Design
              </button>
              <button
                onClick={() => onNavigate('gallery')}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm border border-white/15 transition-all cursor-pointer"
              >
                Explore Gallery
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 h-56 lg:h-full min-h-[260px] relative">
            <img
              src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80"
              alt="Modern architectural residence"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-slate-900 via-slate-900/40 to-transparent" />
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <FolderKanban className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Total Saved Projects</p>
            <p className="text-2xl font-extrabold text-slate-900">{projects.length}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Architectural Styles</p>
            <p className="text-2xl font-extrabold text-slate-900">6 Styles</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Ruler className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Measurement Units</p>
            <p className="text-2xl font-extrabold text-slate-900">Sq Ft · Marla · Kanal</p>
          </div>
        </div>
      </div>

      {/* Recent Saved Designs */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Recent Designs</h2>
            <p className="text-xs text-slate-500">Your latest saved architectural floor plans</p>
          </div>
          {projects.length > 0 && (
            <button
              onClick={() => onNavigate('projects')}
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {recentProjects.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center">
            <Compass className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">No saved projects yet</p>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Generate your first floor plan and click &ldquo;Save Project&rdquo; to store it in SQLite.
            </p>
            <button
              onClick={() => onNavigate('create')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
            >
              <PlusCircle className="w-4 h-4" />
              Start Designing
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recentProjects.map((proj) => (
              <div
                key={proj.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                      {proj.style}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {new Date(proj.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm mb-1">{proj.project_name}</h3>
                  <p className="text-xs text-slate-500">
                    {proj.plot_width} × {proj.plot_length} ft ({proj.plot_area} sq ft) · {proj.floors}{' '}
                    {proj.floors === 1 ? 'Floor' : 'Floors'}
                  </p>
                </div>
                <button
                  onClick={() => onOpenProject(proj)}
                  className="mt-4 w-full py-2 rounded-xl bg-slate-100 hover:bg-emerald-600 hover:text-white text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Open Floor Plan
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Sample Architectural Designs */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Sample Architectural Designs</h2>
            <p className="text-xs text-slate-500">
              Click any template to pre-fill the generator with its plot & room specs
            </p>
          </div>
          <button
            onClick={() => onNavigate('gallery')}
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
          >
            Full Gallery <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {sampleDesigns.map((item) => (
            <div
              key={item.id}
              className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
            >
              <div className="h-44 overflow-hidden bg-slate-100 relative">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur text-[11px] font-bold text-slate-800 shadow-xs">
                  {item.styleLabel}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">{item.title}</h3>
                  <p className="text-xs font-medium text-emerald-600 mt-0.5">{item.plotSummary}</p>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">{item.specs}</p>
                </div>
                <button
                  onClick={() => onLoadPreset(item.preset)}
                  className="mt-4 w-full py-2.5 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 text-xs font-semibold transition-all cursor-pointer"
                >
                  Use This Template
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
