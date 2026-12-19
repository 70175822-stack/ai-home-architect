import React, { useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { GALLERY_DESIGNS, type GalleryDesign } from '../data/gallery';

interface DesignGalleryPageProps {
  onLoadPreset: (preset: GalleryDesign['preset']) => void;
}

const CATEGORIES = ['All', 'Modern', 'Luxury', 'Pakistani', 'Minimalist'] as const;

export const DesignGalleryPage: React.FC<DesignGalleryPageProps> = ({ onLoadPreset }) => {
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>('All');

  const items =
    filter === 'All'
      ? GALLERY_DESIGNS
      : GALLERY_DESIGNS.filter((d) => d.category === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Design Gallery
          </h1>
          <p className="text-sm text-slate-500">
            Explore curated architectural styles and generate an instant floor plan from any template.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 bg-white p-1.5 rounded-xl border border-slate-200/80 shadow-2xs">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                filter === cat
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {items.map((item) => (
          <div
            key={item.id}
            className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col"
          >
            <div className="h-52 overflow-hidden bg-slate-100 relative">
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute top-3 left-3 flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-white/95 backdrop-blur text-[11px] font-bold text-slate-900 shadow-xs">
                  {item.category}
                </span>
              </div>
              <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-slate-900/80 backdrop-blur text-white text-[11px] font-semibold">
                {item.plotSummary}
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                <p className="text-xs font-semibold text-emerald-600 mt-0.5">{item.specs}</p>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed">{item.description}</p>
              </div>

              <button
                onClick={() => onLoadPreset(item.preset)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Customize &amp; Generate
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
