"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  Users, Plus, Trash2, Edit2, Mail, Briefcase, 
  X, Save, Search, MoreVertical, ShieldCheck, 
  Clock, AlertCircle, Loader2, ArrowLeft,
  Terminal, Zap, Activity, ChevronRight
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
      setError("SYSTEM_ERROR: STAFF_FETCH_FAILED");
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
        setError(data.message || "SYSTEM_FAILURE: DEPLOYMENT_FAILED");
      }
    } catch (err) {
      console.error(err);
      setError("SYSTEM_FAILURE: NETWORK_ERROR");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (staffId: string) => {
    if (!confirm("CRITICAL_ACTION: REMOVE_UNIT_FROM_FORCE?")) return;
    try {
      const res = await fetch(`/api/event-staff/${staffId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      fetchStaff();
    } catch (err) {
      console.error(err);
      setError("SYSTEM_FAILURE: TERMINATION_FAILED");
    }
  };

  const filteredStaff = staff.filter(s => 
    s.talent.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.talent.user?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20 animate-pulse">
      <Zap className="w-8 h-8 text-accent-cyan mb-4" />
      <span className="text-[10px] font-black uppercase tracking-[0.4em] text-accent-cyan">Accessing_Personnel_Files...</span>
    </div>
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-8 border-b border-[#2a2a35]">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Terminal className="w-4 h-4 text-accent-cyan" />
            <h2 className="text-[11px] font-bold uppercase tracking-[0.3em] text-text-primary">Task_Force_Command</h2>
          </div>
          <p className="text-[9px] font-mono text-text-tertiary uppercase tracking-widest">Registry_v4.2 // Operational_Units</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center gap-3 bg-accent-cyan text-black px-6 py-2.5 rounded-sm font-bold text-[10px] uppercase tracking-[0.2em] hover:bg-white transition-all shadow-[0_0_20px_rgba(0,180,255,0.2)]"
        >
          <Plus className="h-4 w-4 stroke-[3px]" />
          <span>Deploy_New_Unit</span>
        </button>
      </div>

      {error && (
        <div className="p-4 border border-accent-pink/30 bg-accent-pink/5 rounded-sm flex items-center gap-4">
          <AlertCircle className="w-4 h-4 text-accent-pink" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-accent-pink">ERROR: {error}</span>
        </div>
      )}

      {/* Stats Mini Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#11111a]/50 border border-[#2a2a35] p-6 rounded-sm flex items-center space-x-4 relative group overflow-hidden">
           <div className="absolute top-0 left-0 w-1 h-full bg-accent-cyan opacity-20 group-hover:opacity-100 transition-opacity"></div>
           <div className="p-3 rounded-sm border border-accent-cyan/20 bg-accent-cyan/5 text-accent-cyan">
              <Users size={18} />
           </div>
           <div>
              <p className="text-[8px] font-black text-text-tertiary uppercase tracking-widest mb-1">Total_Force</p>
              <p className="text-xl font-black text-text-primary font-mono">{staff.length}</p>
           </div>
        </div>
        <div className="bg-[#11111a]/50 border border-[#2a2a35] p-6 rounded-sm flex items-center space-x-4 relative group overflow-hidden">
           <div className="absolute top-0 left-0 w-1 h-full bg-accent-purple opacity-20 group-hover:opacity-100 transition-opacity"></div>
           <div className="p-3 rounded-sm border border-accent-purple/20 bg-accent-purple/5 text-accent-purple">
              <ShieldCheck size={18} />
           </div>
           <div>
              <p className="text-[8px] font-black text-text-tertiary uppercase tracking-widest mb-1">Verified_Access</p>
              <p className="text-xl font-black text-text-primary font-mono">{staff.length}</p>
           </div>
        </div>
        <div className="bg-[#11111a]/50 border border-[#2a2a35] p-6 rounded-sm flex items-center space-x-4 relative group overflow-hidden">
           <div className="absolute top-0 left-0 w-1 h-full bg-accent-orange opacity-20 group-hover:opacity-100 transition-opacity"></div>
           <div className="p-3 rounded-sm border border-accent-orange/20 bg-accent-orange/5 text-accent-orange">
              <Briefcase size={18} />
           </div>
           <div>
              <p className="text-[8px] font-black text-text-tertiary uppercase tracking-widest mb-1">Active_Ranks</p>
              <p className="text-xl font-black text-text-primary font-mono">{new Set(staff.map(s => s.role)).size}</p>
           </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-[#11111a]/30 border border-[#2a2a35] p-4 rounded-sm">
         <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary" />
            <input 
              type="text" 
              placeholder="SEARCH_BY_NAME_EMAIL_OR_RANK..."
              className="w-full pl-12 pr-4 py-2.5 bg-black/40 border border-[#2a2a35] rounded-sm text-[10px] font-mono text-text-primary focus:border-accent-cyan outline-none transition-colors"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
         </div>
      </div>

      {/* Staff Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStaff.length === 0 ? (
          <div className="col-span-full py-24 text-center border border-dashed border-[#2a2a35] rounded-sm bg-white/5">
             <Users className="h-12 w-12 text-[#1a1a25] mx-auto mb-4" />
             <p className="text-[10px] font-black text-text-tertiary uppercase tracking-[0.3em]">NO_UNITS_DETECTED_IN_SECTOR</p>
          </div>
        ) : (
          filteredStaff.map((member) => (
            <div key={member.id} className="bg-[#11111a]/50 border border-[#2a2a35] rounded-sm p-8 hover:border-accent-cyan/30 transition-all group relative overflow-hidden">
               <div className="absolute top-0 right-0 w-8 h-8 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="absolute top-2 right-2 w-1 h-1 bg-accent-cyan"></div>
               </div>
               
               <div className="flex justify-between items-start mb-8">
                  <div className="w-16 h-16 rounded-sm bg-black border border-[#2a2a35] flex items-center justify-center overflow-hidden group-hover:border-accent-cyan transition-colors p-1">
                     {member.talent.user?.image ? (
                       <img src={member.talent.user.image} alt="" className="w-full h-full object-cover opacity-80" />
                     ) : (
                       <div className="w-full h-full bg-[#0a0a0f] flex items-center justify-center text-accent-cyan text-xl font-black font-mono">
                          {member.talent.user?.name?.[0]}
                       </div>
                     )}
                  </div>
                  <button 
                    onClick={() => handleDelete(member.id)}
                    className="p-2 text-text-tertiary hover:text-accent-pink hover:bg-accent-pink/5 rounded-sm transition-all"
                  >
                     <Trash2 size={16} />
                  </button>
               </div>
               
               <h4 className="text-[12px] font-bold text-text-primary uppercase tracking-wider mb-1 truncate">{member.talent.user?.name}</h4>
               <p className="text-[9px] font-black text-accent-cyan uppercase tracking-[0.2em] mb-6">{member.role}</p>
               
               <div className="space-y-3 mb-8">
                  <div className="flex items-center gap-3 text-[9px] font-mono text-text-tertiary">
                     <Mail size={12} className="text-text-tertiary" />
                     <span className="truncate">{member.talent.user?.email}</span>
                  </div>
               </div>

               <div className="pt-6 border-t border-[#2a2a35] flex justify-between items-center">
                  <div className="flex items-center gap-2">
                     <div className="w-1.5 h-1.5 bg-green-500 rounded-full shadow-[0_0_5px_rgba(34,197,94,0.5)]"></div>
                     <span className="text-[8px] font-black text-text-tertiary uppercase tracking-widest">SECURE_LINK</span>
                  </div>
                  <button className="text-[8px] font-black text-text-tertiary uppercase tracking-widest hover:text-white transition-colors flex items-center gap-2 group/btn">
                     UNIT_PROFILE <ChevronRight size={10} className="group-hover/btn:translate-x-1 transition-transform" />
                  </button>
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
                   <h3 className="text-[11px] font-bold text-text-primary uppercase tracking-[0.2em]">Deploy_New_Unit</h3>
                </div>
                <p className="text-[8px] text-text-tertiary font-mono uppercase tracking-widest">Authorized_Personnel_Registry</p>
              </div>
              <button onClick={() => setShowModal(false)} className="p-2 text-text-tertiary hover:text-white transition-all">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-8">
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
                    placeholder="UNIT@NETWORK.COM"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black text-text-tertiary uppercase tracking-[0.3em] ml-1">Operational_Rank (Role)</label>
                  <input 
                    required
                    type="text" 
                    className="w-full px-4 py-3 bg-black border border-[#2a2a35] rounded-sm text-[11px] font-mono text-white focus:border-accent-cyan outline-none transition-all placeholder:text-[#1a1a25]"
                    placeholder="EX: LOGISTICS_CORE"
                    value={formData.role}
                    onChange={(e) => setFormData({...formData, role: e.target.value})}
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3 border border-[#2a2a35] text-text-tertiary rounded-sm text-[10px] font-black uppercase tracking-[0.2em] hover:text-white hover:border-white transition-all"
                >
                  Abort_Deployment
                </button>
                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-3 bg-accent-cyan text-black rounded-sm text-[10px] font-black uppercase tracking-[0.2em] shadow-[0_0_20px_rgba(0,180,255,0.2)] hover:bg-white disabled:opacity-50 transition-all"
                >
                  {isSubmitting ? "Executing..." : "Authorize_Unit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
