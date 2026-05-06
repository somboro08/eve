"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  Globe, Plus, Save, X, Terminal, Zap, Activity, AlertCircle, ChevronRight, Layers, Layout
} from "lucide-react";
import Link from "next/link";

export default function ModalityManagementPage() {
  const { id } = useParams();
  const [modality, setModality] = useState("In-person");
  const [hasMultipleStages, setHasMultipleStages] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fetchModality = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/events/${id}`);
      if (!response.ok) throw new Error("Failed to fetch event data");
      const data = await response.json();
      setModality(data.modality || "In-person");
      setHasMultipleStages(data.hasMultipleStages || false);
    } catch (err: any) {
      setError("SYSTEM_ERROR: MODALITY_FETCH_FAILED");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchModality();
  }, [id]);

  const handleSaveModality = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch(`/api/events/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ modality, hasMultipleStages }),
      });

      if (!response.ok) throw new Error("Update failed");
      setSuccess("STATUS: MODALITY_CONFIG_UPDATED");
    } catch (err: any) {
      setError("SYSTEM_FAILURE: TRANSMISSION_ERROR");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center py-20 animate-pulse">
      <Zap className="w-8 h-8 text-accent-cyan mb-4" />
      <span className="text-[10px] font-black uppercase tracking-[0.4em] text-accent-cyan">Accessing_Modality_Kernel...</span>
    </div>
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-8 border-b border-[#2a2a35]">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Terminal className="w-4 h-4 text-accent-cyan" />
            <h2 className="text-[11px] font-bold uppercase tracking-[0.3em] text-text-primary">Modality_Core_Config</h2>
          </div>
          <p className="text-[9px] font-mono text-text-tertiary uppercase tracking-widest">Protocol_v4.2 // Operation_Type</p>
        </div>
        <button
          onClick={handleSaveModality}
          disabled={isSaving}
          className="flex items-center gap-3 bg-accent-cyan text-black px-8 py-2.5 rounded-sm font-bold text-[10px] uppercase tracking-[0.2em] hover:bg-white transition-all shadow-[0_0_20px_rgba(0,180,255,0.2)]"
        >
          {isSaving ? <Zap className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
          <span>{isSaving ? "Executing_Update..." : "Commit_Modality"}</span>
        </button>
      </div>

      {error && (
        <div className="p-4 border border-accent-pink/30 bg-accent-pink/5 rounded-sm flex items-center gap-4">
          <AlertCircle className="w-4 h-4 text-accent-pink" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-accent-pink">ERROR: {error}</span>
        </div>
      )}

      {success && (
        <div className="p-4 border border-accent-cyan/30 bg-accent-cyan/5 rounded-sm flex items-center gap-4">
          <Activity className="w-4 h-4 text-accent-cyan animate-pulse" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-accent-cyan">{success}</span>
        </div>
      )}

      <div className="max-w-2xl mx-auto space-y-12 py-10">
        <div className="space-y-8">
          <div className="space-y-4">
            <label className="text-[9px] font-black text-text-tertiary uppercase tracking-[0.3em] ml-1">Event_Mission_Modality</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { id: 'In-person', label: 'In_Person', icon: MapPin },
                { id: 'Online', label: 'Virtual_Node', icon: Globe },
                { id: 'Hybrid', label: 'Hybrid_Mesh', icon: Layers }
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setModality(m.id)}
                  className={`flex flex-col items-center gap-4 p-8 border rounded-sm transition-all group ${modality === m.id ? 'bg-accent-cyan/10 border-accent-cyan text-accent-cyan shadow-[0_0_15px_rgba(0,180,255,0.1)]' : 'bg-[#11111a]/50 border-[#2a2a35] text-text-tertiary hover:border-white/20'}`}
                >
                  <m.icon size={24} className={`transition-colors ${modality === m.id ? 'text-accent-cyan' : 'group-hover:text-text-primary'}`} />
                  <span className="text-[9px] font-black uppercase tracking-widest">{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[#11111a]/50 border border-[#2a2a35] p-8 rounded-sm relative group overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-accent-purple opacity-20 group-hover:opacity-100 transition-opacity"></div>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                   <Layout className="w-4 h-4 text-accent-purple" />
                   <h3 className="text-[10px] font-bold text-text-primary uppercase tracking-[0.2em]">Multi_Stage_Protocol</h3>
                </div>
                <p className="text-[8px] text-text-tertiary font-mono uppercase tracking-widest">Enable_Sub_Timeline_Grid</p>
              </div>
              <button 
                onClick={() => setHasMultipleStages(!hasMultipleStages)}
                className={`w-12 h-6 rounded-full border transition-all relative ${hasMultipleStages ? 'bg-accent-purple/20 border-accent-purple' : 'bg-black border-[#2a2a35]'}`}
              >
                <div className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full transition-all ${hasMultipleStages ? 'left-7 bg-accent-purple shadow-[0_0_8px_#a064ff]' : 'left-1 bg-[#2a2a35]'}`}></div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MapPin(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}
