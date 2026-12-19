import React, { useState } from 'react';
import {
  Calendar,
  FolderOpen,
  Layers,
  PlusCircle,
  Ruler,
  Trash2,
} from 'lucide-react';
import type { PageId, SavedProject } from '../types';

interface MyProjectsPageProps {
  projects: SavedProject[];
  onOpenProject: (project: SavedProject) => void;
  onDeleteProject: (id: string) => Promise<void>;
  onNavigate: (page: PageId) => void;
}

export const MyProjectsPage: React.FC<MyProjectsPageProps> = ({
  projects,
  onOpenProject,
  onDeleteProject,
  onNavigate,
}) => {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDeleteProject(id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">My Projects</h1>
          <p className="text-sm text-slate-500">
            Saved architectural floor plans stored in your local SQLite database.
          </p>
        </div>
        <button
          onClick={() => onNavigate('create')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          New Floor Plan
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center">
          <FolderOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No Saved Projects Yet</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Create a new home design and click &ldquo;Save Project&rdquo; on the results page to
            revisit, export, or compare your floor plans anytime.
          </p>
          <button
            onClick={() => onNavigate('create')}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            Create Your First Design
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {projects.map((proj) => (
            <div
              key={proj.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                    {proj.style}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                    <Calendar className="w-3 h-3" />
                    {new Date(proj.created_at).toLocaleDateString()}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900">{proj.project_name}</h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    {proj.design_data.architectural_explanation}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2">
                    <Ruler className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-semibold text-slate-700">
                      {proj.plot_width} × {proj.plot_length} ft
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2">
                    <Layers className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-semibold text-slate-700">
                      {proj.floors} {proj.floors === 1 ? 'Floor' : 'Floors'} · {proj.plot_area} sq ft
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-5 pt-4 border-t border-slate-100">
                <button
                  onClick={() => onOpenProject(proj)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Open Design
                </button>
                <button
                  onClick={() => handleDelete(proj.id)}
                  disabled={deletingId === proj.id}
                  className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-colors cursor-pointer disabled:opacity-50"
                  title="Delete Project"
                  aria-label="Delete Project"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
