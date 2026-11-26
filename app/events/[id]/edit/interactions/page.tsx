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
    { id: "QUIZ" as const, label: "Quiz_Tactical", icon: HelpCircle, color: "text-accent-cyan", glow: "shadow-[0_0_15px_rgba(0,180,255,0.2)]", desc: "Évaluation de connaissances avec scoring en temps réel." },
    { id: "POLL" as const, label: "Poll_Registry", icon: BarChart3, color: "text-accent-purple", glow: "shadow-[0_0_15px_rgba(160,100,255,0.2)]", desc: "Recueil d'opinions et votes instantanés des unités." },
    { id: "EXERCISE" as const, label: "Operation_Task", icon: FileText, color: "text-accent-orange", glow: "shadow-[0_0_15px_rgba(255,140,0,0.2)]", desc: "Soumission de rapports et livrables techniques." },
    { id: "SURVEY" as const, label: "Feedback_Uplink", icon: LayoutList, color: "text-accent-pink", glow: "shadow-[0_0_15px_rgba(255,0,100,0.2)]", desc: "Collecte de données de satisfaction post-opération." },
  ];

  const handleInitCreation = (type: InteractionType) => {
    setSelectedType(type);
    setConfig({
      title: `NEW_${type}_MODULE`,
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
      label: "NEW_QUERY_NODE",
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
    <div className="space-y-12 animate-in fade-in duration-500 font-comfortaa">
      <div className="flex justify-between items-start border-b border-[#2a2a35] pb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Terminal className="w-4 h-4 text-accent-cyan" />
            <h2 className="text-[11px] font-bold uppercase tracking-[0.3em] text-text-primary font-mono">Interaction_Management_Nexus</h2>
          </div>
          <h1 className="text-3xl font-bold text-white">Activités & <span className="text-accent-cyan">Interactions</span></h1>
        </div>
      </div>

      {/* Type Selection Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         {interactionTypes.map((type) => (
           <button 
             key={type.id}
             onClick={() => handleInitCreation(type.id)}
             className={`bg-[#11111a]/50 p-8 rounded-sm border border-[#2a2a35] hover:border-white/20 transition-all text-left flex flex-col group relative overflow-hidden ${type.glow}`}
           >
              <div className="absolute top-0 left-0 w-1 h-12 bg-current opacity-20 group-hover:opacity-100 transition-opacity" style={{ color: `var(--${type.color})` }}></div>
              <div className={`p-4 rounded-sm border border-[#2a2a35] w-fit mb-6 bg-black/40 group-hover:scale-110 transition-transform ${type.color}`}>
                 <type.icon className="w-6 h-6 stroke-[1.5px]" />
              </div>
              <h4 className="text-sm font-black text-white mb-2 uppercase tracking-widest">{type.label}</h4>
              <p className="text-[10px] text-text-tertiary mb-8 flex-1 font-mono uppercase leading-relaxed">{type.desc}</p>
              <div className="flex items-center gap-3 text-white text-[9px] font-black uppercase tracking-[0.2em] group-hover:gap-5 transition-all">
                 Initialize_Module <Plus className="h-3 w-3" />
              </div>
           </button>
         ))}
      </div>

      {/* Existing Activity Registry */}
      <div className="space-y-8 pt-12 border-t border-[#2a2a35]">
         <div className="flex justify-between items-center px-2">
            <div className="flex items-center gap-3">
               <Activity className="w-4 h-4 text-accent-cyan" />
               <h3 className="text-[10px] font-black text-text-tertiary uppercase tracking-[0.3em]">Operational_Activity_Logs</h3>
            </div>
         </div>

         {interactions.length === 0 ? (
            <div className="bg-black/40 rounded-sm border border-dashed border-[#2a2a35] p-24 text-center">
               <Zap className="h-12 w-12 text-[#1a1a25] mx-auto mb-6" />
               <p className="text-[10px] font-black text-text-tertiary uppercase tracking-[0.4em]">NO_ACTIVE_MODULES_DETECTED</p>
               <p className="text-[8px] text-[#1a1a25] mt-2 font-mono uppercase">Select type above to inject sequence</p>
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
          <div className="absolute inset-0 bg-[#0a0a0f]/90 backdrop-blur-xl animate-in fade-in duration-300" onClick={() => !isSubmitting && setShowConfigOverlay(false)}></div>
          
          <div className={`relative w-full ${activeStep === "CONFIG" ? "max-w-2xl" : "max-w-5xl h-[85vh]"} bg-[#0a0a0f] border border-[#2a2a35] rounded-sm shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200`}>
            {/* Overlay Side Accent */}
            <div className={`absolute top-0 left-0 w-1 h-full ${selectedType ? interactionTypes.find(t => t.id === selectedType)?.color.replace('text-', 'bg-') : 'bg-accent-cyan'}`}></div>

            {/* Overlay Header */}
            <div className="p-8 border-b border-[#2a2a35] bg-[#11111a]/50 flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className={`p-3 border border-[#2a2a35] rounded-sm bg-black ${selectedType ? interactionTypes.find(t => t.id === selectedType)?.color : 'text-accent-cyan'}`}>
                  {selectedType === "QUIZ" && <HelpCircle className="w-5 h-5" />}
                  {selectedType === "POLL" && <BarChart3 className="w-5 h-5" />}
                  {selectedType === "EXERCISE" && <FileText className="w-5 h-5" />}
                  {selectedType === "SURVEY" && <LayoutList className="w-5 h-5" />}
                </div>
                <div>
                  <h2 className="text-xl font-black text-white uppercase tracking-tighter">
                    {activeStep === "CONFIG" ? "Module_Initialisation" : "Sequence_Construct_Terminal"}
                  </h2>
                  <p className="text-[9px] font-mono text-text-tertiary uppercase tracking-widest mt-1">
                    System_Type: {selectedType} // Protocol_v4.2
                  </p>
                </div>
              </div>
              <button onClick={() => setShowConfigOverlay(false)} className="p-2 text-text-tertiary hover:text-white transition-all">
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Overlay Content */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-10">
              
              {activeStep === "CONFIG" && (
                <div className="max-w-xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-text-tertiary uppercase tracking-[0.3em] ml-1">Module_Identifier</label>
                    <input 
                      type="text" 
                      className="w-full bg-black border border-[#2a2a35] rounded-sm py-4 px-6 text-sm font-bold text-white focus:border-accent-cyan outline-none transition-all"
                      value={activityConfig.title}
                      onChange={e => setConfig({...activityConfig, title: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-text-tertiary uppercase tracking-[0.3em] ml-1">Mission_Briefing</label>
                    <textarea 
                      rows={4}
                      className="w-full bg-black border border-[#2a2a35] rounded-sm py-4 px-6 text-sm font-light text-text-secondary focus:border-accent-cyan outline-none transition-all resize-none"
                      placeholder="Input operation objectives..."
                      value={activityConfig.description}
                      onChange={e => setConfig({...activityConfig, description: e.target.value})}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-[9px] font-black text-text-tertiary uppercase tracking-[0.3em] ml-1">T_Minus_Start</label>
                      <div className="relative">
                        <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
                        <input 
                          type="datetime-local" 
                          className="w-full bg-black border border-[#2a2a35] rounded-sm py-4 pl-12 pr-6 text-xs font-mono text-white focus:border-accent-cyan outline-none transition-all"
                          value={activityConfig.startDate}
                          onChange={e => setConfig({...activityConfig, startDate: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[9px] font-black text-text-tertiary uppercase tracking-[0.3em] ml-1">T_Plus_End</label>
                      <div className="relative">
                        <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
                        <input 
                          type="datetime-local" 
                          className="w-full bg-black border border-[#2a2a35] rounded-sm py-4 pl-12 pr-6 text-xs font-mono text-white focus:border-accent-cyan outline-none transition-all"
                          value={activityConfig.endDate}
                          onChange={e => setConfig({...activityConfig, endDate: e.target.value})}
                        />
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={() => setActiveStep("BUILDER")}
                    className="w-full py-5 bg-white text-black font-black uppercase tracking-[0.3em] rounded-sm hover:bg-accent-cyan transition-all shadow-[0_0_30px_rgba(255,255,255,0.1)] flex items-center justify-center gap-4 group"
                  >
                    Execute_Construct_Sequence <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
                  </button>
                </div>
              )}

              {activeStep === "BUILDER" && (
                <div className="flex gap-10 h-full animate-in fade-in slide-in-from-right-4 duration-500">
                  {/* Left: Logic & Question List */}
                  <div className="w-80 border-r border-[#2a2a35] pr-8 space-y-6">
                    <div className="flex items-center justify-between mb-8">
                       <h3 className="text-[10px] font-black text-text-tertiary uppercase tracking-[0.3em]">Module_Nodes</h3>
                       <button onClick={addQuestion} className="p-2 border border-accent-cyan/30 bg-accent-cyan/5 text-accent-cyan rounded-full hover:bg-accent-cyan hover:text-black transition-all">
                          <Plus className="w-4 h-4" />
                       </button>
                    </div>
                    <div className="space-y-3">
                       {questions.map((q, i) => (
                         <div key={q.id} className="p-4 bg-[#11111a] border border-[#2a2a35] rounded-sm text-[10px] font-bold text-text-secondary uppercase tracking-widest flex items-center justify-between group cursor-pointer hover:border-accent-cyan/30">
                            <span className="truncate">{i+1}. {q.label}</span>
                            <Settings className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                         </div>
                       ))}
                       {questions.length === 0 && <p className="text-[9px] text-[#1a1a25] italic uppercase text-center py-10 tracking-widest">No nodes injected</p>}
                    </div>
                  </div>

                  {/* Center: Builder Area */}
                  <div className="flex-1 space-y-12 pb-20">
                    <div className="flex items-center justify-between">
                       <h3 className="text-sm font-black text-white uppercase tracking-widest">Construct_Stream</h3>
                       <div className="flex gap-4">
                          <button className="flex items-center gap-2 text-[9px] font-black text-text-tertiary uppercase hover:text-white transition-colors">
                             <Eye className="w-4 h-4" /> Preview_Simulation
                          </button>
                       </div>
                    </div>

                    <div className="space-y-8">
                       {questions.map((q, i) => (
                         <div key={q.id} className="bg-[#11111a]/30 border border-[#2a2a35] p-10 rounded-sm relative group/card">
                            <div className="absolute top-0 left-0 w-8 h-8 opacity-20 border-t border-l border-white"></div>
                            <button className="absolute top-4 right-4 p-2 text-[#1a1a25] hover:text-accent-pink transition-colors">
                               <Trash2 className="w-4 h-4" />
                            </button>

                            <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
                               <div className="md:col-span-8 space-y-8">
                                  <div className="space-y-3">
                                     <label className="text-[9px] font-black text-text-tertiary uppercase tracking-[0.3em]">Query_Label_{i+1}</label>
                                     <input 
                                       type="text" 
                                       className="w-full bg-transparent border-b border-[#2a2a35] py-2 text-xl font-bold text-white focus:border-accent-cyan outline-none transition-all placeholder:text-[#1a1a25]"
                                       placeholder="ENTER_QUESTION_TEXT..."
                                       value={q.label}
                                       onChange={e => updateQuestion(q.id, { label: e.target.value })}
                                     />
                                  </div>

                                  <div className="flex items-center gap-10 pt-4">
                                     <div className="flex items-center gap-3">
                                        <button 
                                          onClick={() => updateQuestion(q.id, { required: !q.required })}
                                          className={`w-10 h-5 rounded-full border transition-all relative ${q.required ? 'bg-accent-pink/20 border-accent-pink' : 'bg-black border-[#2a2a35]'}`}
                                        >
                                          <div className={`absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full transition-all ${q.required ? 'left-6 bg-accent-pink' : 'left-1 bg-[#2a2a35]'}`}></div>
                                        </button>
                                        <span className="text-[9px] font-black text-text-tertiary uppercase tracking-widest">Required_Critical</span>
                                     </div>

                                     <div className="flex items-center gap-3">
                                        <button className="w-10 h-5 rounded-full border border-[#2a2a35] bg-black transition-all relative">
                                          <div className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full left-1 bg-[#2a2a35]"></div>
                                        </button>
                                        <span className="text-[9px] font-black text-text-tertiary uppercase tracking-widest">Logic_Gate_Active</span>
                                     </div>
                                  </div>
                               </div>

                               <div className="md:col-span-4 space-y-6">
                                  <div className="space-y-3">
                                     <label className="text-[9px] font-black text-text-tertiary uppercase tracking-[0.3em]">Response_Format</label>
                                     <div className="grid grid-cols-1 gap-2">
                                        {[
                                          { id: 'text', label: 'Alpha_Numeric', icon: Terminal },
                                          { id: 'choice', label: 'Single_Selection', icon: Radio },
                                          { id: 'multiple', label: 'Multi_Matrix', icon: ListPlus },
                                          { id: 'file', label: 'Data_Packet_Upload', icon: Zap }
                                        ].map(opt => (
                                          <button 
                                            key={opt.id}
                                            onClick={() => updateQuestion(q.id, { type: opt.id as any })}
                                            className={`flex items-center gap-3 p-3 border rounded-sm transition-all text-[9px] font-bold uppercase tracking-widest ${q.type === opt.id ? 'bg-accent-cyan/10 border-accent-cyan text-accent-cyan' : 'bg-black/40 border-[#2a2a35] text-text-tertiary hover:border-white/20'}`}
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
                         className="w-full py-8 border border-dashed border-[#2a2a35] bg-white/5 rounded-sm flex flex-col items-center justify-center gap-4 group hover:bg-accent-cyan/5 hover:border-accent-cyan/30 transition-all"
                       >
                          <div className="p-3 border border-[#2a2a35] rounded-full group-hover:border-accent-cyan transition-colors">
                             <Plus className="w-6 h-6 text-text-tertiary group-hover:text-accent-cyan" />
                          </div>
                          <span className="text-[10px] font-black text-text-tertiary uppercase tracking-[0.4em] group-hover:text-text-primary transition-colors">Append_New_Sequence_Node</span>
                       </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Overlay Footer */}
            <div className="p-8 border-t border-[#2a2a35] bg-[#11111a]/50 flex justify-between items-center">
               <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                  <span className="text-[9px] font-mono text-text-tertiary uppercase tracking-widest">Construct_Status: Operational</span>
               </div>
               <div className="flex gap-4">
                  <button onClick={() => setShowConfigOverlay(false)} className="px-8 py-2.5 border border-[#2a2a35] text-text-tertiary text-[10px] font-black uppercase tracking-[0.2em] hover:text-white transition-all">Cancel_Abort</button>
                  <button className="px-10 py-2.5 bg-accent-cyan text-black text-[10px] font-black uppercase tracking-[0.2em] hover:bg-white transition-all shadow-[0_0_20px_rgba(0,180,255,0.2)]">Finalize_&_Deploy</button>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
