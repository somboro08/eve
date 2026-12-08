"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  Truck, Plus, Trash2, Edit2, Mail, 
  X, Save, Search, ChevronRight,
  Zap, Activity, AlertCircle, Briefcase
} from "lucide-react";
import Link from "next/link";

interface TalentProfile {
  id: string;
  user: {
    name: string | null;
    email: string | null;
  }
}

interface EventProvider {
  id: string;
  service: string;
  talent: TalentProfile;
}

export default function ProvidersManagementPage() {
  const { id } = useParams();
  const [providers, setProviders] = useState<EventProvider[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    service: ""
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editedService, setEditedService] = useState("");

  const fetchProviders = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/events/${id}/edit/providers`);
      if (!response.ok) throw new Error("Failed to fetch providers");
      const data = await response.json();
      setProviders(data);
    } catch (err: any) {
      setError("Impossible de charger les prestataires.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProviders();
  }, [id]);

  const handleAddProvider = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAdding(true);
    setError(null);

    try {
      const response = await fetch(`/api/events/${id}/edit/providers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Failed to add provider");
      }

      setFormData({ name: "", email: "", service: "" });
      setShowModal(false);
      fetchProviders();
    } catch (err: any) {
      setError(err.message || "Impossible d ajouter ce prestataire.");
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteProvider = async (eventProviderId: string) => {
    if (!confirm("Retirer ce prestataire de l evenement ?")) return;
    try {
      const response = await fetch(`/api/event-providers/${eventProviderId}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Delete failed");
      fetchProviders();
    } catch (err: any) {
      setError("Impossible de supprimer cet element.");
    }
  };

  const handleSaveEdit = async (eventProviderId: string) => {
    try {
      const response = await fetch(`/api/event-providers/${eventProviderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ service: editedService }),
      });
      if (!response.ok) throw new Error("Update failed");
      setEditingId(null);
      fetchProviders();
    } catch (err: any) {
      setError("Impossible d enregistrer les modifications.");
    }
  };

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center py-20 animate-pulse">
      <Zap className="w-8 h-8 text-c-purple-600 mb-4" />
      <span className="text-[12px] font-bold text-c-purple-600">Chargement des prestataires…</span>
    </div>
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-8 border-b border-border-tertiary">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Truck className="w-4 h-4 text-c-purple-600" />
            <h2 className="text-[13px] font-bold text-text-primary font-sans">Gestion des prestataires</h2>
          </div>
          <p className="text-[12px] font-sans text-text-tertiary ">Organisez les services nécessaires à votre événement.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center gap-3 bg-c-purple-600 text-white px-6 py-2.5 rounded-lg font-bold text-[12px] hover:bg-c-purple-800 transition-all "
        >
          <Plus className="h-4 w-4 stroke-[3px]" />
          <span>Ajouter un prestataire</span>
        </button>
      </div>

      {error && (
        <div className="p-4 border border-accent-pink/30 bg-accent-pink/5 rounded-lg flex items-center gap-4">
          <AlertCircle className="w-4 h-4 text-accent-pink" />
          <span className="text-sm font-medium text-accent-pink">Erreur : {error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {providers.length === 0 ? (
          <div className="py-24 text-center border border-dashed border-border-tertiary rounded-lg bg-background-secondary">
             <Truck className="h-12 w-12 text-text-tertiary mx-auto mb-4" />
             <p className="text-[12px] font-bold text-text-tertiary ">Aucun prestataire pour le moment</p>
          </div>
        ) : (
          providers.map((p) => (
            <div key={p.id} className="bg-background-primary border border-border-tertiary rounded-lg p-6 hover:border-c-purple-600/30 transition-all group relative">
               <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                  <div className="flex items-center gap-6 flex-1 min-w-0">
                     <div className="w-12 h-12 rounded-lg bg-background-secondary border border-border-tertiary flex items-center justify-center text-c-purple-600 text-lg font-bold font-sans p-1">
                        {p.talent.user.name?.[0]}
                     </div>
                     <div className="flex-1 min-w-0">
                        <h4 className="text-[14px] font-bold text-text-primary mb-1 truncate">{p.talent.user.name}</h4>
                        {editingId === p.id ? (
                           <div className="flex gap-2 mt-2">
                              <input 
                                value={editedService} 
                                onChange={e => setEditedService(e.target.value)}
                                className="bg-background-secondary border border-c-purple-600 rounded-lg px-3 py-1 text-[12px] font-sans text-text-primary outline-none w-full max-w-md"
                              />
                              <button onClick={() => handleSaveEdit(p.id)} className="p-1 text-green-500 hover:text-text-primary transition-colors"><Save size={14} /></button>
                              <button onClick={() => setEditingId(null)} className="p-1 text-gray-500 hover:text-text-primary transition-colors"><X size={14} /></button>
                           </div>
                        ) : (
                           <div className="flex items-center gap-2">
                              <Briefcase size={10} className="text-c-purple-600" />
                              <p className="text-[12px] font-bold text-c-purple-600 ">{p.service}</p>
                           </div>
                        )}
                        <p className="text-[11px] font-sans text-text-tertiary mt-1">{p.talent.user.email}</p>
                     </div>
                  </div>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                     <button 
                       onClick={() => { setEditingId(p.id); setEditedService(p.service); }}
                       className="p-2 text-text-tertiary hover:text-c-purple-600 transition-all"
                     >
                        <Edit2 size={14} />
                     </button>
                     <button 
                       onClick={() => handleDeleteProvider(p.id)}
                       className="p-2 text-text-tertiary hover:text-accent-pink transition-all"
                     >
                        <Trash2 size={14} />
                     </button>
                  </div>
               </div>
            </div>
          ))
        )}
      </div>

      {/* Modal HUD */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-md animate-in fade-in duration-300" onClick={() => setShowModal(false)}></div>
          <div className="relative bg-background-primary border border-border-tertiary rounded-lg w-full max-w-lg overflow-hidden shadow-lg animate-in zoom-in-95 duration-200">
            <div className="absolute top-0 left-0 w-1 h-full bg-c-purple-600"></div>
            
            <div className="p-8 border-b border-border-tertiary bg-background-secondary flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                   <Zap className="w-3 h-3 text-c-purple-600" />
                   <h3 className="text-[13px] font-bold text-text-primary ">Ajouter un prestataire</h3>
                </div>
                <p className="text-[11px] text-text-tertiary font-sans ">Informations du prestataire</p>
              </div>
              <button onClick={() => setShowModal(false)} className="p-2 text-text-tertiary hover:text-text-primary transition-all">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddProvider} className="p-8 space-y-8">
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[12px] font-bold text-text-tertiary ml-1">Nom</label>
                  <input 
                    required
                    type="text" 
                    className="w-full px-4 py-3 bg-background-secondary border border-border-tertiary rounded-lg text-[13px] font-sans text-text-primary focus:border-c-purple-600 outline-none transition-all placeholder:text-text-tertiary"
                    placeholder="Saisir un nom"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[12px] font-bold text-text-tertiary ml-1">Adresse e-mail</label>
                  <input 
                    required
                    type="email" 
                    className="w-full px-4 py-3 bg-background-secondary border border-border-tertiary rounded-lg text-[13px] font-sans text-text-primary focus:border-c-purple-600 outline-none transition-all placeholder:text-text-tertiary"
                    placeholder="PROVIDER@NETWORK.COM"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[12px] font-bold text-text-tertiary ml-1">Type de service</label>
                  <input 
                    required
                    type="text" 
                    className="w-full px-4 py-3 bg-background-secondary border border-border-tertiary rounded-lg text-[13px] font-sans text-text-primary focus:border-c-purple-600 outline-none transition-all placeholder:text-text-tertiary"
                    placeholder="Ex. : Sonorisation, restauration, transport"
                    value={formData.service}
                    onChange={(e) => setFormData({...formData, service: e.target.value})}
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3 border border-border-tertiary text-text-tertiary rounded-lg text-[12px] font-bold hover:text-text-primary hover:border-border-secondary transition-all"
                >
                  Annuler
                </button>
                <button 
                  type="submit"
                  disabled={isAdding}
                  className="flex-1 py-3 bg-c-purple-600 text-white rounded-lg text-[12px] font-bold  hover:bg-c-purple-800 disabled:opacity-50 transition-all"
                >
                  {isAdding ? "Enregistrement…" : "Ajouter un prestataire"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
