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
  Link2 as LinkIcon,
  CheckCircle,
  Plus,
  X,
  CalendarDays,
  ClipboardList,
  Briefcase,
  MessageCircle,
  BarChart3,
} from 'lucide-react';

type TabType = 'edit' | 'preview' | 'settings';
type StarterId = 'event' | 'survey' | 'application' | 'contact' | 'blank';

const starterOptions = [
  { id: 'event', title: 'Inscription à un événement', description: 'Coordonnées, contact et choix de billet.', icon: CalendarDays, tint: 'bg-violet-50 text-violet-700' },
  { id: 'survey', title: 'Enquête de satisfaction', description: 'Note, recommandation et commentaire.', icon: ClipboardList, tint: 'bg-sky-50 text-sky-700' },
  { id: 'application', title: 'Candidature', description: 'Profil, coordonnées et motivation.', icon: Briefcase, tint: 'bg-amber-50 text-amber-700' },
  { id: 'contact', title: 'Formulaire de contact', description: 'Nom, adresse e-mail et message.', icon: MessageCircle, tint: 'bg-emerald-50 text-emerald-700' },
  { id: 'blank', title: 'Partir de zéro', description: 'Un canevas vide à construire comme vous le souhaitez.', icon: Plus, tint: 'bg-slate-100 text-slate-700' },
] as const;

const starterFields: Record<Exclude<StarterId, 'blank'>, Pick<FormField, 'type' | 'label' | 'required' | 'placeholder' | 'options'>[]> = {
  event: [
    { type: 'text', label: 'Nom complet', required: true, placeholder: 'Ex. Amina Sèhou', options: undefined },
    { type: 'email', label: 'Adresse e-mail', required: true, placeholder: 'vous@exemple.com', options: undefined },
    { type: 'phone', label: 'Téléphone', required: false, placeholder: '+229 00 00 00 00', options: undefined },
    { type: 'radio', label: 'Type de billet', required: true, placeholder: '', options: [{ label: 'Standard', value: 'standard' }, { label: 'VIP', value: 'vip' }] },
  ],
  survey: [
    { type: 'rating', label: 'Comment évaluez-vous votre expérience ?', required: true, placeholder: '', options: undefined },
    { type: 'radio', label: 'Recommanderiez-vous cet événement ?', required: true, placeholder: '', options: [{ label: 'Oui', value: 'oui' }, { label: 'Non', value: 'non' }] },
    { type: 'textarea', label: 'Que pouvons-nous améliorer ?', required: false, placeholder: 'Votre avis nous aide à progresser…', options: undefined },
  ],
  application: [
    { type: 'text', label: 'Nom complet', required: true, placeholder: 'Votre prénom et votre nom', options: undefined },
    { type: 'email', label: 'Adresse e-mail', required: true, placeholder: 'vous@exemple.com', options: undefined },
    { type: 'text', label: 'Poste ou domaine recherché', required: true, placeholder: 'Ex. Chargé·e de projet', options: undefined },
    { type: 'textarea', label: 'Présentez votre motivation', required: true, placeholder: 'Quelques lignes suffisent…', options: undefined },
  ],
  contact: [
    { type: 'text', label: 'Nom complet', required: true, placeholder: 'Votre nom', options: undefined },
    { type: 'email', label: 'Adresse e-mail', required: true, placeholder: 'vous@exemple.com', options: undefined },
    { type: 'text', label: 'Objet de votre demande', required: true, placeholder: 'Comment pouvons-nous vous aider ?', options: undefined },
    { type: 'textarea', label: 'Votre message', required: true, placeholder: 'Écrivez votre message ici…', options: undefined },
  ],
};

