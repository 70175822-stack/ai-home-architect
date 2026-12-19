import { useEffect, useState } from 'react';
import {
  checkHealth,
  deleteProject,
  generateDesign,
  listProjects,
  saveProject,
} from './api';
import { Sidebar } from './components/Sidebar';
import type { GalleryDesign } from './data/gallery';
import { AboutPage } from './pages/AboutPage';
import { CreateDesignPage } from './pages/CreateDesignPage';
import { DashboardPage } from './pages/DashboardPage';
import { DesignGalleryPage } from './pages/DesignGalleryPage';
import { MyProjectsPage } from './pages/MyProjectsPage';
import { ResultsPage } from './pages/ResultsPage';
import type { DesignRequest, DesignResponse, PageId, SavedProject } from './types';

export function App() {
  const [currentPage, setCurrentPage] = useState<PageId>('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);

  const [projects, setProjects] = useState<SavedProject[]>([]);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);

  const [preset, setPreset] = useState<DesignRequest | null>(null);
  const [lastInput, setLastInput] = useState<DesignRequest | null>(null);
  const [activeDesign, setActiveDesign] = useState<DesignResponse | null>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const refreshProjects = async () => {
    try {
      const data = await listProjects();
      setProjects(data);
    } catch {
      // Backend might be starting up
    }
  };

  useEffect(() => {
    checkHealth()
      .then((res) => setGeminiConfigured(res.gemini_configured))
      .catch(() => setGeminiConfigured(false));
    refreshProjects();
  }, []);

  const handleGenerate = async (req: DesignRequest) => {
    setIsGenerating(true);
    setGenerateError(null);
    try {
      const result = await generateDesign(req);
      setLastInput(req);
      setActiveDesign(result);
      setIsSaved(false);
      setCurrentPage('results');
    } catch (err) {
      setGenerateError(err instanceof Error ? err.message : 'Generation failed');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveProject = async () => {
    if (!activeDesign || !lastInput || isSaved) return;
    setSaving(true);
    try {
      const saved = await saveProject(lastInput, activeDesign);
      setProjects((prev) => [saved, ...prev]);
      setIsSaved(true);
    } finally {
      setSaving(false);
    }
  };

  const handleOpenProject = (proj: SavedProject) => {
    setLastInput(proj.input_data);
    setActiveDesign(proj.design_data);
    setIsSaved(true);
    setCurrentPage('results');
  };

  const handleDeleteProject = async (id: string) => {
    await deleteProject(id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const handleLoadPreset = (templatePreset: GalleryDesign['preset']) => {
    setPreset(templatePreset);
    setCurrentPage('create');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      <Sidebar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        projectCount={projects.length}
        geminiConfigured={geminiConfigured}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <main className="flex-1 lg:pl-64 pt-14 lg:pt-0 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-8">
          {currentPage === 'dashboard' && (
            <DashboardPage
              projects={projects}
              onNavigate={setCurrentPage}
              onOpenProject={handleOpenProject}
              onLoadPreset={handleLoadPreset}
            />
          )}

          {currentPage === 'create' && (
            <CreateDesignPage
              initialPreset={preset}
              onGenerate={handleGenerate}
              isLoading={isGenerating}
              error={generateError}
            />
          )}

          {currentPage === 'results' && activeDesign && (
            <ResultsPage
              design={activeDesign}
              onSaveProject={handleSaveProject}
              onGenerateAnother={() => setCurrentPage('create')}
              isSaved={isSaved}
              saving={saving}
            />
          )}

          {currentPage === 'projects' && (
            <MyProjectsPage
              projects={projects}
              onOpenProject={handleOpenProject}
              onDeleteProject={handleDeleteProject}
              onNavigate={setCurrentPage}
            />
          )}

          {currentPage === 'gallery' && (
            <DesignGalleryPage onLoadPreset={handleLoadPreset} />
          )}

          {currentPage === 'about' && <AboutPage />}
        </div>
      </main>
    </div>
  );
}

export default App;
