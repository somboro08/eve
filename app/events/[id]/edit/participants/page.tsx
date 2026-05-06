"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import { 
  Search, Filter, Download, Plus, MoreVertical, 
  Mail, ShieldCheck, User, Users, Star, 
  X, Save, Trash2, Edit2, Clock, Zap, Activity, AlertCircle, ChevronRight,
  UserCheck, ChevronDown, CheckCircle2, Copy, Rocket, List, Type, Hash, Phone, FileText, Layout,
  Settings2, Eye, GripVertical, Trash, CheckSquare, CircleDot, ChevronUp, Palette, Type as FontIcon, 
  Settings, Image as ImageIcon, MessageSquare, ExternalLink, RefreshCcw
} from "lucide-react";
import { getEventForm, saveEventForm } from "@/app/events/form-actions";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Participant {
  id: string;
  name: string;
  email: string;
  status: string;
  registrationDate: string;
  source?: string;
}

interface FormOption {
  label: string;
  value: string;
}

interface LogicRule {
  fieldId: string;
  operator: "equals" | "notEquals" | "contains";
  value: string;
}

interface FieldLogic {
  enabled: boolean;
  strategy: "all" | "any";
  action: "show" | "hide";
  rules: LogicRule[];
}

interface FormField {
  id: string;
  type: "text" | "email" | "number" | "phone" | "select" | "textarea" | "radio" | "checkbox";
  label: string;
  placeholder: string;
  required: boolean;
  options?: FormOption[];
  logic?: FieldLogic;
}