function createStarterConfig(starterId: StarterId): FormConfig {
  const now = new Date().toISOString();
  const option = starterOptions.find((item) => item.id === starterId)!;
  const type = starterId === 'blank' ? 'contact' : starterId;
  const fields = starterId === 'blank' ? [] : starterFields[starterId].map((preset, index): FormField => {
    const id = `field_${Date.now()}_${index}`;
    const name = preset.label.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
    return { ...preset, id, name, position: { x: 0, y: index, width: 12, order: index } };
  });

  return {
    ...initialFormConfig,
    id: `form_${Date.now()}`,
    title: starterId === 'blank' ? 'Formulaire sans titre' : option.title,
    type,
    header: [{ id: `header_${Date.now()}`, type: 'title', content: starterId === 'blank' ? 'Titre du formulaire' : option.title, style: { textAlign: 'left', fontWeight: 'bold' } }],
    intro: { ...initialFormConfig.intro, images: [], title: starterId === 'blank' ? 'Bienvenue' : option.title, description: option.description, content: undefined },
    sections: [{ id: `section_${Date.now()}`, title: 'Questions', description: 'Les champs avec * sont obligatoires.', fields, collapsed: false }],
    style: { ...initialFormConfig.style },
    created: now,
    updated: now,
    status: 'draft',
  };
}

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
  const [toolsOpen, setToolsOpen] = useState(false);
  const [showTemplatePicker, setShowTemplatePicker] = useState(!formId);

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
    const labels: Partial<Record<FieldType, string>> = {
      text: 'Texte court', textarea: 'Texte long', email: 'Adresse e-mail', phone: 'Téléphone', url: 'Lien',
      number: 'Nombre', address: 'Adresse', date: 'Date', time: 'Heure', datetime: 'Date et heure',
      select: 'Menu déroulant', radio: 'Choix unique', checkbox: 'Choix multiples', file: 'Fichier à joindre',
      image: 'Image à joindre', signature: 'Signature', rating: 'Note', scale: 'Échelle', section: 'Titre de section', divider: 'Séparateur',
    };
    const id = `field_${Date.now()}`;
    const currentFields = form.sections[activeStepIdx]?.fields ?? [];
    const newField: FormField = {
      id,
      type: fieldType,
      label: labels[fieldType] || 'Nouvelle question',
      name: id,
      placeholder: fieldType === 'email' ? 'vous@exemple.com' : 'Saisissez votre réponse…',
      required: ['email', 'text', 'textarea'].includes(fieldType),
      options: ['select', 'radio', 'checkbox'].includes(fieldType) ? [{ label: 'Option 1', value: 'option_1' }, { label: 'Option 2', value: 'option_2' }] : undefined,
      position: { x: 0, y: currentFields.length, width: 12, order: currentFields.length }
    };
    setForm(prev => ({
      ...prev,
      sections: prev.sections.map((section, idx) =>
        idx === activeStepIdx ? { ...section, fields: [...section.fields, newField] } : section
      )
    }));
    setSelectedField(newField);
  };

  const handleChooseStarter = (starterId: StarterId) => {
    const nextForm = createStarterConfig(starterId);
    setForm(nextForm);
    setActiveStepIdx(0);
    setSelectedField(null);
    setActiveTab('edit');
    setShowTemplatePicker(false);
    setToolsOpen(starterId === 'blank');
  };

  if (isLoading) return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ fontSize: '16px', color: 'var(--color-text-tertiary)' }}>Initialisation de l'éditeur...</p>
    </div>
  );

  if (showTemplatePicker && !formId) return (
    <main className="min-h-[calc(100vh-64px)] bg-background-secondary px-4 py-10 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-5xl">
        <p className="mb-3 text-sm font-bold uppercase tracking-[0.16em] text-brand-700">Création rapide</p>
        <h1 className="font-display text-3xl font-bold text-text-primary sm:text-4xl">Que voulez-vous créer ?</h1>
        <p className="mt-3 max-w-2xl text-lg text-text-secondary">Choisissez un modèle prêt à l’emploi. Vous pourrez modifier chaque question, le style et les réglages avant de publier.</p>
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {starterOptions.map((starter) => (
            <button key={starter.id} type="button" onClick={() => handleChooseStarter(starter.id)} className="group rounded-2xl border border-border-tertiary bg-background-primary p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-brand-600 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
              <span className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${starter.tint}`}><starter.icon size={23} aria-hidden /></span>
              <span className="mt-4 block text-lg font-bold text-text-primary">{starter.title}</span>
              <span className="mt-2 block min-h-12 text-base leading-6 text-text-secondary">{starter.description}</span>
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-700">Utiliser ce modèle <Plus size={16} aria-hidden /></span>
            </button>
          ))}
        </div>
        <p className="mt-7 text-sm text-text-tertiary">Tous les modèles commencent en brouillon : vos réponses ne sont pas encore publiques.</p>
      </div>
    </main>
  );

  const patchField = (id: string, up: Partial<FormField>) => {
    setForm(prev => ({
      ...prev,
      sections: prev.sections.map(sec => ({
        ...sec,
        fields: sec.fields.map(f => (f.id === id ? { ...f, ...up } : f)),
      })),
    }));
    setSelectedField(current => current?.id === id ? { ...current, ...up } : current);
  };

  const addStep = () => {
    const section: FormSection = { id: `step_${Date.now()}`, title: `Étape ${form.sections.length + 1}`, description: '', fields: [], collapsed: false };
    setForm(prev => ({ ...prev, sections: [...prev.sections, section] }));
    setActiveStepIdx(form.sections.length);
  };

  const tabs = [
    { id: 'edit', label: 'Édition', icon: Layers },
    { id: 'preview', label: 'Aperçu', icon: Eye },
    { id: 'settings', label: 'Logique', icon: Zap },
  ] as const;

  const canEditFields = activeTab === 'edit' && activeStepIdx !== -1;

  return (
    <div className="fb-shell formbuilder-shell">
      <header className="fb-header">
        <div className="fb-header__title">
          <button type="button" className="fb-iconbtn" onClick={() => router.back()} aria-label="Retour" title="Retour">
            <ArrowLeft size={22} aria-hidden />
          </button>
          <div className="fb-titlefield">
            <span>Formulaire</span>
            <input
              aria-label="Titre du formulaire"
              value={form.title}
              onChange={(e) => setForm(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Titre du formulaire"
            />
          </div>
        </div>

        <div className="fb-header__actions">
          {formId && (
            <button type="button" className="fb-btn" onClick={() => router.push(`/forms/${formId}/dashboard`)} title="Voir les réponses de ce formulaire">
              <BarChart3 size={20} aria-hidden /><span className="fb-hide-sm">Réponses</span>
            </button>
          )}
          <button type="button" className="fb-btn" onClick={copyToClipboard} title="Copier le lien public">
            <LinkIcon size={20} aria-hidden /><span className="fb-hide-sm">Lien public</span>
          </button>
          <button type="button" className="fb-btn" onClick={handleSave} disabled={isSaving} title="Enregistrer">
            <Save size={20} aria-hidden /><span className="fb-hide-sm">{isSaving ? 'Enregistrement…' : 'Enregistrer'}</span>
          </button>
          <button type="button" className="fb-btn fb-btn--primary" onClick={handlePublish} disabled={isSaving}>
            <Share2 size={20} aria-hidden /><span>Publier</span>
          </button>
        </div>

        <nav className="fb-tabs" role="tablist" aria-label="Sections de l’éditeur">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => { setActiveTab(tab.id); setToolsOpen(false); }}
            >
              <tab.icon size={20} aria-hidden />
              {tab.label}
            </button>
          ))}
        </nav>
      </header>

      <div className="fb-body">
        {canEditFields && toolsOpen && <button type="button" className="fb-backdrop" aria-label="Fermer" onClick={() => setToolsOpen(false)} />}
        {canEditFields && (
          <aside className="fb-aside fb-aside--tools" data-open={toolsOpen} aria-label="Types de questions">
            <div className="fb-aside__head">
              <strong>Ajouter une question</strong>
              <button type="button" className="fb-iconbtn" onClick={() => setToolsOpen(false)} aria-label="Fermer"><X size={22} aria-hidden /></button>
            </div>
            <Toolbox onAddField={(type: FieldType) => { handleAddField(type); setToolsOpen(false); }} />
          </aside>
        )}

        <main className="fb-main">
          {activeTab === 'edit' && (
            <div className="fb-scroll">
              <div className="fb-content">
                <div className="fb-steps" role="tablist" aria-label="Étapes du formulaire">
                  <button type="button" role="tab" aria-selected={activeStepIdx === -1} onClick={() => setActiveStepIdx(-1)}>
                    <Sparkles size={18} aria-hidden /> Introduction
                  </button>
                  {form.sections.map((section, idx) => (
                    <button key={section.id} type="button" role="tab" aria-selected={activeStepIdx === idx} onClick={() => setActiveStepIdx(idx)}>
                      <span className="fb-steps__num">{idx + 1}</span> {section.title}
                    </button>
                  ))}
                  <button type="button" className="fb-steps__add" onClick={addStep} aria-label="Ajouter une étape" title="Ajouter une étape">
                    <Plus size={20} aria-hidden />
                  </button>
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
                    onUpdateField={patchField}
                    onDeleteField={(id) => setForm(prev => ({
                      ...prev,
                      sections: prev.sections.map(sec => ({ ...sec, fields: sec.fields.filter(f => f.id !== id) })),
                    }))}
                    onReorderFields={(newFields) => setForm(prev => ({
                      ...prev,
                      sections: prev.sections.map((sec, i) => (i === activeStepIdx ? { ...sec, fields: newFields } : sec)),
                    }))}
                    onUpdateForm={(up) => setForm(prev => ({ ...prev, ...up }))}
                    viewport="desktop"
                  />
                )}
              </div>
            </div>
          )}

          {activeTab === 'preview' && (
            <div className="fb-scroll">
              <FormPreview form={form} viewport="desktop" />
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="fb-scroll">
              <ConditionalLogicBuilder form={form} onChange={setForm} />
            </div>
          )}
        </main>

        {canEditFields && selectedField && (
          <>
            <button type="button" className="fb-backdrop fb-backdrop--config" aria-label="Fermer" onClick={() => setSelectedField(null)} />
            <aside className="fb-aside fb-aside--config" data-open aria-label="Réglages de la question">
              <FieldConfigPanel
                field={selectedField}
                allFields={form.sections.flatMap(sec => sec.fields)}
                onUpdateField={patchField}
                onClose={() => setSelectedField(null)}
              />
            </aside>
          </>
        )}
      </div>

      {canEditFields && !toolsOpen && (
        <button type="button" className="fb-fab" onClick={() => setToolsOpen(true)}>
          <Plus size={22} aria-hidden /> Question
        </button>
      )}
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
