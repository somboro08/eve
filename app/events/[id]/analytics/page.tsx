"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Users, Ticket, DollarSign, BarChart3, ArrowLeft, Activity, Terminal, Zap, Shield, ChevronRight, Cpu } from "lucide-react";

interface EventAnalytics {
  totalParticipants: number;
  ticketsSold: number;
  totalRevenue: number;
}

export default function EventAnalyticsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [analytics, setAnalytics] = useState<EventAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/events/${id}/analytics`);
      if (!response.ok) throw new Error("DATA_ACQUISITION_FAILURE");
      const data: EventAnalytics = await response.json();
      setAnalytics(data);
    } catch (err: any) {
      setError(err.message || "SYSTEM_ERROR: ANALYTICS_MODULE_OFFLINE");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchAnalytics();
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex flex-col items-center justify-center font-mono">
        <div className="w-12 h-1 bg-[#2a2a35] mb-4 relative overflow-hidden">
          <div className="absolute inset-0 bg-accent-purple animate-pulse"></div>
        </div>
        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-accent-purple">Intercepting_Data_Stream...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#e8e8f0] font-mono selection:bg-accent-purple/30 flex flex-col">
      {/* HUD Header */}
      <header className="sticky top-0 z-40 bg-[#0a0a0f]/80 backdrop-blur-xl border-b border-[#2a2a35] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button onClick={() => router.back()} className="p-2 border border-transparent hover:border-[#2a2a35] rounded-sm text-text-tertiary hover:text-white transition-all">
              <ArrowLeft size={18} />
            </button>
            <div className="flex items-center gap-4">
              <div className="p-2 border border-accent-purple/30 rounded-sm bg-accent-purple/5">
                <Activity className="w-4 h-4 text-accent-purple" />
              </div>
              <div>
                <h1 className="text-[11px] font-black uppercase tracking-[0.3em] text-text-primary">Tactical_Telemetry</h1>
                <p className="text-[8px] text-text-tertiary uppercase tracking-widest">Event_ID: {id?.toString().slice(0, 8)} // Sector_Analytics</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 px-3 py-1 border border-[#2a2a35] bg-[#11111a] rounded-sm">
                <div className="w-1.5 h-1.5 bg-accent-cyan rounded-full animate-pulse shadow-[0_0_8px_#00b4ff]"></div>
                <span className="text-[8px] font-bold text-text-tertiary uppercase tracking-widest">Link_Established</span>
             </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-16">
        {error && (
          <div className="mb-12 p-6 border border-accent-pink/30 bg-accent-pink/5 rounded-sm flex items-center gap-6">
            <Shield className="w-6 h-6 text-accent-pink" />
            <div>
               <h3 className="text-[11px] font-black uppercase tracking-widest text-accent-pink mb-1">Access_Denied</h3>
               <p className="text-[10px] text-accent-pink/70 uppercase tracking-widest">{error}</p>
            </div>
          </div>
        )}

        {analytics ? (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Core Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { label: "Unit_Deployment_Count", value: analytics.totalParticipants, icon: Users, color: "text-accent-cyan", border: "border-accent-cyan/30" },
                { label: "Access_Credits_Sold", value: analytics.ticketsSold, icon: Ticket, color: "text-accent-purple", border: "border-accent-purple/30" },
                { label: "Net_Asset_Revenue", value: `${analytics.totalRevenue.toFixed(2)}_CR`, icon: DollarSign, color: "text-accent-orange", border: "border-accent-orange/30" },
              ].map((stat, i) => (
                <div key={i} className="group p-8 border border-[#2a2a35] bg-[#11111a]/40 rounded-sm relative overflow-hidden hover:border-text-primary transition-all">
                  <div className="absolute top-0 right-0 p-4 opacity-5">
                    <stat.icon size={60} />
                  </div>
                  <div className={`p-2 border border-[#2a2a35] rounded-sm w-fit mb-8 bg-black/20 ${stat.color}`}>
                    <stat.icon size={16} />
                  </div>
                  <div className="text-[9px] font-bold text-text-tertiary uppercase tracking-[0.3em] mb-2">{stat.label}</div>
                  <div className="text-3xl font-thin text-text-primary tracking-tighter uppercase">{stat.value}</div>
                  <div className="mt-6 h-[1px] w-full bg-[#2a2a35] relative">
                     <div className={`absolute top-0 left-0 h-full w-2/3 bg-current shadow-[0_0_8px_currentColor] ${stat.color}`}></div>
                  </div>
                </div>
              ))}
            </div>

            {/* Tactical Visualization Modules (Placeholders for charts) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
               <div className="border border-[#2a2a35] rounded-sm bg-[#11111a]/30 p-10 relative group">
                  <div className="flex items-center justify-between mb-10">
                     <div className="flex items-center gap-3">
                        <BarChart3 className="w-4 h-4 text-accent-cyan" />
                        <h3 className="text-[10px] font-black uppercase tracking-[0.3em]">Traffic_Flux_Analysis</h3>
                     </div>
                     <span className="text-[8px] font-mono text-text-tertiary">FREQ: 2.4GHZ</span>
                  </div>
                  <div className="h-64 border border-dashed border-[#2a2a35] flex flex-col items-center justify-center gap-4 text-text-tertiary">
                     <Zap className="w-8 h-8 opacity-10" />
                     <p className="text-[9px] uppercase tracking-widest font-bold">Visual_Engine_Initializing...</p>
                  </div>
               </div>

               <div className="border border-[#2a2a35] rounded-sm bg-[#11111a]/30 p-10 relative group">
                  <div className="flex items-center justify-between mb-10">
                     <div className="flex items-center gap-3">
                        <Activity className="w-4 h-4 text-accent-purple" />
                        <h3 className="text-[10px] font-black uppercase tracking-[0.3em]">Engagement_Vectors</h3>
                     </div>
                     <span className="text-[8px] font-mono text-text-tertiary">STATUS: CALCULATING</span>
                  </div>
                  <div className="h-64 border border-dashed border-[#2a2a35] flex flex-col items-center justify-center gap-4 text-text-tertiary">
                     <Cpu className="w-8 h-8 opacity-10" />
                     <p className="text-[9px] uppercase tracking-widest font-bold">Awaiting_Packet_Consolidation...</p>
                  </div>
               </div>
            </div>
          </div>
        ) : (
          <div className="py-40 text-center border border-dashed border-[#2a2a35] rounded-sm bg-[#11111a]/20">
            <Terminal className="w-12 h-12 mx-auto mb-8 text-text-tertiary opacity-20" />
            <p className="text-[10px] font-bold text-text-tertiary uppercase tracking-[0.5em]">No_Data_Buffer_Available // System_Standby</p>
          </div>
        )}
      </main>

      {/* Visual HUD Decoration */}
      <div className="fixed bottom-10 right-10 flex flex-col items-end gap-2 opacity-20 pointer-events-none">
        <div className="text-[8px] font-mono tracking-widest uppercase">Encryption_Level: AES-256</div>
        <div className="flex gap-1">
          <div className="w-1 h-4 bg-accent-purple"></div>
          <div className="w-1 h-4 bg-accent-purple/50"></div>
          <div className="w-1 h-4 bg-[#2a2a35]"></div>
        </div>
      </div>
    </div>
  );
}
