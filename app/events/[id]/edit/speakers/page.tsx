"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  Mic, Plus, Trash2, Edit2, Mail, 
  X, Save, Search, ChevronRight,
  Terminal, Zap, Activity, AlertCircle, Loader2, UserRound
} from "lucide-react";
import Link from "next/link";

interface TalentProfile {
  id: string;
  user: {
    name: string | null;
    email: string | null;
  }
}

interface EventSpeaker {
  id: string;
  topic: string;
  talent: TalentProfile;
}

export default function SpeakersManagementPage() {
  const { id } = useParams();
  const [speakers, setSpeakers] = useState<EventSpeaker[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    topic: ""
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editedTopic, setEditedTopic] = useState("");

  const fetchSpeakers = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/events/${id}/speakers`);
      if (!response.ok) throw new Error("Failed to fetch speakers");
      const data = await response.json();
      setSpeakers(data);
    } catch (err: any) {
      setError("ERREUR SYSTÈME: ÉCHEC DE LA RÉCUPÉRATION DES INTERVENANTS");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSpeakers();
  }, [id]);

  const handleAddSpeaker = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAdding(true);
    setError(null);

    try {
      const response = await fetch(`/api/events/${id}/speakers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Failed to add speaker");
      }

      setFormData({ name: "", email: "", topic: "" });
      setShowModal(false);
      fetchSpeakers();
    } catch (err: any) {
      setError(err.message || "ERREUR SYSTÈME: ÉCHEC DE L'AJOUT DE L'INTERVENANT");
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteSpeaker = async (eventSpeakerId: string) => {
    if (!confirm("ACTION CRITIQUE: RETIRER CET INTERVENANT ?")) return;
    try {
      const response = await fetch(`/api/event-speakers/${eventSpeakerId}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Delete failed");
      fetchSpeakers();
    } catch (err: any) {
      setError("ERREUR SYSTÈME: ÉCHEC DE LA SUPPRESSION");
    }
  };

  const handleSaveEdit = async (eventSpeakerId: string) => {
    try {
      const response = await fetch(`/api/event-speakers/${eventSpeakerId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: editedTopic }),
      });
      if (!response.ok) throw new Error("Update failed");
      setEditingId(null);
      fetchSpeakers();
    } catch (err: any) {
      setError("ERREUR SYSTÈME: ÉCHEC DE LA MISE À JOUR");
    }
  };

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center py-32 bg-background-tertiary">
      <Loader2 className="w-12 h-12 text-c-purple-600 mb-6 animate-spin" />
      <span className="text-sm font-medium uppercase tracking-wider text-text-secondary">Accès au registre des intervenants...</span>
    </div>
  );

  return (
    <div className="space-y-8 pb-16 font-sans">
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 p-6 bg-background-primary border-px-05 border-border-tertiary rounded-lg relative">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-background-info rounded-md flex items-center justify-center">
              <Mic className="w-5 h-5 text-text-info" />
            </div>
            <h2 className="text-xl font-medium tracking-tight text-text-primary">Registre des Intervenants</h2>
          </div>
          <p className="text-xs text-text-secondary font-medium uppercase tracking-wide ml-11">Protocole v4.2 // Grille des Intervenants</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-c-purple-600 text-white px-5 py-2.5 rounded-md font-medium text-sm hover:bg-c-purple-800 transition-colors"
        >
          <Plus size={15} strokeWidth={2} />
          <span>Autoriser un nouvel intervenant ↗</span>
        </button>
      </div>

      {error && (
        <div className="p-4 bg-background-danger border-px-05 border-border-danger rounded-md flex items-center justify-between gap-4 animate-fade-in-up">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-background-primary rounded-md text-text-danger flex items-center justify-center">
                <AlertCircle className="w-5 h-5" />
            </div>
            <span className="text-sm font-medium text-text-danger">{error}</span>
          </div>
          <button onClick={() => setError(null)} className="p-1 text-text-tertiary hover:text-text-primary transition-colors rounded-md">
            <X size={18} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {speakers.length === 0 ? (
          <div className="p-16 text-center border-px-05 border-dashed border-border-tertiary rounded-lg bg-background-secondary">
             <Mic className="w-10 h-10 text-text-tertiary mx-auto mb-4" />
             <p className="text-text-secondary text-base font-medium mb-2">Aucun intervenant enregistré</p>
             <p className="text-text-tertiary text-sm mb-6">Ajoutez des intervenants à votre événement.</p>
             <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2 bg-c-purple-600 text-white rounded-md text-sm font-medium hover:bg-c-purple-800 transition-colors mx-auto">
               <Plus size={15} /> Autoriser un intervenant ↗
             </button>
          </div>
        ) : (
          speakers.map((s) => (
            <div key={s.id} className="bg-background-primary border-px-05 border-border-tertiary rounded-lg p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-colors hover:border-border-secondary">
               <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-md bg-background-secondary border-px-05 border-border-tertiary flex items-center justify-center text-text-info text-lg font-medium">
                     {s.talent.user.name?.[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                     <h4 className="text-text-primary text-base font-medium truncate">{s.talent.user.name}</h4>
                     <p className="text-text-tertiary text-xs truncate mt-0.5">{s.talent.user.email}</p>
                  </div>
               </div>
               
               <div className="flex items-center gap-4 flex-shrink-0">
                  {editingId === s.id ? (
                     <div className="flex items-center gap-2">
                        <input 
                           value={editedTopic} 
                           onChange={e => setEditedTopic(e.target.value)}
                           className="bg-background-secondary border-px-05 border-border-tertiary rounded-md px-3 py-1.5 text-sm text-text-primary outline-none focus:border-border-secondary"
                        />
                        <button onClick={() => handleSaveEdit(s.id)} className="p-1.5 text-text-success hover:bg-background-secondary rounded-md transition-colors">
                           <Save size={16} />
                        </button>
                        <button onClick={() => setEditingId(null)} className="p-1.5 text-text-tertiary hover:bg-background-secondary rounded-md transition-colors">
                           <X size={16} />
                        </button>
                     </div>
                  ) : (
                     <>
                        <span className="text-text-secondary text-sm font-medium px-3 py-1 rounded-md bg-background-secondary border-px-05 border-border-tertiary">{s.topic}</span>
                        <div className="flex gap-1">
                           <button 
                             onClick={() => { setEditingId(s.id); setEditedTopic(s.topic); }}
                             className="p-1.5 text-text-tertiary rounded-md hover:bg-background-secondary hover:text-text-primary transition-colors"
                           >
                              <Edit2 size={16} />
                           </button>
                           <button 
                             onClick={() => handleDeleteSpeaker(s.id)}
                             className="p-1.5 text-text-tertiary rounded-md hover:bg-background-danger/20 hover:text-text-danger transition-colors"
                           >
                              <Trash2 size={16} />
                           </button>
                        </div>
                     </>
                  )}
               </div>
            </div>
          ))
        )}
      </div>

      {/* Modal HUD */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-background-tertiary/60" onClick={() => setShowModal(false)}></div>
          <div className="relative bg-background-primary border-px-05 border-border-tertiary rounded-xl w-full max-w-lg overflow-hidden shadow-lg animate-fade-in-up">
            <div className="p-6 border-b-px-05 border-b-border-tertiary bg-background-secondary flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                   <Mic className="w-4 h-4 text-text-info" />
                   <h3 className="text-text-primary text-lg font-medium">Autoriser Intervenant</h3>
                </div>
                <p className="text-xs text-text-secondary font-normal uppercase tracking-wide mt-0.5">Protocole d'autorisation des intervenants</p>
              </div>
              <button onClick={() => setShowModal(false)} className="p-2 bg-background-primary rounded-md border-px-05 border-border-tertiary text-text-secondary hover:text-text-primary transition-colors">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddSpeaker} className="p-6 space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-medium uppercase tracking-wide text-text-secondary ml-0.5">Nom Complet</label>
                <input 
                  required
                  type="text" 
                  className="w-full px-4 py-2.5 bg-background-secondary border-px-05 border-border-tertiary rounded-md text-sm font-medium text-text-primary focus:border-border-secondary outline-none transition-colors placeholder:text-text-tertiary"
                  placeholder="NOM_ORATEUR..."
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium uppercase tracking-wide text-text-secondary ml-0.5">Adresse E-mail</label>
                <input 
                  required
                  type="email" 
                  className="w-full px-4 py-2.5 bg-background-secondary border-px-05 border-border-tertiary rounded-md text-sm font-medium text-text-primary focus:border-border-secondary outline-none transition-colors placeholder:text-text-tertiary"
                  placeholder="ORATEUR@RESEAU.COM"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium uppercase tracking-wide text-text-secondary ml-0.5">Sujet de la transmission</label>
                <input 
                  required
                  type="text" 
                  className="w-full px-4 py-2.5 bg-background-secondary border-px-05 border-border-tertiary rounded-md text-sm font-medium text-text-primary focus:border-border-secondary outline-none transition-colors placeholder:text-text-tertiary"
                  placeholder="EX: INTERFACES_NEURONALES"
                  value={formData.topic}
                  onChange={(e) => setFormData({...formData, topic: e.target.value})}
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 text-sm font-medium text-text-secondary hover:text-text-primary transition-colors rounded-md bg-transparent border-px-05 border-border-tertiary"
                >
                  Annuler
                </button>
                <button 
                  type="submit"
                  disabled={isAdding}
                  className="flex-[2] py-2.5 bg-c-purple-600 text-white rounded-md text-sm font-medium hover:bg-c-purple-800 transition-colors disabled:opacity-50"
                >
                  {isAdding ? "Exécution..." : "Autoriser Intervenant ↗"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}