import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bath,
  BedDouble,
  Building2,
  Car,
  Check,
  Compass,
  Loader2,
  Ruler,
  Sofa,
  Sparkles,
  Trees,
  UtensilsCrossed,
} from 'lucide-react';
import type { DesignRequest, MeasurementUnit } from '../types';

interface CreateDesignPageProps {
  initialPreset?: DesignRequest | null;
  onGenerate: (req: DesignRequest) => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

const STYLES = [
  {
    id: 'Modern',
    title: 'Modern',
    desc: 'Open-plan living, clean lines & natural light',
    accent: 'from-sky-500 to-indigo-600',
  },
  {
    id: 'Luxury',
    title: 'Luxury',
    desc: 'Grand reception, en-suite privacy & spaciousness',
    accent: 'from-amber-500 to-orange-600',
  },
  {
    id: 'Minimalist',
    title: 'Minimalist',
    desc: 'Functional core, zero clutter & crisp flow',
    accent: 'from-slate-600 to-slate-800',
  },
  {
    id: 'Traditional Pakistani',
    title: 'Traditional Pakistani',
    desc: 'Separate Drawing Room, Porch & family TV Lounge',
    accent: 'from-emerald-600 to-teal-700',
  },
  {
    id: 'Contemporary',
    title: 'Contemporary',
    desc: 'Flexible zoning with terrace & indoor-outdoor flow',
    accent: 'from-violet-500 to-purple-700',
  },
  {
    id: 'Modern Pakistani',
    title: 'Modern Pakistani',
    desc: 'Contemporary facade with Pakistani family zoning',
    accent: 'from-teal-500 to-emerald-600',
  },
];

const UNIT_FACTORS: Record<MeasurementUnit, number> = {
  'Square Feet': 1,
  Marla: 272.25,
  Kanal: 5445,
  'Square Yards': 9,
};

export const CreateDesignPage: React.FC<CreateDesignPageProps> = ({
  initialPreset,
  onGenerate,
  isLoading,
  error,
}) => {
  const [form, setForm] = useState<DesignRequest>(
    initialPreset || {
      plot_area: 1125,
      plot_width: 25,
      plot_length: 45,
      unit: 'Square Feet',
      floors: 1,
      bedrooms: 3,
      bathrooms: 3,
      kitchens: 1,
      living_rooms: 1,
      drawing_room: true,
      car_parking: true,
      balcony: true,
      garden: false,
      style: 'Modern Pakistani',
    }
  );

  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (initialPreset) {
      setForm(initialPreset);
    }
  }, [initialPreset]);

  const handleDimensionChange = (field: 'plot_width' | 'plot_length', val: number) => {
    const updated = { ...form, [field]: val };
    const sqft = updated.plot_width * updated.plot_length;
    const factor = UNIT_FACTORS[updated.unit];
    updated.plot_area = Number((sqft / factor).toFixed(2));
    setForm(updated);
  };

  const handleUnitChange = (unit: MeasurementUnit) => {
    const sqft = form.plot_width * form.plot_length;
    const factor = UNIT_FACTORS[unit];
    setForm({
      ...form,
      unit,
      plot_area: Number((sqft / factor).toFixed(2)),
    });
  };

  const validateAndSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (form.plot_width < 10 || form.plot_width > 500) {
      setValidationError('Plot width must be between 10 and 500 feet.');
      return;
    }
    if (form.plot_length < 15 || form.plot_length > 500) {
      setValidationError('Plot length must be between 15 and 500 feet.');
      return;
    }
    if (form.plot_width * form.plot_length < 200) {
      setValidationError('Total plot area must be at least 200 sq ft.');
      return;
    }
    if (form.plot_area <= 0) {
      setValidationError('Plot area must be greater than zero.');
      return;
    }
    if (form.bedrooms > form.floors * 4) {
      setValidationError(
        `${form.bedrooms} bedrooms on ${form.floors} floor(s) is too dense. Increase floors or reduce bedrooms.`
      );
      return;
    }

    await onGenerate(form);
  };

  const sqftComputed = Math.round(form.plot_width * form.plot_length);

  return (
    <div className="max-w-5xl mx-auto space-y-6 relative">
      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl border border-slate-200 space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto relative">
              <Compass className="w-8 h-8 animate-spin" style={{ animationDuration: '3s' }} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                AI is designing your dream home...
              </h3>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                Calculating optimal room proportions, circulation paths, and schematic openings
                for your {form.plot_width} × {form.plot_length} ft {form.style} layout.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 text-xs font-semibold text-emerald-600">
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating 2D Blueprint
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Create Home Design
          </h1>
          <p className="text-sm text-slate-500">
            Configure your plot dimensions, room requirements, and architectural style.
          </p>
        </div>
        <div className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs font-semibold">
          Computed Plot: {sqftComputed.toLocaleString()} sq ft
        </div>
      </div>

      {(validationError || error) && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-3 text-rose-800 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-600 mt-0.5" />
          <div>
            <p className="font-semibold">Please check your inputs</p>
            <p className="text-xs mt-0.5">{validationError || error}</p>
          </div>
        </div>
      )}

      {/* Quick Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500 mr-1">Quick Presets:</span>
        {[
          { label: '5 Marla (25×45)', w: 25, l: 45, unit: 'Square Feet' as MeasurementUnit, floors: 1, beds: 3, baths: 3, style: 'Modern Pakistani' },
          { label: '10 Marla (35×65)', w: 35, l: 65, unit: 'Square Feet' as MeasurementUnit, floors: 2, beds: 4, baths: 5, style: 'Traditional Pakistani' },
          { label: '1 Kanal (50×90)', w: 50, l: 90, unit: 'Square Feet' as MeasurementUnit, floors: 2, beds: 5, baths: 6, style: 'Luxury' },
          { label: 'Compact 2-Bed (20×35)', w: 20, l: 35, unit: 'Square Feet' as MeasurementUnit, floors: 1, beds: 2, baths: 2, style: 'Minimalist' },
        ].map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() =>
              setForm({
                ...form,
                plot_width: p.w,
                plot_length: p.l,
                plot_area: p.w * p.l,
                unit: p.unit,
                floors: p.floors,
                bedrooms: p.beds,
                bathrooms: p.baths,
                style: p.style,
              })
            }
            className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50 text-xs font-semibold text-slate-700 hover:text-emerald-700 transition-all cursor-pointer shadow-2xs"
          >
            {p.label}
          </button>
        ))}
      </div>

      <form onSubmit={validateAndSubmit} className="space-y-6">
        {/* Section 1: Plot Details */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Ruler className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">1. Plot Details</h2>
              <p className="text-xs text-slate-500">Dimensions in feet &amp; preferred measurement unit</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Plot Width (ft)
              </label>
              <input
                type="number"
                min={10}
                max={500}
                step="0.5"
                value={form.plot_width}
                onChange={(e) => handleDimensionChange('plot_width', Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Plot Length (ft)
              </label>
              <input
                type="number"
                min={15}
                max={500}
                step="0.5"
                value={form.plot_length}
                onChange={(e) => handleDimensionChange('plot_length', Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Plot Area ({form.unit})
              </label>
              <input
                type="number"
                min={1}
                step="0.1"
                value={form.plot_area}
                onChange={(e) => setForm({ ...form, plot_area: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Measurement Unit
              </label>
              <select
                value={form.unit}
                onChange={(e) => handleUnitChange(e.target.value as MeasurementUnit)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
              >
                <option value="Square Feet">Square Feet</option>
                <option value="Marla">Marla</option>
                <option value="Kanal">Kanal</option>
                <option value="Square Yards">Square Yards</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Number of Floors
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {[1, 2, 3].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setForm({ ...form, floors: n })}
                    className={`py-2.5 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                      form.floors === n
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: House Requirements */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Building2 className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">2. House Requirements</h2>
              <p className="text-xs text-slate-500">Select room counts and functional amenities</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Bedrooms */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-2">
                <BedDouble className="w-4 h-4 text-indigo-600" />
                Bedrooms (1–6)
              </label>
              <select
                value={form.bedrooms}
                onChange={(e) => setForm({ ...form, bedrooms: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm font-bold text-slate-900"
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'Bedroom' : 'Bedrooms'}
                  </option>
                ))}
              </select>
            </div>

            {/* Bathrooms */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-2">
                <Bath className="w-4 h-4 text-cyan-600" />
                Bathrooms (1–6)
              </label>
              <select
                value={form.bathrooms}
                onChange={(e) => setForm({ ...form, bathrooms: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm font-bold text-slate-900"
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'Bathroom' : 'Bathrooms'}
                  </option>
                ))}
              </select>
            </div>

            {/* Kitchen */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-2">
                <UtensilsCrossed className="w-4 h-4 text-amber-600" />
                Kitchens (1–2)
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[1, 2].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setForm({ ...form, kitchens: n })}
                    className={`py-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                      form.kitchens === n
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            {/* Living Room */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-2">
                <Sofa className="w-4 h-4 text-emerald-600" />
                Living Rooms (1–2)
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[1, 2].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setForm({ ...form, living_rooms: n })}
                    className={`py-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                      form.living_rooms === n
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Yes/No Toggles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            {[
              { key: 'drawing_room' as const, label: 'Drawing Room', icon: Sofa },
              { key: 'car_parking' as const, label: 'Car Parking', icon: Car },
              { key: 'balcony' as const, label: 'Balcony', icon: Building2 },
              { key: 'garden' as const, label: 'Garden / Lawn', icon: Trees },
            ].map((toggle) => {
              const Icon = toggle.icon;
              const active = form[toggle.key];
              return (
                <button
                  key={toggle.key}
                  type="button"
                  onClick={() => setForm({ ...form, [toggle.key]: !active })}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-800 shadow-2xs'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon className={`w-4 h-4 ${active ? 'text-emerald-600' : 'text-slate-400'}`} />
                    {toggle.label}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                      active ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {active ? 'Yes' : 'No'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 3: Design Style */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <div className="w-8 h-8 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center">
              <Sparkles className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">3. Architectural Design Style</h2>
              <p className="text-xs text-slate-500">Choose a visual style to guide spatial zoning</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {STYLES.map((st) => {
              const selected = form.style === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setForm({ ...form, style: st.id })}
                  className={`text-left p-4 rounded-2xl border-2 transition-all relative cursor-pointer ${
                    selected
                      ? 'border-emerald-600 bg-emerald-50/40 shadow-sm'
                      : 'border-slate-200/80 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`w-8 h-2 rounded-full bg-gradient-to-r ${st.accent}`}
                    />
                    {selected && (
                      <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm">{st.title}</h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{st.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Submit CTA */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-base shadow-lg shadow-emerald-600/20 transition-all cursor-pointer disabled:opacity-60"
          >
            <Sparkles className="w-5 h-5" />
            Generate My Home Design
          </button>
        </div>
      </form>
    </div>
  );
};
