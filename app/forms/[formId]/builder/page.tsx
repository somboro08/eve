'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import FormCanvas from '@/app/formbuilder/components/FormCanvas';
import FormPreview from '@/app/formbuilder/components/FormPreview';
import Toolbox from '@/app/formbuilder/components/Toolbox';
import FormSettings from '@/app/formbuilder/components/FormSettings';
import IntroEditor from '@/app/formbuilder/components/IntroEditor';
import { FormConfig, FormField, FieldType, FormSection, FormIntro } from '@/app/formbuilder/types/form-types';
import { 
  Save, 
  Eye, 
  Settings, 
  Share2,
  Zap,
  Layers,
  ArrowLeft,
  FileText,
  Sparkles
} from 'lucide-react';
import { initialFormConfig } from '@/app/formbuilder/data/form-templates';
import FieldConfigPanel from '@/app/formbuilder/components/FieldConfigPanel';

type TabType = 'edit' | 'preview' | 'settings' | 'logic' | 'integrations' | 'analytics';

export default function GenericFormBuilderPage() {
  const params = useParams();
  const router = useRouter();
  const formId = params.formId as string;

  const [form, setForm] = useState<FormConfig | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('edit');
  const [selectedField, setSelectedField] = useState<FormField | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [loadingForm, setLoadingForm] = useState(true);
  const [activeStepIdx, setActiveStepIdx] = useState(-1); // -1 for Introduction
  const [toolsOpen, setToolsOpen] = useState(false);

  useEffect(() => {
    if (!formId) return;

    const fetchForm = async () => {
      setLoadingForm(true);
      try {
        const response = await fetch(`/api/forms/${formId}`);
        if (!response.ok) throw new Error('Failed to fetch form');
        
        const data = await response.json();
        const content = data.content || {};

        const fetchedFormConfig: FormConfig = {
          ...initialFormConfig,
          ...content,
          id: data.id,
          status: data.status,
          created: data.createdAt,
          updated: data.updatedAt,
        };
        
        setForm(fetchedFormConfig);
      } catch (error) {
        console.error("Error fetching form:", error);
        router.push('/forms');
      } finally {
        setLoadingForm(false);
      }
    };
    fetchForm();
  }, [formId, router]);

  const handleSave = async (showLoadingIndicator: boolean = true) => {
    if (!form) return;
    if (showLoadingIndicator) setIsSaving(true);

    try {
      const response = await fetch(`/api/forms/${formId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
            name: form.title || 'Formulaire', 
            content: form, 
            updatedAt: new Date().toISOString() 
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save form');
      }
      const updatedForm = await response.json();
      setForm(prev => prev ? { ...prev, updated: updatedForm.updatedAt } : null);

    } catch (error) {
      console.error("Error saving form:", error);
    } finally {
      if (showLoadingIndicator) setIsSaving(false);
    }
  };

  const handleUpdateIntro = (updates: Partial<FormIntro>) => {
    setForm(prev => prev ? {
      ...prev,
      intro: { ...prev.intro, ...updates }
    } : null);
  };

  const handleUpdateTheme = (theme: FormConfig['theme']) => {
    setForm(prev => prev ? { ...prev, theme } : null);
  };

  const handlePublish = async () => {
    if (!form) return;
    setIsSaving(true);

    try {
      const response = await fetch(`/api/forms/${formId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
            status: 'published', 
            publishedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            content: form,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to publish form');
      }
      const updatedForm = await response.json();
      setForm(prev => prev ? { 
          ...prev, 
          status: updatedForm.status, 
          updated: updatedForm.updatedAt,
      } : null);

      alert('Formulaire publié avec succès!');

    } catch (error) {
      console.error("Error publishing form:", error);
      alert('Erreur lors de la publication du formulaire.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddField = (fieldType: FieldType) => {
    if (!form || activeStepIdx === -1) return;
    const newField: FormField = {
      id: `field_${Date.now()}`,
      type: fieldType,
      label: `Nouveau champ ${fieldType.toUpperCase()}`,
      name: `field_${Date.now()}`,
      placeholder: 'Entrez une valeur...',
      required: false,
      position: {
        x: 0,
        y: 0,
        width: 12,
        order: form.sections[activeStepIdx].fields.length
      }
    };

    setForm(prev => prev ? {
      ...prev,
      sections: prev.sections.map((section, idx) => 
        idx === activeStepIdx ? { ...section, fields: [...section.fields, newField] } : section
      )
    } : null);

    setSelectedField(newField);
  };

  const handleUpdateField = (fieldId: string, updates: Partial<FormField>) => {
    setForm(prev => prev ? {
      ...prev,
      sections: prev.sections.map(section => ({
        ...section,
        fields: section.fields.map(field =>
          field.id === fieldId ? { ...field, ...updates } : field
        )
      }))
    } : null);
  };

  const handleDeleteField = (fieldId: string) => {
    setForm(prev => prev ? {
      ...prev,
      sections: prev.sections.map(section => ({
        ...section,
        fields: section.fields.filter(field => field.id !== fieldId)
      }))
    } : null);
    setSelectedField(null);
  };

  const handleReorderFields = (fields: FormField[]) => {
    setForm(prev => prev ? {
      ...prev,
      sections: prev.sections.map((section, idx) => 
        idx === activeStepIdx ? { ...section, fields } : section
      )
    } : null);
  };

  const handleStyleChange = (styleUpdates: Partial<FormConfig['style']>) => {
    setForm(prev => prev ? {
      ...prev,
      style: { ...prev.style, ...styleUpdates }
    } : null);
  };

  if (loadingForm || !form) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-white font-roboto">
        <div className="w-10 h-10 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-sm font-normal text-gray-400 tracking-tight">Chargement du formulaire...</p>
      </div>
    );
  }

  return (
    <div className="h-screen bg-white text-gray-900 flex flex-col overflow-hidden font-roboto selection:bg-blue-50 selection:text-blue-600">
      {/* Header Elegant */}
      <header className="bg-white border-b border-gray-200 px-4 md:px-6 py-3 md:py-4 flex flex-wrap items-center justify-between gap-3 z-30">
        <div className="flex flex-wrap items-center gap-3 md:gap-8">
          <button onClick={() => router.back()} className="p-2.5 text-gray-300 hover:text-blue-600 hover:bg-blue-50 transition-all rounded-xl border border-transparent hover:border-blue-50">
            <ArrowLeft className="w-5 h-5 stroke-[1.5px]" />
          </button>
          
          <div className="flex items-center gap-4 pr-8 border-r border-gray-100">
            <div className="p-2.5 border border-gray-50 rounded-xl text-blue-600 bg-blue-50/30">
              <FileText className="w-5 h-5 stroke-[1.5px]" />
            </div>
            <div>
              <h1 className="text-sm font-normal text-gray-900 tracking-tight leading-none mb-1">Constructeur</h1>
              <input 
                className="text-xs font-normal text-blue-600 tracking-tight truncate max-w-[200px] block bg-transparent border-none focus:ring-0 p-0"
                value={form.title}
                onChange={(e) => setForm(prev => prev ? ({ ...prev, title: e.target.value }) : null)}
                placeholder="Titre du formulaire..."
              />
            </div>
          </div>

          {/* Navigation par Onglets */}
          <div className="flex items-center gap-1 bg-gray-50/50 p-1 rounded-2xl border border-gray-50">
            {[
              { id: 'edit', label: 'Édition', icon: Layers },
              { id: 'preview', label: 'Aperçu', icon: Eye },
              { id: 'settings', label: 'Configuration', icon: Settings },
              { id: 'logic', label: 'Logique', icon: Zap },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-normal tracking-tight transition-all ${
                  activeTab === tab.id 
                    ? `bg-white text-blue-600 shadow-sm shadow-blue-50 border border-gray-100` 
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                <tab.icon className="w-3.5 h-3.5 stroke-[1.5px]" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Boutons d'Action */}
        <div className="flex items-center gap-3">
          <div className="hidden lg:flex items-center gap-2 mr-6 text-[12px] font-bold text-gray-300 ">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
            Système Opérationnel
          </div>

          <button 
            onClick={() => handleSave()}
            disabled={isSaving}
            className={`flex items-center gap-2 px-6 py-2.5 border transition-all rounded-2xl text-xs font-normal tracking-tight ${
              isSaving 
                ? 'bg-gray-50 border-gray-100 text-gray-300 cursor-not-allowed' 
                : 'border-blue-100 text-blue-600 hover:bg-blue-50 shadow-sm shadow-blue-100'
            }`}
          >
            <Save className={`w-4 h-4 stroke-[1.5px] ${isSaving ? 'animate-pulse' : ''}`} /> 
            {isSaving ? 'Sauvegarde...' : 'Enregistrer'}
          </button>
          
          <button 
            onClick={handlePublish}
            disabled={isSaving}
            className="flex items-center gap-2 px-8 py-2.5 bg-blue-600 text-white rounded-2xl text-xs font-normal tracking-tight shadow-sm shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50"
          >
            <Share2 className="w-4 h-4 stroke-[1.5px]" /> 
            {form.status === 'published' ? 'Mettre à jour' : 'Publier'}
          </button>
        </div>
      </header>

      {/* Contenu Principal */}
      <div className="flex-1 flex overflow-hidden">
        {activeTab === 'edit' && activeStepIdx !== -1 && toolsOpen && (
          <button type="button" className="fb-backdrop" aria-label="Fermer" onClick={() => setToolsOpen(false)} />
        )}
        {activeTab === 'edit' && activeStepIdx !== -1 && (
          <aside className="fb-aside fb-aside--tools" data-open={toolsOpen} aria-label="Types de questions">
            <div className="fb-aside__head">
              <strong>Ajouter une question</strong>
              <button type="button" className="fb-iconbtn" onClick={() => setToolsOpen(false)} aria-label="Fermer">✕</button>
            </div>
            <Toolbox onAddField={(type: FieldType) => { handleAddField(type); setToolsOpen(false); }} />
          </aside>
        )}

        <main className="flex-1 overflow-hidden relative bg-gray-50/30">
          {activeTab === 'edit' && (
            <div className="h-full overflow-y-auto py-6 px-4 md:py-12 md:px-8 pb-24 lg:pb-12">
              <div className="max-w-6xl mx-auto">
                {/* Step Navigator */}
                <div className="mb-10 flex items-center justify-center gap-1 bg-white border border-gray-50 p-1.5 rounded-2xl shadow-sm shadow-gray-50 w-fit mx-auto">
                  <button
                    onClick={() => setActiveStepIdx(-1)}
                    className={`px-5 py-2.5 rounded-xl text-xs font-normal tracking-tight transition-all flex items-center gap-3 border ${
                      activeStepIdx === -1 
                        ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm shadow-indigo-100' 
                        : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Introduction</span>
                  </button>
                  
                  <div className="w-px h-4 bg-gray-100 mx-2" />

                  {form.sections.map((section, idx) => (
                    <button
                      key={section.id}
                      onClick={() => setActiveStepIdx(idx)}
                      className={`px-5 py-2.5 rounded-xl text-xs font-normal tracking-tight transition-all flex items-center gap-3 border ${
                        activeStepIdx === idx 
                          ? 'bg-blue-600 text-white border-blue-700 shadow-sm shadow-blue-100' 
                          : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <span className="opacity-50 font-normal">{idx + 1}</span>
                      <span className="truncate max-w-[150px]">{section.title}</span>
                    </button>
                  ))}
                </div>

                {activeStepIdx === -1 ? (
                  <IntroEditor 
                    form={form} 
                    onUpdateIntro={handleUpdateIntro} 
                    onUpdateTheme={handleUpdateTheme} 
                    onUpdateStyle={handleStyleChange}
                  />
                ) : (
                  <FormCanvas
                    form={form}
                    selectedField={selectedField}
                    onSelectField={setSelectedField}
                    onUpdateField={handleUpdateField}
                    onDeleteField={handleDeleteField}
                    onReorderFields={handleReorderFields}
                    onUpdateForm={(updates) => setForm(prev => prev ? { ...prev, ...updates } : null)}
                    viewport={viewport}
                    activeStepIdx={activeStepIdx}
                    setActiveStepIdx={setActiveStepIdx}
                  />
                )}
              </div>
            </div>
          )}

          {activeTab === 'preview' && (
            <div className="h-full overflow-y-auto p-12 flex justify-center bg-gray-50/50">
               <div className="w-full max-w-2xl border border-gray-100 bg-white p-12 rounded-2xl shadow-sm">
                  <FormPreview form={form} viewport={viewport} />
               </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <FormSettings
              form={form}
              onUpdateForm={(updates) => setForm(prev => prev ? { ...prev, ...updates } : null)}
              onStyleChange={handleStyleChange}
            />
          )}

          {activeTab === 'logic' && (
            <div className="h-full flex flex-col items-center justify-center text-gray-300 gap-6">
              <div className="p-6 bg-gray-50 rounded-full">
                <Zap className="w-12 h-12 stroke-[1px]" />
              </div>
              <div className="text-center">
                <h3 className="text-lg font-normal text-gray-900 mb-1">Éditeur de Logique</h3>
                <p className="text-xs text-gray-400 font-normal">Le module de séquençage sera disponible dans la version 2.1.</p>
              </div>
            </div>
          )}
        </main>

        {selectedField && activeTab === 'edit' && activeStepIdx !== -1 && (
          <aside className="fb-aside fb-aside--config" data-open aria-label="Réglages de la question">
            <FieldConfigPanel
              field={selectedField}
              allFields={form.sections.flatMap(s => s.fields)}
              onUpdateField={handleUpdateField}
              onClose={() => setSelectedField(null)}
            />
          </aside>
        )}
      </div>
      {activeTab === 'edit' && activeStepIdx !== -1 && !toolsOpen && (
        <button type="button" className="fb-fab" onClick={() => setToolsOpen(true)}>+ Question</button>
      )}
    </div>
  );
}
