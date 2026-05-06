"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  Truck, Plus, Trash2, Edit2, Mail, 
  X, Save, Search, ChevronRight,
  Terminal, Zap, Activity, AlertCircle, Briefcase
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
      setError("SYSTEM_ERROR: PROVIDER_FETCH_FAILED");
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
      setError(err.message || "SYSTEM_FAILURE: ADD_PROVIDER_ERROR");
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteProvider = async (eventProviderId: string) => {
    if (!confirm("CRITICAL_ACTION: REMOVE_PROVIDER_FROM_EVENT?")) return;
    try {
      const response = await fetch(`/api/event-providers/${eventProviderId}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Delete failed");
      fetchProviders();
    } catch (err: any) {
      setError("SYSTEM_FAILURE: TERMINATION_FAILED");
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
      setError("SYSTEM_FAILURE: UPDATE_FAILED");
    }
  };

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center py-20 animate-pulse">
      <Zap className="w-8 h-8 text-accent-cyan mb-4" />
      <span className="text-[10px] font-black uppercase tracking-[0.4em] text-accent-cyan">Accessing_Provider_Registry...</span>
    </div>
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-8 border-b border-[#2a2a35]">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Terminal className="w-4 h-4 text-accent-cyan" />
            <h2 className="text-[11px] font-bold uppercase tracking-[0.3em] text-text-primary font-comfortaa">Logistics_Providers_Nexus</h2>
          </div>
          <p className="text-[9px] font-mono text-text-tertiary uppercase tracking-widest">Protocol_v4.2 // Resource_Uplinks</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center gap-3 bg-accent-cyan text-black px-6 py-2.5 rounded-sm font-bold text-[10px] uppercase tracking-[0.2em] hover:bg-white transition-all shadow-[0_0_20px_rgba(0,180,255,0.2)]"
        >
          <Plus className="h-4 w-4 stroke-[3px]" />
          <span>Authorize_New_Provider</span>
        </button>
      </div>

      {error && (
        <div className="p-4 border border-accent-pink/30 bg-accent-pink/5 rounded-sm flex items-center gap-4">
          <AlertCircle className="w-4 h-4 text-accent-pink" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-accent-pink">ERROR: {error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {providers.length === 0 ? (
          <div className="py-24 text-center border border-dashed border-[#2a2a35] rounded-sm bg-white/5">
             <Truck className="h-12 w-12 text-[#1a1a25] mx-auto mb-4" />
             <p className="text-[10px] font-black text-text-tertiary uppercase tracking-[0.3em]">NO_PROVIDERS_LOGGED_IN_SECTOR</p>
          </div>
        ) : (
          providers.map((p) => (
            <div key={p.id} className="bg-[#11111a]/50 border border-[#2a2a35] rounded-sm p-6 hover:border-accent-cyan/30 transition-all group relative">
               <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                  <div className="flex items-center gap-6 flex-1 min-w-0">
                     <div className="w-12 h-12 rounded-sm bg-black border border-[#2a2a35] flex items-center justify-center text-accent-cyan text-lg font-black font-mono p-1">
                        {p.talent.user.name?.[0]}
                     </div>
                     <div className="flex-1 min-w-0">
                        <h4 className="text-[12px] font-bold text-text-primary uppercase tracking-wider mb-1 truncate">{p.talent.user.name}</h4>
                        {editingId === p.id ? (
                           <div className="flex gap-2 mt-2">
                              <input 
                                value={editedService} 
                                onChange={e => setEditedService(e.target.value)}
                                className="bg-black border border-accent-cyan rounded-sm px-3 py-1 text-[10px] font-mono text-white outline-none w-full max-w-md"
                              />
                              <button onClick={() => handleSaveEdit(p.id)} className="p-1 text-green-500 hover:text-white transition-colors"><Save size={14} /></button>
                              <button onClick={() => setEditingId(null)} className="p-1 text-gray-500 hover:text-white transition-colors"><X size={14} /></button>
                           </div>
                        ) : (
                           <div className="flex items-center gap-2">
                              <Briefcase size={10} className="text-accent-cyan" />
                              <p className="text-[9px] font-black text-accent-cyan uppercase tracking-[0.2em]">{p.service}</p>
                           </div>
                        )}
                        <p className="text-[8px] font-mono text-text-tertiary mt-1">{p.talent.user.email}</p>
                     </div>
                  </div>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                     <button 
                       onClick={() => { setEditingId(p.id); setEditedService(p.service); }}
                       className="p-2 text-text-tertiary hover:text-accent-cyan transition-all"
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
          <div className="absolute inset-0 bg-[#0a0a0f]/80 backdrop-blur-md animate-in fade-in duration-300" onClick={() => setShowModal(false)}></div>
          <div className="relative bg-[#11111a] border border-[#2a2a35] rounded-sm w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="absolute top-0 left-0 w-1 h-full bg-accent-cyan"></div>
            
            <div className="p-8 border-b border-[#2a2a35] bg-black/40 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                   <Zap className="w-3 h-3 text-accent-cyan" />
                   <h3 className="text-[11px] font-bold text-text-primary uppercase tracking-[0.2em]">Authorize_Provider</h3>
                </div>
                <p className="text-[8px] text-text-tertiary font-mono uppercase tracking-widest">Resource_Uplink_Protocol</p>
              </div>
              <button onClick={() => setShowModal(false)} className="p-2 text-text-tertiary hover:text-white transition-all">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddProvider} className="p-8 space-y-8">
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[9px] font-black text-text-tertiary uppercase tracking-[0.3em] ml-1">Identity_ID (Name)</label>
                  <input 
                    required
                    type="text" 
                    className="w-full px-4 py-3 bg-black border border-[#2a2a35] rounded-sm text-[11px] font-mono text-white focus:border-accent-cyan outline-none transition-all placeholder:text-[#1a1a25]"
                    placeholder="ENTER_NAME..."
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black text-text-tertiary uppercase tracking-[0.3em] ml-1">Comm_Address (Email)</label>
                  <input 
                    required
                    type="email" 
                    className="w-full px-4 py-3 bg-black border border-[#2a2a35] rounded-sm text-[11px] font-mono text-white focus:border-accent-cyan outline-none transition-all placeholder:text-[#1a1a25]"
                    placeholder="PROVIDER@NETWORK.COM"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black text-text-tertiary uppercase tracking-[0.3em] ml-1">Service_Core_Type</label>
                  <input 
                    required
                    type="text" 
                    className="w-full px-4 py-3 bg-black border border-[#2a2a35] rounded-sm text-[11px] font-mono text-white focus:border-accent-cyan outline-none transition-all placeholder:text-[#1a1a25]"
                    placeholder="EX: CLOUD_COMPUTE_MESH"
                    value={formData.service}
                    onChange={(e) => setFormData({...formData, service: e.target.value})}
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3 border border-[#2a2a35] text-text-tertiary rounded-sm text-[10px] font-black uppercase tracking-[0.2em] hover:text-white hover:border-white transition-all"
                >
                  Abort_Auth
                </button>
                <button 
                  type="submit"
                  disabled={isAdding}
                  className="flex-1 py-3 bg-accent-cyan text-black rounded-sm text-[10px] font-black uppercase tracking-[0.2em] shadow-[0_0_20px_rgba(0,180,255,0.2)] hover:bg-white disabled:opacity-50 transition-all"
                >
                  {isAdding ? "Executing..." : "Authorize_Provider"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
