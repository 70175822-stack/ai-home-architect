import React from 'react';
import {
  CheckCircle2,
  Compass,
  Cpu,
  Database,
  FileDown,
  Layers,
  PenTool,
  Target,
} from 'lucide-react';

export const AboutPage: React.FC = () => {
  const features = [
    'Dynamic 2D SVG floor plan rendering proportional to exact plot width and length',
    'Google Gemini AI integration with automatic local architectural partitioning fallback',
    'Multi-unit support for Square Feet, Marla, Kanal, and Square Yards',
    'Interactive blueprint controls: Zoom, Reset View, Full-screen Mode, and PNG Export',
    'One-click professional PDF architectural report generation using jsPDF',
    'Persistent project storage with SQLite for saving, revisiting, and deleting designs',
  ];

  const techStack = [
    { name: 'React + TypeScript', role: 'Component-based responsive SaaS frontend', icon: Layers },
    { name: 'Tailwind CSS', role: 'Modern studio UI, cards & responsive layout', icon: PenTool },
    { name: 'Python FastAPI', role: 'High-speed REST API & validation engine', icon: Cpu },
    { name: 'Gemini API + Fallback', role: 'AI spatial planning & local geometry solver', icon: Compass },
    { name: 'SQLite', role: 'Lightweight relational storage for saved projects', icon: Database },
    { name: 'SVG + jsPDF', role: 'Dynamic vector floor plans & PDF blueprints', icon: FileDown },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white rounded-3xl border border-slate-200/80 p-7 sm:p-9 shadow-xs space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200/70">
          University Software Engineering Project
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          About AI Home Architect
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          AI Home Architect is an AI-powered architectural design assistance platform that
          generates conceptual house layouts based on plot dimensions and user requirements.
          Built to bridge early-stage residential planning and visual communication, it turns
          simple plot specifications into proportional 2D floor plans, room schedules, and
          exportable blueprint reports.
        </p>
      </div>

      {/* Main Features & Objectives */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            Main Features
          </h2>
          <ul className="space-y-2.5">
            {features.map((feat, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Target className="w-5 h-5 text-indigo-600" />
            Project Objectives
          </h2>
          <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
            <p>
              <strong className="text-slate-800">1. Accessible Spatial Planning:</strong> Empower
              homeowners, students, and designers to visualize realistic room allocations before
              hiring full CAD drafting services.
            </p>
            <p>
              <strong className="text-slate-800">2. Boundary-Safe AI Generation:</strong> Validate
              all AI-generated coordinates against plot boundaries and prevent overlapping rooms,
              with a deterministic local engine ensuring 100% uptime offline.
            </p>
            <p>
              <strong className="text-slate-800">3. Regional &amp; Stylistic Flexibility:</strong>{' '}
              Support both international styles (Modern, Luxury, Minimalist, Contemporary) and
              regional layouts (Traditional &amp; Modern Pakistani homes with Marla/Kanal units).
            </p>
          </div>
        </div>
      </div>

      {/* Technologies Used */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">Technologies Used</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {techStack.map((tech) => {
            const Icon = tech.icon;
            return (
              <div
                key={tech.name}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 flex items-start gap-3"
              >
                <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-emerald-600 shrink-0 shadow-2xs">
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900">{tech.name}</h3>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{tech.role}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
