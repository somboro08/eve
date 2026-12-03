'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Plus,
  ChevronRight,
  CheckCircle2,
  Rocket,
  FileText,
  Trophy,
  Target,
  ArrowRight,
  Loader2,
  Calendar,
  Sparkles,
  Zap,
  Layout,
  Eye,
  X,
  Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import SelectorForm from '@/components/forms/SelectorForm';

export default function NewCampaignPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    isTest: true,
    timeLimit: 30,
    passScore: 70
  });

  // Form selector state
  const [showFormSelector, setShowFormSelector] = useState(false);
  const [selectedFormId, setSelectedFormId] = useState<string | null>(null);
  const [selectedFormName, setSelectedFormName] = useState<string>('');
  const [forms, setForms] = useState<any[]>([]);
  const [loadingForms, setLoadingForms] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    async function fetchForms() {
      setLoadingForms(true);
      try {
        const res = await fetch('/api/forms', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          setForms(data);
        }
      } catch (error) {
        console.error("Error fetching forms:", error);
      } finally {
        setLoadingForms(false);
      }
    }
    fetchForms();
  }, []);

  const handleNext = () => setStep(prev => prev + 1);
  const handleBack = () => setStep(prev => prev - 1);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      let response: Response;
      let data: any;
      if (!selectedFormId) {
        const initialFormConfig = {
          title: formData.title,
          description: formData.description,
          isTest: formData.isTest,
          timeLimit: formData.timeLimit,
          passScore: formData.passScore,
          showTimer: true,
          type: 'application',
          style: {
            primaryColor: '#2563eb',
            secondaryColor: '#4f46e5',
            backgroundColor: '#ffffff',
            textColor: '#1e293b',
            borderColor: '#e2e8f0',
            borderRadius: '12px',
            fontFamily: 'Inter',
            fontSize: '16px',
            spacing: '16px',
            padding: '24px'
          },
          sections: [
            {
              id: 'section_1',
              title: 'Informations de base',
              fields: [],
              collapsed: false
            }
          ]
        };

        response = await fetch('/api/recruitment/campaigns', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: formData.title,
            description: formData.description,
            formConfig: initialFormConfig
          })
        });

        data = await response.json();
        if (response.ok) {
          toast.success('Campagne créée avec succès !');
          router.push(`/formbuilder?id=${data.formId}`);
          setLoading(false);
          return;
        }
      } else {
        response = await fetch('/api/recruitment/campaigns', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: formData.title,
            description: formData.description,
            formId: selectedFormId
          })
        });

        data = await response.json();
        if (response.ok) {
          toast.success('Campagne créée avec succès !');
          router.push(`/recruitment/campaigns/${data.id}/dashboard`);
          setLoading(false);
          return;
        }
      }

      if (!response.ok) {
        toast.error(data.error || 'Erreur lors de la création');
      }
    } catch (error) {
      toast.error('Erreur technique');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNewForm = async () => {
    if (!formData.title.trim()) {
      toast.error('Saisissez le titre de la campagne avant de créer son formulaire.');
      return;
    }
    const initialFormConfig = {
      title: formData.title,
      description: formData.description,
      type: 'application',
      sections: [{ id: 'section_1', title: 'Informations de candidature', fields: [], collapsed: false }],
      style: { primaryColor: '#2563eb', backgroundColor: '#ffffff', textColor: '#1e293b', fontFamily: 'Inter', fontSize: '16px', spacing: '16px', padding: '24px' },
    };
    const res = await fetch('/api/recruitment/campaigns', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: formData.title, description: formData.description, formConfig: initialFormConfig }),
    });
    if (res.ok) {
      const campaign = await res.json();
      setSelectedFormId(campaign.formId);
      setSelectedFormName(campaign.form?.name || 'Formulaire de candidature');
      setShowFormSelector(false);
      toast.success('Campagne créée. Personnalisez son formulaire de candidature.');
      router.push(`/formbuilder?id=${campaign.formId}`);
    } else {
      const data = await res.json().catch(() => ({}));
      toast.error(data.error || 'Impossible de créer la campagne et son formulaire.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6">
      <div className="max-w-3xl w-full">
        {/* Progress Bar */}
        <div className="flex items-center justify-center gap-4 mb-12">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all border-2 bg-blue-600 text-white shadow-lg shadow-blue-200">
                {step >= s ? <CheckCircle2 className="w-6 h-6" /> : s}
              </div>
              {s < 3 && <div className={`w-16 h-1 rounded-full ${step > s ? 'bg-blue-600' : 'bg-slate-200'}`} />}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-[40px] border border-slate-200 p-10 md:p-16 shadow-2xl shadow-slate-200 relative overflow-hidden">
          {/* Background Decorative Elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full -mr-32 -mt-32 opacity-50" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-50 rounded-full -ml-16 -mb-16 opacity-50" />

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="relative z-10"
              >
                <div className="flex items-center gap-3 mb-8">
                  <div className="p-3 bg-blue-100 text-blue-600 rounded-2xl">
                    <Target className="w-8 h-8" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Nouvelle Campagne</h2>
                    <p className="text-slate-500 font-medium">Commençons par les bases de votre recrutement.</p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-black text-slate-700 uppercase tracking-widest mb-3">Titre de l'Offre</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="Ex: Responsable Marketing Senior"
                      className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all text-lg font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-black text-slate-700 uppercase tracking-widest mb-3">Description / Missions</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={5}
                      placeholder="Décrivez le rôle et les responsabilités..."
                      className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 outline-none transition-all text-lg"
                    />
                  </div>
                </div>

                <div className="mt-12 flex justify-end">
                  <button onClick={handleNext} disabled={!formData.title} className="flex items-center px-10 py-4 bg-slate-900 text-white rounded-2xl font-black hover:bg-slate-800 disabled:opacity-50 transition-all shadow-xl shadow-slate-300">
                    <ArrowRight className="w-5 h-5 ml-2" /> Suivant
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="relative z-10"
              >
                <div className="flex items-center gap-3 mb-8">
                  <div className="p-3 bg-indigo-100 text-indigo-600 rounded-2xl">
                    <Zap className="w-8 h-8" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Configuration du Test</h2>
                    <p className="text-slate-500 font-medium">Comment souhaitez-vous évaluer vos candidats ?</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <button
                    onClick={() => setFormData({ ...formData, isTest: false })}
                    className={`p-8 rounded-3xl border-2 text-left transition-all ${
                      !formData.isTest ? 'border-blue-500 bg-blue-50 shadow-lg' : 'border-slate-100 bg-white hover:border-slate-300'
                    }`}
                  >
                    <Layout className={`w-10 h-10 mb-4 ${!formData.isTest ? 'text-blue-600' : 'text-slate-400'}`} />
                    <h3 className="text-xl font-black text-slate-900">Formulaire Simple</h3>
                    <p className="text-slate-500 mt-2 text-sm">Collectez des informations standard sans score ni temps limité.</p>
                  </button>

                  <button
                    onClick={() => setFormData({ ...formData, isTest: true })}
                    className={`p-8 rounded-3xl border-2 text-left transition-all ${
                      formData.isTest ? 'border-blue-500 bg-blue-50 shadow-lg' : 'border-slate-100 bg-white hover:border-slate-300'
                    }`}
                  >
                    <Trophy className={`w-10 h-10 mb-4 ${formData.isTest ? 'text-blue-600' : 'text-slate-400'}`} />
                    <h3 className="text-xl font-black text-slate-900">Test / Quiz Pro</h3>
                    <p className="text-slate-500 mt-2 text-sm">Chronométrez le test et calculez un score automatique basé sur les bonnes réponses.</p>
                  </button>
                </div>

                {formData.isTest && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-8 grid grid-cols-2 gap-6 bg-slate-50 p-6 rounded-3xl border border-slate-200"
                  >
                    <div>
                      <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Temps Limité (min)</label>
                      <input
                        type="number"
                        value={formData.timeLimit}
                        onChange={(e) => setFormData({ ...formData, timeLimit: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Score Admission (%)</label>
                      <input
                        type="number"
                        value={formData.passScore}
                        onChange={(e) => setFormData({ ...formData, passScore: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl outline-none"
                      />
                    </div>
                  </motion.div>
                )}

                <div className="mt-12 flex justify-between">
                  <button onClick={handleBack} className="px-8 py-4 text-slate-500 font-bold hover:text-slate-900">Retour</button>
                  <button onClick={handleNext} className="flex items-center px-10 py-4 bg-slate-900 text-white rounded-2xl font-black hover:bg-slate-800 transition-all">
                    <ArrowRight className="w-5 h-5 ml-2" /> Suivant
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="text-center relative z-10"
              >
                <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8">
                  <Rocket className="w-12 h-12" />
                </div>
                <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-4">Prêt à décoller !</h2>
                <p className="text-slate-500 text-lg mb-12 max-w-md mx-auto">
                  Votre campagne <strong>"{formData.title}"</strong> est prête à être configurée. Vous allez être redirigé vers le Builder pour créer vos questions.
                </p>

                <div className="bg-slate-50 rounded-3xl p-8 border border-slate-100 text-left mb-12">
                  <div className="flex items-center gap-3 mb-4">
                    <Sparkles className="w-6 h-6 text-blue-500" />
                    <span className="font-bold text-slate-900">Résumé de la configuration</span>
                  </div>
                  <ul className="space-y-3">
                    <li className="flex items-center text-slate-600">
                      <CheckCircle2 className="w-5 h-5 mr-3 text-green-500" /> Campagne {formData.isTest ? 'avec Test/Quiz' : 'Formulaire standard'}
                    </li>
                    {formData.isTest && (
                      <li className="flex items-center text-slate-600">
                        <CheckCircle2 className="w-5 h-5 mr-3 text-green-500" /> Chronomètre réglé sur {formData.timeLimit} minutes
                      </li>
                    )}
                    <li className="flex items-center text-slate-600">
                      <CheckCircle2 className="w-5 h-5 mr-3 text-green-500" /> Lien public généré automatiquement
                    </li>
                  </ul>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <button onClick={handleBack} className="flex-1 py-4 text-slate-500 font-bold hover:text-slate-900">Précédent</button>
                  <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="flex-1 flex items-center justify-center px-10 py-5 bg-blue-600 text-white rounded-2xl font-black text-xl hover:bg-blue-700 transition-all shadow-xl shadow-blue-200"
                  >
                    {loading ? (
                      <Loader2 className="w-6 h-6 animate-spin" />
                    ) : (
                      <>
                        Lancer le Builder
                        <ChevronRight className="w-6 h-6 ml-2" />
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form Selector Sidebar - Always visible on mobile, optional on desktop */}
          {showFormSelector && (
            <div className="fixed inset-0 z-40 bg-black/40 overflow-y-auto">
              <SelectorForm
              onSelect={(id, name) => {
                setSelectedFormId(id);
                setSelectedFormName(name);
                  setShowFormSelector(false);
                }}
                initialFocus={true}
                placeholder="Rechercher un formulaire existant..."
              />
            </div>
          )}

          {/* Floating form selector button (desktop) */}
          {!showFormSelector && (
            <button
              onClick={() => setShowFormSelector((o) => !o)}
              className="hidden md:block fixed bottom-6 right-6 bg-blue-600 text-white rounded-full p-3 shadow-lg hover:bg-blue-700 transition-all z-50"
              aria-label="Sélectionner un formulaire"
            >
              <FileText className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
