"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { 
  Plus, BarChart3, HelpCircle, LayoutList, 
  CheckCircle2, Play, Users, MoreVertical, 
  Zap, Award, FileText, Vote, Terminal, 
  Clock, X, Save, ArrowRight, Settings,
  Eye, Trash2, Shield, MessageSquare, AlertCircle,
  ChevronRight, ChevronDown, ListPlus, Radio,
  Activity
} from "lucide-react";

type InteractionType = "QUIZ" | "POLL" | "EXERCISE" | "SURVEY";

interface Question {
  id: string;
  type: "text" | "choice" | "multiple" | "file" | "rating";
  label: string;
  required: boolean;
  options?: string[];
  logic?: {
    showIf?: {
      questionId: string;
      value: string;
    };
  };
}

export default function InteractionsManagementPage() {
  const { id } = useParams();
  const [interactions, setInteractions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Creation Overlay States
  const [showConfigOverlay, setShowConfigOverlay] = useState(false);
  const [selectedType, setSelectedType] = useState<InteractionType | null>(null);
  const [activeStep, setActiveStep] = useState<"CONFIG" | "BUILDER">("CONFIG");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Activity Configuration
  const [activityConfig, setConfig] = useState({
    title: "",
    description: "",
    startDate: "",
    endDate: ""
  });

  // Builder States
  const [questions, setQuestions] = useState<Question[]>([]);

  const interactionTypes = [
    { id: "QUIZ" as const, label: "Quiz", icon: HelpCircle, color: "text-c-purple-600", glow: "", desc: "Évaluez les connaissances des participants et consultez leurs résultats." },
    { id: "POLL" as const, label: "Sondage", icon: BarChart3, color: "text-accent-purple", glow: "", desc: "Recueil d'opinions et votes instantanés des unités." },
    { id: "EXERCISE" as const, label: "Exercice", icon: FileText, color: "text-accent-orange", glow: "", desc: "Demandez aux participants de transmettre un document ou un travail." },
    { id: "SURVEY" as const, label: "Questionnaire", icon: LayoutList, color: "text-accent-pink", glow: "", desc: "Recueillez les retours des participants après l’événement." },
  ];

  const handleInitCreation = (type: InteractionType) => {
    setSelectedType(type);
    setConfig({
      title: interactionTypes.find((item) => item.id === type)?.label ?? "Nouvelle activité",
      description: "",
      startDate: "",
      endDate: ""
    });
    setShowConfigOverlay(true);
    setActiveStep("CONFIG");
  };

  const addQuestion = () => {
    const newQ: Question = {
      id: `q_${Date.now()}`,
      type: "text",
      label: "Nouvelle activité",
      required: false
    };
    setQuestions([...questions, newQ]);
  };

  const updateQuestion = (qId: string, updates: Partial<Question>) => {
    setQuestions(questions.map(q => q.id === qId ? { ...q, ...updates } : q));
  };

  if (loading && interactions.length === 0) {
    // Simulated load
    setTimeout(() => setLoading(false), 1000);
  }

  return (
    <div className="space-y-12 animate-in fade-in duration-500 font-sans">
      <div className="flex justify-between items-start border-b border-border-tertiary pb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Activity className="w-4 h-4 text-c-purple-600" />
            <h2 className="text-[13px] font-bold text-text-primary font-sans">Activités et interactions</h2>
          </div>
          <h1 className="text-3xl font-bold text-text-primary">Activités & <span className="text-c-purple-600">Interactions</span></h1>
        </div>
      </div>

      {/* Type Selection Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         {interactionTypes.map((type) => (
           <button 
             key={type.id}
             onClick={() => handleInitCreation(type.id)}
             className={`bg-background-primary p-8 rounded-lg border border-border-tertiary hover:border-border-secondary/20 transition-all text-left flex flex-col group relative overflow-hidden ${type.glow}`}
           >
              <div className="absolute top-0 left-0 w-1 h-12 bg-current opacity-20 group-hover:opacity-100 transition-opacity" style={{ color: `var(--${type.color})` }}></div>
              <div className={`p-4 rounded-lg border border-border-tertiary w-fit mb-6 bg-background-secondary group-hover:scale-110 transition-transform ${type.color}`}>
                 <type.icon className="w-6 h-6 stroke-[1.5px]" />
              </div>
              <h4 className="text-sm font-bold text-text-primary mb-2 ">{type.label}</h4>
              <p className="text-[12px] text-text-tertiary mb-8 flex-1 font-sans uppercase leading-relaxed">{type.desc}</p>
              <div className="flex items-center gap-3 text-text-primary text-[12px] font-bold group-hover:gap-5 transition-all">
                 Créer une activité <Plus className="h-3 w-3" />
              </div>
           </button>
         ))}
      </div>

      {/* Existing Activity Registry */}
      <div className="space-y-8 pt-12 border-t border-border-tertiary">
         <div className="flex justify-between items-center px-2">
            <div className="flex items-center gap-3">
               <Activity className="w-4 h-4 text-c-purple-600" />
               <h3 className="text-[12px] font-bold text-text-tertiary ">Activités de l’événement</h3>
            </div>
         </div>

         {interactions.length === 0 ? (
            <div className="bg-background-secondary rounded-lg border border-dashed border-border-tertiary p-24 text-center">
               <Zap className="h-12 w-12 text-text-tertiary mx-auto mb-6" />
               <p className="text-[12px] font-bold text-text-tertiary ">Aucune activité créée pour le moment</p>
               <p className="text-[11px] text-text-tertiary mt-2 font-sans uppercase">Choisissez un type d activité ci-dessus pour commencer.</p>
            </div>
         ) : (
           <div className="grid grid-cols-1 gap-4">
              {/* List of activities will go here */}
           </div>
         )}
      </div>

      {/* THE MAIN OVERLAY SYSTEM */}
      {showConfigOverlay && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-xl animate-in fade-in duration-300" onClick={() => !isSubmitting && setShowConfigOverlay(false)}></div>
          
          <div className={`relative w-full ${activeStep === "CONFIG" ? "max-w-2xl" : "max-w-5xl h-[85vh]"} bg-background-secondary border border-border-tertiary rounded-lg shadow-lg overflow-hidden flex flex-col animate-in zoom-in-95 duration-200`}>
            {/* Overlay Side Accent */}
            <div className={`absolute top-0 left-0 w-1 h-full ${selectedType ? interactionTypes.find(t => t.id === selectedType)?.color.replace('text-', 'bg-') : 'bg-c-purple-600'}`}></div>

            {/* Overlay Header */}
            <div className="p-8 border-b border-border-tertiary bg-background-primary flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className={`p-3 border border-border-tertiary rounded-lg bg-black ${selectedType ? interactionTypes.find(t => t.id === selectedType)?.color : 'text-c-purple-600'}`}>
                  {selectedType === "QUIZ" && <HelpCircle className="w-5 h-5" />}
                  {selectedType === "POLL" && <BarChart3 className="w-5 h-5" />}
                  {selectedType === "EXERCISE" && <FileText className="w-5 h-5" />}
                  {selectedType === "SURVEY" && <LayoutList className="w-5 h-5" />}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-text-primary uppercase tracking-tighter">
                    {activeStep === "CONFIG" ? "Créer une activité" : "Configurer les questions"}
                  </h2>
                  <p className="text-[12px] font-sans text-text-tertiary mt-1">
                    Type d’activité : {interactionTypes.find((type) => type.id === selectedType)?.label}
                  </p>
                </div>
              </div>
              <button onClick={() => setShowConfigOverlay(false)} className="p-2 text-text-tertiary hover:text-text-primary transition-all">
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Overlay Content */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-10">
              
              {activeStep === "CONFIG" && (
                <div className="max-w-xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="space-y-2">
                    <label className="text-[12px] font-bold text-text-tertiary ml-1">Nom de l’activité</label>
                    <input 
                      type="text" 
                      className="w-full bg-background-secondary border border-border-tertiary rounded-lg py-4 px-6 text-sm font-bold text-text-primary focus:border-c-purple-600 outline-none transition-all"
                      value={activityConfig.title}
                      onChange={e => setConfig({...activityConfig, title: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[12px] font-bold text-text-tertiary ml-1">Description</label>
                    <textarea 
                      rows={4}
                      className="w-full bg-background-secondary border border-border-tertiary rounded-lg py-4 px-6 text-sm font-normal text-text-secondary focus:border-c-purple-600 outline-none transition-all resize-none"
                      placeholder="Décrivez cette activité"
                      value={activityConfig.description}
                      onChange={e => setConfig({...activityConfig, description: e.target.value})}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-[12px] font-bold text-text-tertiary ml-1">Heure de début</label>
                      <div className="relative">
                        <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
                        <input 
                          type="datetime-local" 
                          className="w-full bg-background-secondary border border-border-tertiary rounded-lg py-4 pl-12 pr-6 text-xs font-sans text-text-primary focus:border-c-purple-600 outline-none transition-all"
                          value={activityConfig.startDate}
                          onChange={e => setConfig({...activityConfig, startDate: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[12px] font-bold text-text-tertiary ml-1">Heure de fin</label>
                      <div className="relative">
                        <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
                        <input 
                          type="datetime-local" 
                          className="w-full bg-background-secondary border border-border-tertiary rounded-lg py-4 pl-12 pr-6 text-xs font-sans text-text-primary focus:border-c-purple-600 outline-none transition-all"
                          value={activityConfig.endDate}
                          onChange={e => setConfig({...activityConfig, endDate: e.target.value})}
                        />
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={() => setActiveStep("BUILDER")}
                    className="w-full py-5 bg-white text-black font-bold rounded-lg hover:bg-c-purple-600 transition-all  flex items-center justify-center gap-4 group"
                  >
                    Créer l’activité <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
                  </button>
                </div>
              )}

              {activeStep === "BUILDER" && (
                <div className="flex gap-10 h-full animate-in fade-in slide-in-from-right-4 duration-500">
                  {/* Left: Logic & Question List */}
                  <div className="w-80 border-r border-border-tertiary pr-8 space-y-6">
                    <div className="flex items-center justify-between mb-8">
                       <h3 className="text-[12px] font-bold text-text-tertiary ">Questions</h3>
                       <button onClick={addQuestion} className="p-2 border border-c-purple-600/30 bg-c-purple-600/5 text-c-purple-600 rounded-full hover:bg-c-purple-600 hover:text-black transition-all">
                          <Plus className="w-4 h-4" />
                       </button>
                    </div>
                    <div className="space-y-3">
                       {questions.map((q, i) => (
                         <div key={q.id} className="p-4 bg-background-primary border border-border-tertiary rounded-lg text-[12px] font-bold text-text-secondary flex items-center justify-between group cursor-pointer hover:border-c-purple-600/30">
                            <span className="truncate">{i+1}. {q.label}</span>
                            <Settings className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                         </div>
                       ))}
                       {questions.length === 0 && <p className="text-[12px] text-text-tertiary italic text-center py-10 ">No nodes injected</p>}
                    </div>
                  </div>

                  {/* Center: Builder Area */}
                  <div className="flex-1 space-y-12 pb-20">
                    <div className="flex items-center justify-between">
                       <h3 className="text-sm font-bold text-text-primary ">Aperçu</h3>
                       <div className="flex gap-4">
                          <button className="flex items-center gap-2 text-[12px] font-bold text-text-tertiary uppercase hover:text-text-primary transition-colors">
                             <Eye className="w-4 h-4" /> Prévisualiser
                          </button>
                       </div>
                    </div>

                    <div className="space-y-8">
                       {questions.map((q, i) => (
                         <div key={q.id} className="bg-background-secondary border border-border-tertiary p-10 rounded-lg relative group/card">
                            <div className="absolute top-0 left-0 w-8 h-8 opacity-20 border-t border-l border-white"></div>
                            <button className="absolute top-4 right-4 p-2 text-text-tertiary hover:text-accent-pink transition-colors">
                               <Trash2 className="w-4 h-4" />
                            </button>

                            <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
                               <div className="md:col-span-8 space-y-8">
                                  <div className="space-y-3">
                                     <label className="text-[12px] font-bold text-text-tertiary ">Question {i+1}</label>
                                     <input 
                                       type="text" 
                                       className="w-full bg-transparent border-b border-border-tertiary py-2 text-xl font-bold text-text-primary focus:border-c-purple-600 outline-none transition-all placeholder:text-text-tertiary"
                                       placeholder="Saisir une question"
                                       value={q.label}
                                       onChange={e => updateQuestion(q.id, { label: e.target.value })}
                                     />
                                  </div>

                                  <div className="flex items-center gap-10 pt-4">
                                     <div className="flex items-center gap-3">
                                        <button 
                                          onClick={() => updateQuestion(q.id, { required: !q.required })}
                                          className={`w-10 h-5 rounded-full border transition-all relative ${q.required ? 'bg-accent-pink/20 border-accent-pink' : 'bg-background-secondary border-border-tertiary'}`}
                                        >
                                          <div className={`absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full transition-all ${q.required ? 'left-6 bg-accent-pink' : 'left-1 bg-background-secondary'}`}></div>
                                        </button>
                                        <span className="text-[12px] font-bold text-text-tertiary ">Réponse obligatoire</span>
                                     </div>

                                     <div className="flex items-center gap-3">
                                        <button className="w-10 h-5 rounded-full border border-border-tertiary bg-black transition-all relative">
                                          <div className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full left-1 bg-background-secondary"></div>
                                        </button>
                                        <span className="text-[12px] font-bold text-text-tertiary ">Afficher selon une condition</span>
                                     </div>
                                  </div>
                               </div>

                               <div className="md:col-span-4 space-y-6">
                                  <div className="space-y-3">
                                     <label className="text-[12px] font-bold text-text-tertiary ">Type de réponse</label>
                                     <div className="grid grid-cols-1 gap-2">
                                        {[
                                          { id: 'text', label: 'Texte', icon: Terminal },
                                          { id: 'choice', label: 'Choix unique', icon: Radio },
                                          { id: 'multiple', label: 'Choix multiples', icon: ListPlus },
                                          { id: 'file', label: 'Fichier', icon: Zap }
                                        ].map(opt => (
                                          <button 
                                            key={opt.id}
                                            onClick={() => updateQuestion(q.id, { type: opt.id as any })}
                                            className={`flex items-center gap-3 p-3 border rounded-lg transition-all text-[12px] font-bold ${q.type === opt.id ? 'bg-c-purple-600/10 border-c-purple-600 text-c-purple-600' : 'bg-background-secondary border-border-tertiary text-text-tertiary hover:border-border-secondary/20'}`}
                                          >
                                             <opt.icon className="w-3.5 h-3.5" />
                                             {opt.label}
                                          </button>
                                        ))}
                                     </div>
                                  </div>
                               </div>
                            </div>
                         </div>
                       ))}

                       <button 
                         onClick={addQuestion}
                         className="w-full py-8 border border-dashed border-border-tertiary bg-background-secondary rounded-lg flex flex-col items-center justify-center gap-4 group hover:bg-c-purple-600/5 hover:border-c-purple-600/30 transition-all"
                       >
                          <div className="p-3 border border-border-tertiary rounded-full group-hover:border-c-purple-600 transition-colors">
                             <Plus className="w-6 h-6 text-text-tertiary group-hover:text-c-purple-600" />
                          </div>
                          <span className="text-[12px] font-bold text-text-tertiary group-hover:text-text-primary transition-colors">Ajouter une question</span>
                       </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Overlay Footer */}
            <div className="p-8 border-t border-border-tertiary bg-background-primary flex justify-between items-center">
               <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                  <span className="text-[12px] font-sans text-text-tertiary ">Brouillon</span>
               </div>
               <div className="flex gap-4">
                  <button onClick={() => setShowConfigOverlay(false)} className="px-8 py-2.5 border border-border-tertiary text-text-tertiary text-[12px] font-bold hover:text-text-primary transition-all">Annuler</button>
                  <button className="px-10 py-2.5 bg-c-purple-600 text-white text-[12px] font-bold hover:bg-c-purple-800 transition-all ">Enregistrer l’activité</button>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
