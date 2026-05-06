"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  Save, 
  Plus, 
  Trash2, 
  Settings, 
  FileText, 
  CheckCircle2, 
  Layout, 
  GripVertical,
  Palette,
  Eye,
  Settings2,
  ListFilter,
  BarChart,
  Link as LinkIcon
} from "lucide-react";
import { getProgramById, updateProgramStatuses, updateProgramCriteria, createProgramForm } from "../../actions";

export default function ProgramConfigurationPage() {
  const { id } = useParams();
  const router = useRouter();
  const [program, setProgram] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"workflow" | "criteria" | "form" | "settings">("workflow");
  
  // Statuses state
  const [statuses, setStatuses] = useState<any[]>([]);
  // Criteria state
  const [criteria, setCriteria] = useState<any[]>([]);

  useEffect(() => {
    async function loadProgram() {
      try {
        const data = await getProgramById(id as string);
        if (!data) router.push("/programs");
        setProgram(data);
        setStatuses(data?.statuses.length > 0 ? data.statuses : [
          { name: "Reçu", color: "#3b82f6", order: 0 },
          { name: "En cours d'analyse", color: "#6366f1", order: 1 },
          { name: "Présélectionné", color: "#a855f7", order: 2 },
          { name: "Accepté", color: "#22c55e", order: 3 },
          { name: "Refusé", color: "#ef4444", order: 4 },
        ]);
        setCriteria(data?.criteria.length > 0 ? data.criteria : [
          { name: "Expérience", weight: 1, maxScore: 10 },
          { name: "Motivation", weight: 1, maxScore: 10 },
        ]);
      } catch (error) {
        console.error("Failed to load program:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadProgram();
  }, [id, router]);

  const handleSaveWorkflow = async () => {
    try {
      await updateProgramStatuses(id as string, statuses);
      alert("Workflow sauvegardé !");
    } catch (error) {
      console.error("Failed to save workflow:", error);
    }
  };

  const handleSaveCriteria = async () => {
    try {
      await updateProgramCriteria(id as string, criteria);
      alert("Critères sauvegardés !");
    } catch (error) {
      console.error("Failed to save criteria:", error);
    }
  };

  const handleCreateForm = async () => {
    try {
      const form = await createProgramForm(id as string, `Formulaire - ${program.title}`);
      setProgram({ ...program, formId: form.id, form });
      alert("Formulaire créé ! Redirection vers le builder...");
      router.push(`/formbuilder?id=${form.id}`);
    } catch (error) {
      console.error("Failed to create form:", error);
    }
  };

  if (isLoading) return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => router.push('/programs')} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <ArrowLeft className="w-5 h-5 text-gray-500" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-gray-900">{program.title}</h1>
                <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-xs font-bold rounded-lg border border-blue-100 uppercase tracking-wider">
                  Configurateur
                </span>
              </div>
              <p className="text-xs text-gray-500 font-medium">ID: {id}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => window.open(`/f/${program.formId}`, '_blank')}
              className="px-4 py-2 text-sm font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition-all"
            >
              Aperçu candidat
            </button>
            <button className="px-5 py-2 bg-blue-600 text-white text-sm font-bold rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all flex items-center gap-2">
              <Save className="w-4 h-4" />
              Sauvegarder tout
            </button>
          </div>
        </div>

        {/* Tabs Navigation */}
        <div className="max-w-7xl mx-auto px-6 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-8 py-2">
            {[
              { id: "workflow", label: "Workflow & Statuts", icon: ListFilter },
              { id: "criteria", label: "Grille d'évaluation", icon: BarChart },
              { id: "form", label: "Formulaire", icon: FileText },
              { id: "settings", label: "Paramètres avancés", icon: Settings2 },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 py-4 px-2 border-b-2 transition-all font-bold text-sm whitespace-nowrap ${
                  activeTab === tab.id 
                    ? "border-blue-600 text-blue-600" 
                    : "border-transparent text-gray-500 hover:text-gray-900"
                }`}
              >
                <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? "text-blue-600" : "text-gray-400"}`} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-10">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Tab: Workflow */}
          {activeTab === "workflow" && (
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Cycle de vie des candidatures</h2>
                <p className="text-gray-500">Définissez les étapes par lesquelles passera chaque dossier.</p>
              </div>

              <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
                  <h3 className="font-bold text-gray-900">Statuts personnalisés</h3>
                  <button 
                    onClick={() => setStatuses([...statuses, { name: "Nouveau statut", color: "#3b82f6", order: statuses.length }])}
                    className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-xl text-sm font-bold hover:bg-blue-100 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Ajouter une étape
                  </button>
                </div>
                <div className="divide-y divide-gray-100">
                  {statuses.map((status, index) => (
                    <div key={index} className="flex items-center gap-4 p-4 group hover:bg-gray-50 transition-colors">
                      <div className="cursor-grab p-1 text-gray-300 hover:text-gray-500">
                        <GripVertical className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <input
                          type="text"
                          value={status.name}
                          onChange={(e) => {
                            const newStatuses = [...statuses];
                            newStatuses[index].name = e.target.value;
                            setStatuses(newStatuses);
                          }}
                          className="w-full bg-transparent border-none focus:ring-0 font-bold text-gray-900 placeholder:text-gray-300"
                          placeholder="Nom du statut..."
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={status.color}
                          onChange={(e) => {
                            const newStatuses = [...statuses];
                            newStatuses[index].color = e.target.value;
                            setStatuses(newStatuses);
                          }}
                          className="w-8 h-8 rounded-lg overflow-hidden border-none cursor-pointer"
                        />
                        <button 
                          onClick={() => setStatuses(statuses.filter((_, i) => i !== index))}
                          className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-6 bg-gray-50 border-t border-gray-100">
                  <button 
                    onClick={handleSaveWorkflow}
                    className="w-full py-4 bg-white border-2 border-blue-600 text-blue-600 rounded-2xl font-bold hover:bg-blue-600 hover:text-white transition-all"
                  >
                    Mettre à jour le workflow
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Tab: Criteria */}
          {activeTab === "criteria" && (
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Grille de notation</h2>
                <p className="text-gray-500">Configurez les critères sur lesquels les évaluateurs noteront les candidats.</p>
              </div>

              <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
                  <h3 className="font-bold text-gray-900">Critères de sélection</h3>
                  <button 
                    onClick={() => setCriteria([...criteria, { name: "Nouveau critère", weight: 1, maxScore: 10 }])}
                    className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-xl text-sm font-bold hover:bg-blue-100 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Ajouter un critère
                  </button>
                </div>
                <div className="p-6 space-y-6">
                  {criteria.map((criterion, index) => (
                    <div key={index} className="flex flex-col md:flex-row gap-6 p-6 bg-gray-50 rounded-2xl border border-gray-200 relative group">
                      <div className="flex-1 space-y-4">
                        <div>
                          <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">Nom du critère</label>
                          <input
                            type="text"
                            value={criterion.name}
                            onChange={(e) => {
                              const newCriteria = [...criteria];
                              newCriteria[index].name = e.target.value;
                              setCriteria(newCriteria);
                            }}
                            className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">Coefficient (Poids)</label>
                            <input
                              type="number"
                              value={criterion.weight}
                              onChange={(e) => {
                                const newCriteria = [...criteria];
                                newCriteria[index].weight = parseFloat(e.target.value);
                                setCriteria(newCriteria);
                              }}
                              className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
                            />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">Note maximale</label>
                            <input
                              type="number"
                              value={criterion.maxScore}
                              onChange={(e) => {
                                const newCriteria = [...criteria];
                                newCriteria[index].maxScore = parseInt(e.target.value);
                                setCriteria(newCriteria);
                              }}
                              className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
                            />
                          </div>
                        </div>
                      </div>
                      <button 
                        onClick={() => setCriteria(criteria.filter((_, i) => i !== index))}
                        className="absolute top-4 right-4 p-2 text-gray-300 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="p-6 bg-gray-50 border-t border-gray-100">
                  <button 
                    onClick={handleSaveCriteria}
                    className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
                  >
                    Sauvegarder la grille d'évaluation
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Tab: Form */}
          {activeTab === "form" && (
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Configuration du formulaire</h2>
                <p className="text-gray-500">Créez et personnalisez les questions auxquelles les candidats devront répondre.</p>
              </div>

              {!program.formId ? (
                <div className="bg-white rounded-3xl p-12 border-2 border-dashed border-gray-200 text-center">
                  <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Layout className="w-10 h-10" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Aucun formulaire associé</h3>
                  <p className="text-gray-500 max-w-sm mx-auto mb-8">
                    Chaque programme a besoin d'un formulaire pour collecter les candidatures.
                  </p>
                  <button 
                    onClick={handleCreateForm}
                    className="inline-flex items-center px-8 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    Créer le formulaire
                  </button>
                </div>
              ) : (
                <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
                  <div className="p-10 flex flex-col md:flex-row items-center gap-10">
                    <div className="w-full md:w-1/3 aspect-[3/4] bg-gray-50 rounded-2xl border border-gray-200 p-4 space-y-4">
                      <div className="h-6 w-3/4 bg-gray-200 rounded-full"></div>
                      <div className="h-4 w-full bg-gray-100 rounded-full"></div>
                      <div className="h-32 w-full bg-white rounded-xl border border-gray-100"></div>
                      <div className="h-10 w-full bg-blue-600 rounded-xl opacity-20"></div>
                    </div>
                    <div className="flex-1 space-y-6">
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-green-50 text-green-600 rounded-2xl">
                          <CheckCircle2 className="w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900">Formulaire actif</h4>
                          <p className="text-sm text-gray-500">{program.form?.name}</p>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <button 
                          onClick={() => router.push(`/formbuilder?id=${program.formId}`)}
                          className="w-full flex items-center justify-center gap-2 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
                        >
                          <Settings className="w-5 h-5" />
                          Ouvrir le Builder Avancé
                        </button>
                        <button 
                          onClick={() => window.open(`/f/${program.formId}`, '_blank')}
                          className="w-full flex items-center justify-center gap-2 py-4 bg-white border border-gray-200 text-gray-600 rounded-2xl font-bold hover:bg-gray-50 transition-all"
                        >
                          <Eye className="w-5 h-5 text-gray-400" />
                          Prévisualiser
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="p-6 bg-blue-50 border-t border-blue-100 flex items-center gap-4">
                    <LinkIcon className="w-5 h-5 text-blue-600" />
                    <div className="flex-1 truncate">
                      <span className="text-xs font-bold text-blue-400 uppercase tracking-wider block">Lien de soumission public</span>
                      <code className="text-sm font-bold text-blue-800">https://eventflow.pro/f/{program.formId}</code>
                    </div>
                    <button className="px-4 py-2 bg-white text-blue-600 rounded-xl text-xs font-bold shadow-sm hover:shadow-md transition-all">
                      Copier
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