interface FormStyle {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  borderColor: string;
  borderRadius: string;
  fontFamily: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const FIELD_CONFIG: Record<FormField["type"], { icon: any, label: string }> = {
  text: { icon: Type, label: "Texte Court" },
  email: { icon: Mail, label: "E-mail" },
  number: { icon: Hash, label: "Nombre" },
  phone: { icon: Phone, label: "Téléphone" },
  textarea: { icon: FileText, label: "Texte Long" },
  select: { icon: List, label: "Liste Déroulante" },
  radio: { icon: CircleDot, label: "Choix Unique" },
  checkbox: { icon: CheckSquare, label: "Cases à Cocher" }
};

const THEMES = [
  { id: 'modern', label: 'Moderne' },
  { id: 'glass', label: 'Glassmorphism' },
  { id: 'minimal', label: 'Minimaliste' },
  { id: 'neo', label: 'Néobrutalisme' },
  { id: 'cyber', label: 'Cyberpunk' }
];

const FONTS = [
  { id: 'inherit', label: 'Par défaut' },
  { id: 'Inter, sans-serif', label: 'Inter' },
  { id: 'Poppins, sans-serif', label: 'Poppins' },
  { id: 'Montserrat, sans-serif', label: 'Montserrat' },
  { id: 'JetBrains Mono, monospace', label: 'JetBrains Mono' }
];

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ParticipantsCRMPage() {
  const { id } = useParams();
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [showParticipantModal, setShowParticipantModal] = useState(false);
  const [editingParticipant, setEditingParticipant] = useState<Participant | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // --- Form Builder State ---
  const [formFields, setFormFields] = useState<FormField[]>([]);
  const [formName, setFormName] = useState("Formulaire d'Inscription");
  const [formStatus, setFormStatus] = useState("draft");
  const [formId, setFormId] = useState<string | null>(null);
  const [isSavingForm, setIsSavingForm] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [showGlobalSettings, setShowGlobalSettings] = useState(false);

  const [formStyle, setFormStyle] = useState<FormStyle>({
    primaryColor: '#7c3aed',
    secondaryColor: '#f5f3ff',
    backgroundColor: '#ffffff',
    textColor: '#1f2937',
    borderColor: '#e5e7eb',
    borderRadius: '8px',
    fontFamily: 'inherit'
  });

  const [formTheme, setFormTheme] = useState('modern');
  const [thankYouMessage, setThankYouMessage] = useState("Merci pour votre inscription !");

  const [participantFormData, setParticipantFormData] = useState({
    name: "", email: "", status: "EN_ATTENTE" 
  });

  const fetchParticipants = useCallback(async () => {
    try {
      const res = await fetch(`/api/events/${id}/edit/participants`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setParticipants(data);
    } catch (err) {
      setError("ERREUR DE RÉCUPÉRATION DES DONNÉES");
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadForm = useCallback(async () => {
    try {
      const form = await getEventForm(id as string);
      if (form) {
        setFormId(form.id);
        setFormName(form.name);
        const content = form.content as any;
        if (content?.sections && content.sections.length > 0) {
          setFormFields(content.sections[0].fields || []);
        } else if (content?.fields) {
          setFormFields(content.fields);
        }
        if (content?.style) setFormStyle(content.style);
        if (content?.theme) setFormTheme(content.theme);
        if (content?.thankYouMessage) setThankYouMessage(content.thankYouMessage);
        setFormStatus(form.status);
      }
    } catch (err) {
      console.error(err);
    }
  }, [id]);

  useEffect(() => {
    fetchParticipants();
    loadForm();
  }, [fetchParticipants, loadForm]);

  const handleSaveForm = async (status: string = formStatus) => {
    setIsSavingForm(true);
    try {
      const formContent = {
        title: formName,
        header: [],
        intro: { show: false, images: [], title: formName, description: "Veuillez remplir ce formulaire pour vous inscrire.", buttonText: "Commencer" },
        sections: [
          { 
            id: "default-section",
            title: formName, 
            description: "Informations d'inscription", 
            fields: formFields.map((f, i) => ({
              ...f,
              name: f.label.toLowerCase().replace(/\s+/g, '_'),
              position: { x: 0, y: 0, width: 12, order: i }
            })),
            collapsed: false
          }
        ],
        theme: formTheme,
        type: 'event',
        contactEmail: '',
        showProgress: true,
        thankYouMessage: thankYouMessage,
        style: formStyle,
        status: status,
        created: new Date().toISOString(),
        updated: new Date().toISOString()
      };

      const res = await saveEventForm(id as string, {
        name: formName,
        content: formContent,
        status: status
      });
      setFormId(res.id);
      setFormStatus(status);
      setSuccess(status === 'published' ? "Formulaire publié avec succès !" : "Modifications enregistrées");
      return res;
    } catch (err) {
      setError("Échec de la sauvegarde du formulaire");
    } finally {
      setIsSavingForm(false);
    }
  };

  const addField = (type: FormField["type"]) => {
    const newField: FormField = {
      id: Math.random().toString(36).substring(2, 9),
      type,
      label: FIELD_CONFIG[type].label,
      placeholder: `Entrez votre ${FIELD_CONFIG[type].label.toLowerCase()}...`,
      required: true,
      options: ["select", "radio", "checkbox"].includes(type) 
        ? [{ label: "Option 1", value: "opt1" }, { label: "Option 2", value: "opt2" }] 
        : undefined,
      logic: { enabled: false, strategy: "all", action: "show", rules: [] }
    };
    setFormFields([...formFields, newField]);
    setSelectedFieldId(newField.id);
    setIsDropdownOpen(false);
  };

  const updateField = (fId: string, patch: Partial<FormField>) => {
    setFormFields(prev => prev.map(f => f.id === fId ? { ...f, ...patch } : f));
  };

  const deleteField = (fId: string) => {
    setFormFields(prev => prev.filter(f => f.id !== fId));
    if (selectedFieldId === fId) setSelectedFieldId(null);
  };

  const addOption = (fId: string) => {
    setFormFields(prev => prev.map(f => {
      if (f.id === fId && f.options) return { ...f, options: [...f.options, { label: "Nouvelle option", value: `opt${f.options.length + 1}` }] };
      return f;
    }));
  };

  const updateOption = (fId: string, idx: number, patch: Partial<FormOption>) => {
    setFormFields(prev => prev.map(f => {
      if (f.id === fId && f.options) {
        const next = [...f.options];
        next[idx] = { ...next[idx], ...patch };
        return { ...f, options: next };
      }
      return f;
    }));
  };

  const deleteOption = (fId: string, idx: number) => {
    setFormFields(prev => prev.map(f => {
      if (f.id === fId && f.options) return { ...f, options: f.options.filter((_, i) => i !== idx) };
      return f;
    }));
  };

  const copyFormLink = () => {
    if (!formId) return;
    const link = `${window.location.origin}/f/${formId}`;
    navigator.clipboard.writeText(link);
    setSuccess("Lien copié !");
  };

  const handleSubmitParticipant = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const url = editingParticipant ? `/api/events/${id}/edit/participants/${editingParticipant.id}` : `/api/events/${id}/edit/participants`;
    try {
      const res = await fetch(url, { method: editingParticipant ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(participantFormData) });
      if (res.ok) { setShowParticipantModal(false); fetchParticipants(); }
    } catch (err) { setError("Erreur lors de l'enregistrement"); }
    finally { setIsSubmitting(false); }
  };

  const handleDeleteParticipant = async (pId: string) => {
    if (!confirm("Supprimer ?")) return;
    try {
      const res = await fetch(`/api/events/${id}/edit/participants/${pId}`, { method: "DELETE" });
      if (res.ok) fetchParticipants();
    } catch (err) { setError("Erreur suppression"); }
  };

  const selectedField = formFields.find(f => f.id === selectedFieldId);

  if (loading) return <div className="py-32 text-center text-text-secondary font-bold uppercase tracking-widest text-xs">Initialisation...</div>;

  return (
    <div className="space-y-12 pb-24 font-sans">
      
      {/* ── Participants Table ─────────────────────────────────────────── */}
      <section className="bg-background-primary border-px-05 border-border-tertiary rounded-xl shadow-sm overflow-hidden">
        <div className="p-6 border-b-px-05 border-border-tertiary flex justify-between items-center">
          <div>
            <h2 className="text-xl font-black uppercase tracking-tighter">Participants</h2>
            <p className="text-[10px] font-black text-text-tertiary uppercase tracking-widest">Registre Central</p>
          </div>
          <button onClick={() => { setEditingParticipant(null); setParticipantFormData({name:"", email:"", status:"EN_ATTENTE"}); setShowParticipantModal(true); }} className="bg-c-purple-600 text-white px-5 py-2.5 rounded-lg font-black text-[10px] uppercase tracking-widest hover:opacity-90">
            + Ajouter Unité
          </button>
        </div>
        
        <div className="p-4 bg-background-secondary/30 flex gap-4">
           <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-tertiary" />
              <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="FILTRER LE REGISTRE..." className="w-full pl-10 pr-4 py-2.5 bg-background-primary border-px-05 border-border-tertiary rounded-lg text-[10px] font-black uppercase outline-none" />
           </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-background-secondary/50 text-[9px] font-black uppercase tracking-widest text-text-tertiary">
              <tr>
                <th className="px-6 py-4">Nom / Email</th>
                <th className="px-6 py-4">Statut</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-tertiary">
              {participants.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase())).map(p => (
                <tr key={p.id} className="hover:bg-background-secondary/20 group">
                  <td className="px-6 py-4">
                    <div className="text-xs font-black uppercase text-text-primary">{p.name}</div>
                    <div className="text-[10px] text-text-tertiary">{p.email}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[8px] font-black uppercase bg-background-secondary px-2 py-0.5 rounded">{p.status}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => { setEditingParticipant(p); setParticipantFormData({name:p.name, email:p.email, status:p.status}); setShowParticipantModal(true); }} className="p-1.5 opacity-0 group-hover:opacity-100 hover:text-c-purple-600 transition-all"><Edit2 size={14} /></button>
                      <button onClick={() => handleDeleteParticipant(p.id)} className="p-1.5 opacity-0 group-hover:opacity-100 hover:text-text-danger transition-all"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── Form Builder ─────────────────────────────────────────────── */}
      <section className="flex flex-col lg:flex-row gap-8 items-start">
        
        {/* Canvas Area */}
        <div className="flex-1 bg-background-primary border-px-05 border-border-tertiary rounded-xl shadow-sm p-8 min-h-[600px] w-full">
          <div className="flex justify-between items-start mb-8 border-b-px-05 border-border-tertiary pb-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-c-teal-50 rounded-lg text-c-teal-600"><Zap size={20} fill="currentColor" /></div>
                <h3 className="text-xl font-black uppercase tracking-tighter">Formulaire Public</h3>
              </div>
              <p className="text-[10px] font-black text-text-tertiary uppercase tracking-widest ml-12">Protocol de Capture v2.0</p>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => {
                  if (formId) {
                    window.open(`/formbuilder?id=${formId}`, '_blank');
                  } else {
                    handleSaveForm('draft').then((res) => {
                      if (res?.id) window.open(`/formbuilder?id=${res.id}`, '_blank');
                    });
                  }
                }}
                className="flex items-center gap-2 px-4 py-2 bg-background-secondary text-text-primary rounded-xl border-px-05 border-border-tertiary font-black text-[10px] uppercase tracking-widest hover:border-c-purple-600 transition-all"
              >
                <ExternalLink size={14} />
                Édition Avancée
              </button>
              <button 
                onClick={() => loadForm()}
                className="p-2.5 bg-background-secondary text-text-secondary hover:text-text-primary rounded-xl border-px-05 border-border-tertiary transition-all"
                title="Synchroniser avec l'éditeur"
              >
                <RefreshCcw size={18} />
              </button>
              <button onClick={() => { setShowGlobalSettings(true); setSelectedFieldId(null); }} className={`p-2.5 rounded-xl border-px-05 transition-all ${showGlobalSettings ? 'bg-c-purple-600 text-white border-c-purple-600' : 'bg-background-secondary text-text-secondary hover:text-text-primary border-border-tertiary'}`}><Palette size={18} /></button>
              <button onClick={() => handleSaveForm('published')} className="bg-c-purple-600 text-white px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-c-purple-600/20 active:scale-95 transition-all">Publier</button>
            </div>
          </div>

          <div className="space-y-6">
            {/* Field Dropdown */}
            <div className="relative">
              <button onClick={() => setIsDropdownOpen(!isDropdownOpen)} className="w-full flex items-center justify-between p-4 bg-background-secondary border-px-05 border-border-tertiary rounded-xl text-[10px] font-black uppercase tracking-widest hover:border-c-purple-600 transition-all">
                <span>+ Injecter un champ de données</span>
                <ChevronDown size={14} className={`transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
              </button>
              {isDropdownOpen && (
                <div className="absolute top-full mt-2 w-full grid grid-cols-2 md:grid-cols-4 gap-2 p-4 bg-background-primary border-px-05 border-border-tertiary rounded-xl shadow-2xl z-50 animate-in fade-in zoom-in-95">
                  {(Object.keys(FIELD_CONFIG) as FormField["type"][]).map(type => (
                    <button key={type} onClick={() => addField(type)} className="flex items-center gap-3 p-3 bg-background-secondary rounded-lg hover:bg-c-purple-50 hover:text-c-purple-600 transition-all text-left">
                      <div className="p-1.5 bg-background-primary rounded-md shadow-sm">{(() => { const Icon = FIELD_CONFIG[type]?.icon; return Icon ? <Icon size={14} /> : null; })()}</div>
                      <span className="text-[9px] font-black uppercase">{FIELD_CONFIG[type]?.label || type}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Field Canvas */}
            <div className="space-y-3">
              {formFields.length === 0 ? (
                <div className="py-20 text-center border-px-05 border-dashed border-border-tertiary rounded-xl opacity-50">
                   <p className="text-[10px] font-black uppercase tracking-widest">Aucun champ injecté dans le protocole</p>
                </div>
              ) : (
                formFields.map(field => {
                  const isSelected = selectedFieldId === field.id;
                  const hasOptions = ["select", "radio", "checkbox"].includes(field.type);
                  
                  return (
                    <div 
                      key={field.id} 
                      onClick={() => { setSelectedFieldId(field.id); setShowGlobalSettings(false); }}
                      className={`group relative flex flex-col bg-background-primary border-px-05 rounded-xl transition-all cursor-pointer ${isSelected ? 'border-c-purple-600 shadow-md ring-1 ring-c-purple-600/20' : 'border-border-tertiary hover:border-border-secondary'}`}
                    >
                      <div className="flex items-center gap-4 p-5">
                        <div className="p-2.5 bg-background-secondary rounded-lg text-text-tertiary group-hover:text-c-purple-600 transition-colors">
                          {(() => { const Icon = FIELD_CONFIG[field.type]?.icon; return Icon ? <Icon size={16} /> : <Type size={16} />; })()}
                        </div>
                        <div className="flex-1">
                          <p className="text-[10px] font-black uppercase tracking-widest text-text-primary mb-1">{field.label || "Sans titre"}</p>
                          <p className="text-[10px] text-text-tertiary italic">{field.placeholder || "Pas de texte d'aide"}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          {field.required && <div className="text-[8px] font-black bg-c-purple-50 text-c-purple-600 px-2 py-0.5 rounded">OBLIGATOIRE</div>}
                          <button onClick={(e) => { e.stopPropagation(); deleteField(field.id); }} className="p-2 text-text-tertiary hover:text-text-danger opacity-0 group-hover:opacity-100 transition-all"><Trash2 size={14} /></button>
                        </div>
                      </div>

                      {/* Expanded Section for Options */}
                      {isSelected && hasOptions && (
                        <div className="px-5 pb-5 pt-2 border-t-px-05 border-border-tertiary bg-background-secondary/10 animate-in slide-in-from-top-2">
                          <div className="flex items-center justify-between mb-4">
                            <span className="text-[9px] font-black uppercase text-text-tertiary tracking-widest">Options de Réponses</span>
                            <button 
                              onClick={(e) => { e.stopPropagation(); addOption(field.id); }}
                              className="flex items-center gap-1 px-3 py-1 bg-background-primary border-px-05 border-border-tertiary rounded-md text-[9px] font-black text-c-purple-600 uppercase hover:bg-c-purple-50 transition-all"
                            >
                              <Plus size={10} strokeWidth={3} /> Ajouter Valeur
                            </button>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {field.options?.map((opt, idx) => (
                              <div key={idx} className="flex gap-2 group/opt bg-background-primary p-2 rounded-lg border-px-05 border-border-tertiary">
                                <input 
                                  value={opt.label} 
                                  onClick={e => e.stopPropagation()}
                                  onChange={e => updateOption(field.id, idx, { label: e.target.value, value: e.target.value })} 
                                  className="flex-1 bg-transparent border-none text-[11px] font-bold outline-none" 
                                  placeholder="Option..." 
                                />
                                <button 
                                  onClick={(e) => { e.stopPropagation(); deleteOption(field.id, idx); }} 
                                  className="text-text-tertiary hover:text-text-danger p-1"
                                >
                                  <Trash size={12} />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Property Sidebar */}
        <div className="w-full lg:w-80 bg-background-primary border-px-05 border-border-tertiary rounded-xl shadow-sm sticky top-24 overflow-hidden">
          <div className="p-6 border-b-px-05 border-border-tertiary bg-background-secondary/30">
            <h4 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
              {showGlobalSettings ? <Palette size={14} /> : <Settings2 size={14} />}
              {showGlobalSettings ? "Config Global" : "Propriétés"}
            </h4>
          </div>

          <div className="p-6 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
            {showGlobalSettings ? (
              /* Global Settings */
              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-[9px] font-black uppercase text-text-tertiary tracking-widest">Thème Visuel</label>
                  <div className="grid grid-cols-1 gap-2">
                    {THEMES.map(t => (
                      <button key={t.id} onClick={() => setFormTheme(t.id)} className={`p-3 text-[10px] font-bold uppercase rounded-lg border-px-05 text-left transition-all ${formTheme === t.id ? 'bg-c-purple-600 text-white border-c-purple-600' : 'bg-background-secondary border-border-tertiary hover:border-border-secondary'}`}>{t.label}</button>
                    ))}
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-[9px] font-black uppercase text-text-tertiary tracking-widest">Police de caractères</label>
                  <select value={formStyle.fontFamily} onChange={e => setFormStyle({...formStyle, fontFamily: e.target.value})} className="w-full p-3 bg-background-secondary border-px-05 border-border-tertiary rounded-lg text-[10px] font-black uppercase outline-none">
                    {FONTS.map(f => <option key={f.id} value={f.id}>{f.label}</option>)}
                  </select>
                </div>
                <div className="space-y-3">
                  <label className="text-[9px] font-black uppercase text-text-tertiary tracking-widest">Couleur Primaire</label>
                  <div className="flex gap-2">
                    <input type="color" value={formStyle.primaryColor} onChange={e => setFormStyle({...formStyle, primaryColor: e.target.value})} className="w-10 h-10 border-none rounded-lg cursor-pointer bg-transparent" />
                    <input value={formStyle.primaryColor} onChange={e => setFormStyle({...formStyle, primaryColor: e.target.value})} className="flex-1 p-2 bg-background-secondary border-px-05 border-border-tertiary rounded-lg text-[10px] font-mono outline-none" />
                  </div>
                </div>
                <div className="space-y-3 pt-4 border-t-px-05 border-border-tertiary">
                  <label className="text-[9px] font-black uppercase text-text-tertiary tracking-widest">Message de Fin</label>
                  <textarea value={thankYouMessage} onChange={e => setThankYouMessage(e.target.value)} rows={3} className="w-full p-3 bg-background-secondary border-px-05 border-border-tertiary rounded-lg text-[10px] font-bold outline-none" />
                </div>
              </div>
            ) : selectedField ? (
              /* Field Properties */
              <div className="space-y-6 animate-in slide-in-from-right-4">
                <div className="space-y-2">
                  <label className="text-[9px] font-black uppercase text-text-tertiary tracking-widest">Libellé du Champ</label>
                  <input value={selectedField.label} onChange={e => updateField(selectedField.id, { label: e.target.value })} className="w-full p-3 bg-background-secondary border-px-05 border-border-tertiary rounded-lg text-[11px] font-bold text-text-primary outline-none" />
                </div>
                
                <div className="space-y-2">
                  <label className="text-[9px] font-black uppercase text-text-tertiary tracking-widest">Texte d'Aide</label>
                  <input value={selectedField.placeholder} onChange={e => updateField(selectedField.id, { placeholder: e.target.value })} className="w-full p-3 bg-background-secondary border-px-05 border-border-tertiary rounded-lg text-[11px] font-medium outline-none" />
                </div>

                <button onClick={() => updateField(selectedField.id, { required: !selectedField.required })} className="flex items-center gap-3 w-full p-3 bg-background-secondary rounded-lg group transition-all">
                  <div className={`w-4 h-4 rounded border-px-05 flex items-center justify-center transition-all ${selectedField.required ? 'bg-c-purple-600 border-c-purple-600' : 'bg-background-primary border-border-tertiary'}`}>
                    {selectedField.required && <CheckCircle2 size={10} color="#fff" strokeWidth={3} />}
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest">Champ Obligatoire</span>
                </button>

                {["select", "radio", "checkbox"].includes(selectedField.type) && (
                  <div className="space-y-4 pt-6 border-t-px-05 border-border-tertiary">
                    <label className="text-[9px] font-black uppercase text-text-tertiary tracking-widest flex justify-between items-center">
                      Options de réponses
                      <button onClick={() => addOption(selectedField.id)} className="p-1 hover:bg-c-purple-50 rounded-md text-c-purple-600 transition-all"><Plus size={12} /></button>
                    </label>
                    <div className="space-y-2">
                      {selectedField.options?.map((opt, idx) => (
                        <div key={idx} className="flex gap-2">
                          <input value={opt.label} onChange={e => updateOption(selectedField.id, idx, { label: e.target.value, value: e.target.value })} className="flex-1 p-2 bg-background-secondary border-px-05 border-border-tertiary rounded-lg text-[10px] font-bold outline-none" placeholder="Libellé..." />
                          <button onClick={() => deleteOption(selectedField.id, idx)} className="text-text-tertiary hover:text-text-danger p-1"><Trash size={12} /></button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-20 text-center space-y-4">
                <Settings className="w-10 h-10 text-border-tertiary mx-auto" />
                <p className="text-[10px] font-black uppercase text-text-tertiary tracking-[0.2em]">Sélectionnez un élément pour le configurer</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Participant Modal */}
      {showParticipantModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-background-tertiary/60 backdrop-blur-sm" onClick={() => setShowParticipantModal(false)} />
          <div className="relative bg-background-primary border-px-05 border-border-tertiary rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="p-8 border-b-px-05 border-border-tertiary bg-background-secondary/30 flex items-center justify-between">
              <h3 className="text-xl font-black uppercase tracking-tighter">{editingParticipant ? "Sync Unité" : "Injection Unité"}</h3>
              <button onClick={() => setShowParticipantModal(false)} className="p-2 hover:bg-background-secondary rounded-lg transition-all"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmitParticipant} className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-[9px] font-black uppercase text-text-tertiary tracking-widest ml-1">Nom Complet</label>
                <input required value={participantFormData.name} onChange={e => setParticipantFormData({...participantFormData, name: e.target.value})} placeholder="IDENTITÉ..." className="w-full px-5 py-3.5 bg-background-secondary border-px-05 border-border-tertiary rounded-xl text-xs font-black uppercase outline-none focus:border-c-purple-600 transition-all" />
              </div>
              <div className="space-y-2">
                <label className="text-[9px] font-black uppercase text-text-tertiary tracking-widest ml-1">Identifiant Email</label>
                <input required type="email" value={participantFormData.email} onChange={e => setParticipantFormData({...participantFormData, email: e.target.value})} placeholder="ADRESSE..." className="w-full px-5 py-3.5 bg-background-secondary border-px-05 border-border-tertiary rounded-xl text-xs font-black uppercase outline-none focus:border-c-purple-600 transition-all" />
              </div>
              <div className="space-y-2">
                <label className="text-[9px] font-black uppercase text-text-tertiary tracking-widest ml-1">Statut Registry</label>
                <select value={participantFormData.status} onChange={e => setParticipantFormData({...participantFormData, status: e.target.value})} className="w-full px-5 py-3.5 bg-background-secondary border-px-05 border-border-tertiary rounded-xl text-xs font-black uppercase outline-none cursor-pointer">
                  <option value="EN_ATTENTE">EN ATTENTE</option>
                  <option value="CONFIRMED">CONFIRMÉ</option>
                  <option value="VIP">ACCÈS VIP</option>
                </select>
              </div>
              <button type="submit" disabled={isSubmitting} className="w-full py-4 bg-c-purple-600 text-white rounded-xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-c-purple-600/20 disabled:opacity-50 transition-all active:scale-[0.98]">
                {isSubmitting ? "PROCESSING..." : "VALIDER LE PROTOCOLE"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
