"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  Users, Plus, Trash2, Edit2, Mail, Briefcase, 
  X, Save, Search, MoreVertical, ShieldCheck, 
  Clock, AlertCircle, Loader2, ArrowLeft,
  Zap, Activity, ChevronRight
} from "lucide-react";
import Link from "next/link";

interface TalentProfile {
  id: string;
  userId: string;
  user?: {
    name: string | null;
    email: string | null;
    image?: string | null;
  }
}

interface EventStaff {
  id: string;
  role: string;
  talent: TalentProfile;
}

export default function StaffManagementPage() {
  const { id } = useParams();
  const router = useRouter();
  const [staff, setStaff] = useState<EventStaff[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: ""
  });

  const fetchStaff = async () => {
    try {
      const res = await fetch(`/api/events/${id}/staff`);
      if (!res.ok) throw new Error("Failed to fetch staff");
      const data = await res.json();
      setStaff(data);
    } catch (err) {
      console.error(err);
      setError("Impossible de charger les membres de l equipe.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/events/${id}/staff`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setShowModal(false);
        setFormData({ name: "", email: "", role: "" });
        fetchStaff();
      } else {
        const data = await res.json();
        setError(data.message || "Impossible d ajouter ce membre.");
      }
    } catch (err) {
      console.error(err);
      setError("Erreur reseau. Verifiez votre connexion puis reessayez.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (staffId: string) => {
    if (!confirm("Retirer ce membre de l equipe de l evenement ?")) return;
    try {
      const res = await fetch(`/api/event-staff/${staffId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      fetchStaff();
    } catch (err) {
      console.error(err);
      setError("Impossible de supprimer cet element.");
    }
  };

  const filteredStaff = staff.filter(s => 
    s.talent.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.talent.user?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20 animate-pulse">
      <Zap className="w-8 h-8 text-c-purple-600 mb-4" />
      <span className="text-[12px] font-bold text-c-purple-600">Chargement de l’équipe…</span>
    </div>
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-8 border-b border-border-tertiary">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-4 h-4 text-c-purple-600" />
            <h2 className="text-[13px] font-bold text-text-primary">Gestion de l’équipe</h2>
          </div>
          <p className="text-[12px] font-sans text-text-tertiary ">Gérez les personnes qui organisent votre événement.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center gap-3 bg-c-purple-600 text-white px-6 py-2.5 rounded-lg font-bold text-[12px] hover:bg-c-purple-800 transition-all "
        >
          <Plus className="h-4 w-4 stroke-[3px]" />
          <span>Ajouter un membre</span>
        </button>
      </div>

      {error && (
        <div className="p-4 border border-accent-pink/30 bg-accent-pink/5 rounded-lg flex items-center gap-4">
          <AlertCircle className="w-4 h-4 text-accent-pink" />
          <span className="text-sm font-medium text-accent-pink">Erreur : {error}</span>
        </div>
      )}

      {/* Stats Mini Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-background-primary border border-border-tertiary p-6 rounded-lg flex items-center space-x-4 relative group overflow-hidden">
           <div className="absolute top-0 left-0 w-1 h-full bg-c-purple-600 opacity-20 group-hover:opacity-100 transition-opacity"></div>
           <div className="p-3 rounded-lg border border-c-purple-600/20 bg-c-purple-600/5 text-c-purple-600">
              <Users size={18} />
           </div>
           <div>
              <p className="text-[11px] font-bold text-text-tertiary mb-1">Membres de l’équipe</p>
              <p className="text-xl font-bold text-text-primary font-sans">{staff.length}</p>
           </div>
        </div>
        <div className="bg-background-primary border border-border-tertiary p-6 rounded-lg flex items-center space-x-4 relative group overflow-hidden">
           <div className="absolute top-0 left-0 w-1 h-full bg-accent-purple opacity-20 group-hover:opacity-100 transition-opacity"></div>
           <div className="p-3 rounded-lg border border-accent-purple/20 bg-accent-purple/5 text-accent-purple">
              <ShieldCheck size={18} />
           </div>
           <div>
              <p className="text-[11px] font-bold text-text-tertiary mb-1">Accès vérifiés</p>
              <p className="text-xl font-bold text-text-primary font-sans">{staff.length}</p>
           </div>
        </div>
        <div className="bg-background-primary border border-border-tertiary p-6 rounded-lg flex items-center space-x-4 relative group overflow-hidden">
           <div className="absolute top-0 left-0 w-1 h-full bg-accent-orange opacity-20 group-hover:opacity-100 transition-opacity"></div>
           <div className="p-3 rounded-lg border border-accent-orange/20 bg-accent-orange/5 text-accent-orange">
              <Briefcase size={18} />
           </div>
           <div>
              <p className="text-[11px] font-bold text-text-tertiary mb-1">Rôles actifs</p>
              <p className="text-xl font-bold text-text-primary font-sans">{new Set(staff.map(s => s.role)).size}</p>
           </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-background-secondary border border-border-tertiary p-4 rounded-lg">
         <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary" />
            <input 
              type="text" 
              placeholder="Rechercher par nom, e-mail ou rôle"
              className="w-full pl-12 pr-4 py-2.5 bg-background-secondary border border-border-tertiary rounded-lg text-[12px] font-sans text-text-primary focus:border-c-purple-600 outline-none transition-colors"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
         </div>
      </div>

      {/* Staff Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStaff.length === 0 ? (
          <div className="col-span-full py-24 text-center border border-dashed border-border-tertiary rounded-lg bg-background-secondary">
             <Users className="h-12 w-12 text-text-tertiary mx-auto mb-4" />
             <p className="text-[12px] font-bold text-text-tertiary ">Aucun membre dans l’équipe pour le moment</p>
          </div>
        ) : (
          filteredStaff.map((member) => (
            <div key={member.id} className="bg-background-primary border border-border-tertiary rounded-lg p-8 hover:border-c-purple-600/30 transition-all group relative overflow-hidden">
               <div className="absolute top-0 right-0 w-8 h-8 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="absolute top-2 right-2 w-1 h-1 bg-c-purple-600"></div>
               </div>
               
               <div className="flex justify-between items-start mb-8">
                  <div className="w-16 h-16 rounded-lg bg-background-secondary border border-border-tertiary flex items-center justify-center overflow-hidden group-hover:border-c-purple-600 transition-colors p-1">
                     {member.talent.user?.image ? (
                       <img src={member.talent.user.image} alt="" className="w-full h-full object-cover opacity-80" />
                     ) : (
                       <div className="w-full h-full bg-background-secondary flex items-center justify-center text-c-purple-600 text-xl font-bold font-sans">
                          {member.talent.user?.name?.[0]}
                       </div>
                     )}
                  </div>
                  <button 
                    onClick={() => handleDelete(member.id)}
                    className="p-2 text-text-tertiary hover:text-accent-pink hover:bg-accent-pink/5 rounded-lg transition-all"
                  >
                     <Trash2 size={16} />
                  </button>
               </div>
               
               <h4 className="text-[14px] font-bold text-text-primary mb-1 truncate">{member.talent.user?.name}</h4>
               <p className="text-[12px] font-bold text-c-purple-600 mb-6">{member.role}</p>
               
               <div className="space-y-3 mb-8">
                  <div className="flex items-center gap-3 text-[12px] font-sans text-text-tertiary">
                     <Mail size={12} className="text-text-tertiary" />
                     <span className="truncate">{member.talent.user?.email}</span>
                  </div>
               </div>

               <div className="pt-6 border-t border-border-tertiary flex justify-between items-center">
                  <div className="flex items-center gap-2">
                     <div className="w-1.5 h-1.5 bg-green-500 rounded-full "></div>
                     <span className="text-[11px] font-bold text-text-tertiary ">Accès actif</span>
                  </div>
                  <button className="text-[11px] font-bold text-text-tertiary hover:text-text-primary transition-colors flex items-center gap-2 group/btn">
                     Voir le profil <ChevronRight size={10} className="group-hover/btn:translate-x-1 transition-transform" />
                  </button>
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
                   <h3 className="text-[13px] font-bold text-text-primary ">Ajouter un membre</h3>
                </div>
                <p className="text-[11px] text-text-tertiary font-sans ">Ajouter une personne à l’équipe</p>
              </div>
              <button onClick={() => setShowModal(false)} className="p-2 text-text-tertiary hover:text-text-primary transition-all">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-8">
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
                    placeholder="UNIT@NETWORK.COM"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[12px] font-bold text-text-tertiary ml-1">Rôle</label>
                  <input 
                    required
                    type="text" 
                    className="w-full px-4 py-3 bg-background-secondary border border-border-tertiary rounded-lg text-[13px] font-sans text-text-primary focus:border-c-purple-600 outline-none transition-all placeholder:text-text-tertiary"
                    placeholder="Ex. : Coordination"
                    value={formData.role}
                    onChange={(e) => setFormData({...formData, role: e.target.value})}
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
                  disabled={isSubmitting}
                  className="flex-1 py-3 bg-c-purple-600 text-white rounded-lg text-[12px] font-bold  hover:bg-c-purple-800 disabled:opacity-50 transition-all"
                >
                  {isSubmitting ? "Enregistrement…" : "Ajouter à l’équipe"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
