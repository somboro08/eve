'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { getFormById, updateForm, createForm } from '../programs/actions';
import Toolbox from './components/Toolbox';
import FormCanvas from './components/FormCanvas';
import FormPreview from './components/FormPreview';
import FieldConfigPanel from './components/FieldConfigPanel';
import IntroEditor from './components/IntroEditor';
import ConditionalLogicBuilder from './components/ConditionalLogicBuilder';
import { FormConfig, FormField, FieldType, FormSection, FormIntro } from './types/form-types';
import { initialFormConfig } from './data/form-templates';
import {
  Save,
  ArrowLeft,
  Layers,
  Share2,
  Eye,
  Zap,
  FileText,
  Sparkles,
  Link as LinkIcon,
  CheckCircle,
  Plus,
} from 'lucide-react';

type TabType = 'edit' | 'preview' | 'settings';

function FormBuilderContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const formId = searchParams.get('id');

  const [form, setForm] = useState<FormConfig>(initialFormConfig);
  const [activeTab, setActiveTab] = useState<TabType>('edit');
  const [selectedField, setSelectedField] = useState<FormField | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeStepIdx, setActiveStepIdx] = useState(-1);

  useEffect(() => {
    async function loadForm() {
      if (!formId) {
        setIsLoading(false);
        return;
      }
      try {
        const data = await getFormById(formId);
        if (data && data.content) {
          const saved = data.content as Partial<FormConfig>;
          setForm({
            ...initialFormConfig,
            ...saved,
            id: data.id,
            title: saved.title || data.name || initialFormConfig.title,
            intro: {
              ...initialFormConfig.intro,
              ...(saved.intro || {}),
              images: Array.isArray(saved.intro?.images) ? saved.intro.images : [],
            },
            style: { ...initialFormConfig.style, ...(saved.style || {}) },
            header: Array.isArray(saved.header) ? saved.header : initialFormConfig.header,
            sections: Array.isArray(saved.sections) ? saved.sections : initialFormConfig.sections,
            status: data.status as FormConfig['status'],
            created: data.createdAt.toISOString(),
            updated: data.updatedAt.toISOString(),
          });
        } else if (data) {
          setForm({ ...initialFormConfig, title: data.name });
        }
      } catch (error) {
        console.error("Failed to load form:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadForm();
  }, [formId]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (formId) {
        await updateForm(formId, { name: form.title, content: form });
        toast.success("Formulaire enregistré");
      } else {
        const newForm = await createForm({ name: form.title, content: form });
        toast.success("Formulaire créé");
        router.push(`/formbuilder?id=${newForm.id}`);
      }
    } catch (error) {
      console.error("Save error:", error);
      toast.error("Impossible d'enregistrer. Vérifiez que la base de données PostgreSQL est démarrée.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateIntro = (updates: Partial<FormIntro>) => {
    setForm(prev => ({ ...prev, intro: { ...prev.intro, ...updates } }));
  };

  const handleUpdateStyle = (styleUpdates: Partial<FormConfig["style"]>) => {
    setForm(prev => ({ ...prev, style: { ...prev.style, ...styleUpdates } }));
  };

  const handleUpdateTheme = (theme: FormConfig['theme']) => {
    setForm(prev => ({ ...prev, theme }));
  };

  const handlePublish = async () => {
    setIsSaving(true);
    try {
      if (formId) {
        await updateForm(formId, { name: form.title, content: form, status: 'published' });
        toast.success("Formulaire publié");
      } else {
        const newForm = await createForm({ name: form.title, content: form, status: 'published' });
        toast.success("Formulaire publié");
        router.push(`/formbuilder?id=${newForm.id}`);
      }
    } catch (error) {
      console.error("Publish error:", error);
      toast.error("Impossible de publier. Vérifiez la connexion à la base de données.");
    } finally {
      setIsSaving(false);
    }
  };

  const copyToClipboard = () => {
    if (!formId) {
      toast.error("Enregistrez le formulaire avant de copier le lien.");
      return;
    }
    const url = `${window.location.origin}/f/${formId}`;
    navigator.clipboard.writeText(url);
    toast.success("Lien public copié");
  };

  const handleAddField = (fieldType: FieldType) => {
    if (activeStepIdx === -1) return;
    const newField: FormField = {
      id: `field_${Date.now()}`,
      type: fieldType,
      label: `Nouveau champ ${fieldType}`,
      name: `field_${Date.now()}`,
      placeholder: 'Entrez une valeur...',
      required: false,
      position: { x: 0, y: 0, width: 12, order: form.sections[activeStepIdx].fields.length }
    };
    setForm(prev => ({
      ...prev,
      sections: prev.sections.map((section, idx) =>
        idx === activeStepIdx ? { ...section, fields: [...section.fields, newField] } : section
      )
    }));
    setSelectedField(newField);
  };

  if (isLoading) return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ fontSize: '15px', color: 'var(--color-text-tertiary)' }}>Initialisation de l'éditeur...</p>
    </div>
  );

  return (
    <div className="formbuilder-shell" style={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Header SEAMLESS */}
      <header style={{
        background: 'var(--color-background-primary)',
        borderBottom: '0.5px solid var(--color-border-tertiary)',
        padding: '0.75rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        zIndex: 30
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <button
            onClick={() => router.back()}
            style={{
              padding: '8px',
              background: 'transparent',
              border: '0.5px solid var(--color-border-tertiary)',
              borderRadius: 'var(--border-radius-md)',
              cursor: 'pointer',
              color: 'var(--color-text-secondary)'
            }}
          >
            <ArrowLeft size={18} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', paddingRight: '1.5rem', borderRight: '0.5px solid var(--color-border-tertiary)' }}>
            <div style={{ padding: '8px', background: 'var(--color-background-info)', borderRadius: '8px', display: 'flex' }}>
              <FileText size={18} color="var(--color-text-info)" />
            </div>
            <div>
              <div style={{ fontSize: '15px', color: 'var(--color-text-tertiary)', fontWeight: 600, lineHeight: 1 }}>Formulaire</div>
              <input
                style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text-primary)', background: 'transparent', border: 'none', padding: 0, marginTop: '4px' }}
                value={form.title}
                onChange={(e) => setForm(prev => ({ ...prev, title: e.target.value }))}
              />
            </div>
          </div>

          <nav style={{ display: 'flex', gap: '4px', background: 'var(--color-background-secondary)', padding: '4px', borderRadius: 'var(--border-radius-md)' }}>
            {[
              { id: 'edit', label: 'Édition', icon: Layers },
              { id: 'preview', label: 'Aperçu', icon: Eye },
              { id: 'settings', label: 'Logique', icon: Zap },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '6px 16px',
                  borderRadius: '6px',
                  fontSize: '15px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  border: 'none',
                  background: activeTab === tab.id ? 'var(--color-background-primary)' : 'transparent',
                  color: activeTab === tab.id ? 'var(--color-text-info)' : 'var(--color-text-tertiary)',
                  boxShadow: activeTab === tab.id ? '0 1px 2px rgba(0,0,0,0.05)' : 'none'
                }}
              >
                <tab.icon size={14} strokeWidth={1.5} />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={copyToClipboard}
            style={{
              padding: '8px 16px',
              fontSize: '15px',
              fontWeight: 600,
              color: 'var(--color-text-secondary)',
              background: 'transparent',
              border: '0.5px solid var(--color-border-tertiary)',
              borderRadius: 'var(--border-radius-md)',
              cursor: 'pointer'
            }}
          >
            Lien public
          </button>

          <button
            onClick={handleSave}
            disabled={isSaving}
            style={{
              padding: '8px 16px',
              fontSize: '15px',
              fontWeight: 600,
              color: 'var(--color-text-info)',
              background: 'var(--color-background-info)',
              border: '0.5px solid var(--color-border-info)',
              borderRadius: 'var(--border-radius-md)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <Save size={14} /> {isSaving ? 'Enregistrement...' : 'Enregistrer'}
          </button>

          <button
            onClick={handlePublish}
            disabled={isSaving}
            style={{
              padding: '8px 20px',
              fontSize: '15px',
              fontWeight: 600,
              color: '#ffffff',
              background: 'var(--c-purple-600)',
              border: 'none',
              borderRadius: 'var(--border-radius-md)',
              cursor: 'pointer'
            }}
          >
            Publier ↗
          </button>
        </div>
      </header>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {activeTab === 'edit' && activeStepIdx !== -1 && (
          <aside style={{ width: '280px', borderRight: '0.5px solid var(--color-border-tertiary)', background: 'var(--color-background-primary)', overflowY: 'auto' }}>
            <Toolbox onAddField={handleAddField} />
          </aside>
        )}

        <main style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
          {activeTab === 'edit' && (
            <div style={{ height: '100%', overflowY: 'auto', padding: '3rem 2rem' }}>
              <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                {/* Step Navigator FLAT */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'var(--color-background-primary)',
                  border: '0.5px solid var(--color-border-tertiary)',
                  padding: '6px',
                  borderRadius: 'var(--border-radius-lg)',
                  width: 'fit-content',
                  margin: '0 auto 4rem auto'
                }}>
                  <button
                    onClick={() => setActiveStepIdx(-1)}
                    style={{
                      padding: '8px 20px',
                      borderRadius: '8px',
                      fontSize: '15px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      border: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      background: activeStepIdx === -1 ? 'var(--c-purple-600)' : 'transparent',
                      color: activeStepIdx === -1 ? '#ffffff' : 'var(--color-text-secondary)'
                    }}
                  >
                    <Sparkles size={14} /> Introduction
                  </button>

                  <div style={{ width: '0.5px', height: '16px', background: 'var(--color-border-tertiary)' }} />

                  {form.sections.map((section, idx) => (
                    <button
                      key={section.id}
                      onClick={() => setActiveStepIdx(idx)}
                      style={{
                        padding: '8px 20px',
                        borderRadius: '8px',
                        fontSize: '15px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        border: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        background: activeStepIdx === idx ? 'var(--color-text-info)' : 'transparent',
                        color: activeStepIdx === idx ? '#ffffff' : 'var(--color-text-secondary)'
                      }}
                    >
                      <span style={{ opacity: 0.6 }}>{idx + 1}</span> {section.title}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      const section: FormSection = { id: `step_${Date.now()}`, title: `Étape ${form.sections.length + 1}`, description: '', fields: [], collapsed: false };
                      setForm(prev => ({ ...prev, sections: [...prev.sections, section] }));
                      setActiveStepIdx(form.sections.length);
                    }}
                    aria-label="Ajouter une étape"
                    title="Ajouter une étape"
                    style={{ width: 40, height: 40, border: '1px dashed var(--color-border-primary)', borderRadius: 10, background: 'transparent', color: 'var(--color-text-info)', display: 'grid', placeItems: 'center', cursor: 'pointer' }}
                  ><Plus size={18} /></button>
                </div>

                {activeStepIdx === -1 ? (
                  <IntroEditor form={form} onUpdateIntro={handleUpdateIntro} onUpdateTheme={handleUpdateTheme} onUpdateStyle={handleUpdateStyle} />
                ) : (
                  <FormCanvas
                    form={form}
                    selectedField={selectedField}
                    onSelectField={setSelectedField}
                    activeStepIdx={activeStepIdx}
                    setActiveStepIdx={setActiveStepIdx}
                    onUpdateField={(id, up) => setForm(prev => ({
                      ...prev,
                      sections: prev.sections.map(s => ({
                        ...s,
                        fields: s.fields.map(f => f.id === id ? { ...f, ...up } : f)
                      }))
                    }))}
                    onDeleteField={(id) => setForm(prev => ({
                      ...prev,
                      sections: prev.sections.map(s => ({
                        ...s,
                        fields: s.fields.filter(f => f.id !== id)
                      }))
                    }))}
                    onReorderFields={(newFields) => setForm(prev => ({
                      ...prev,
                      sections: prev.sections.map((s, i) => i === activeStepIdx ? { ...s, fields: newFields } : s)
                    }))}
                    onUpdateForm={(up) => setForm(prev => ({ ...prev, ...up }))}
                    viewport="desktop"
                  />
                )}
              </div>
            </div>
          )}

          {activeTab === 'preview' && (
            <div style={{ height: '100%', minHeight: 0, overflowY: 'auto', padding: '12px 16px 24px', display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
               <div style={{ width: '100%', maxWidth: '800px', background: 'var(--color-background-primary)', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-xl)', padding: '16px' }}>
                  <FormPreview form={form} viewport="desktop" />
               </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <ConditionalLogicBuilder form={form} onChange={setForm} />
          )}
        </main>

        {selectedField && activeTab === 'edit' && activeStepIdx !== -1 && (
          <aside style={{ width: '360px', borderLeft: '0.5px solid var(--color-border-tertiary)', background: 'var(--color-background-primary)', overflowY: 'auto' }}>
            <FieldConfigPanel
              field={selectedField}
              allFields={form.sections.flatMap(s => s.fields)}
              onUpdateField={(id, up) => setForm(prev => ({
                ...prev,
                sections: prev.sections.map(s => ({
                  ...s,
                  fields: s.fields.map(f => f.id === id ? { ...f, ...up } : f)
                }))
              }))}
              onClose={() => setSelectedField(null)}
            />
          </aside>
        )}
      </div>
    </div>
  );
}

export default function FormBuilderPage() {
  return (
    <Suspense fallback={<div style={{ padding: '2rem', textAlign: 'center' }}>Chargement...</div>}>
      <FormBuilderContent />
    </Suspense>
  );
}
