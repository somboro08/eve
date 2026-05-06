'use client';

import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, Users, Building2, Wrench, Clock, Zap, Cpu } from 'lucide-react';

interface RecruitmentStatsProps {
  eventId: string;
  eventDate: Date;
}

interface StatsData {
  totalStaff: number;
  totalSponsors: number;
  totalProviders: number;
  pendingRequests: number;
  acceptedRequests: number;
  rejectedRequests: number;
  monthlyApplications: Array<{ month: string; applications: number }>;
}

export default function RecruitmentStats({ eventId, eventDate }: RecruitmentStatsProps) {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await fetch(`/api/events/${eventId}/recruitment/stats`);
        const data = await response.json();
        setStats(data);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, [eventId]);

  if (loading) {
    return (
      <div className="space-y-10 font-mono">
        <div className="animate-pulse flex items-center gap-4">
          <div className="w-10 h-10 bg-[#2a2a35] rounded-sm"></div>
          <div className="h-4 bg-[#2a2a35] rounded w-1/4"></div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-[#11111a] border border-[#2a2a35] rounded-sm animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-12 font-mono">
      <div className="flex items-center justify-between border-b border-[#2a2a35] pb-6">
         <div className="flex items-center gap-4">
            <div className="p-2 border border-accent-purple/30 rounded-sm bg-accent-purple/5">
               <Activity className="w-4 h-4 text-accent-purple" />
            </div>
            <h2 className="text-[11px] font-black text-text-primary uppercase tracking-[0.3em]">
              Recruitment_Analytics_Telemetry
            </h2>
         </div>
         <div className="flex items-center gap-2">
            <span className="text-[8px] text-text-tertiary uppercase tracking-widest font-bold">Protocol: active</span>
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full shadow-[0_0_8px_#22c55e]"></div>
         </div>
      </div>
      
      {/* HUD Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { label: "Deployed_Staff", value: stats.totalStaff, icon: Users, color: "text-accent-purple", border: "border-accent-purple/20" },
          { label: "Mission_Patrons", value: stats.totalSponsors, icon: Building2, color: "text-accent-cyan", border: "border-accent-cyan/20" },
          { label: "Asset_Providers", value: stats.totalProviders, icon: Wrench, color: "text-accent-orange", border: "border-accent-orange/20" },
          { label: "Buffer_Signals", value: stats.pendingRequests, icon: Clock, color: "text-accent-pink", border: "border-accent-pink/20" },
        ].map((item, i) => (
          <div key={i} className={`p-6 border border-[#2a2a35] bg-black/40 rounded-sm relative group hover:border-text-tertiary transition-all`}>
            <div className={`absolute top-0 left-0 w-4 h-[1px] bg-current ${item.color}`}></div>
            <div className="flex items-center justify-between mb-6">
               <item.icon className={`w-4 h-4 ${item.color}`} />
               <span className="text-[8px] text-text-tertiary font-bold tracking-widest">MODULE_0{i+1}</span>
            </div>
            <div className="text-2xl font-thin text-text-primary mb-1 tracking-tighter">{item.value}</div>
            <div className="text-[8px] text-text-tertiary font-black uppercase tracking-widest">{item.label}</div>
          </div>
        ))}
      </div>

      {/* Visual Data Stream Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Main Chart Module */}
        <div className="lg:col-span-2 border border-[#2a2a35] bg-[#11111a]/30 p-8 rounded-sm relative group">
          <div className="flex items-center justify-between mb-10">
             <div className="flex items-center gap-3">
                <Cpu className="w-3.5 h-3.5 text-accent-cyan" />
                <h3 className="text-[10px] font-bold text-text-secondary uppercase tracking-[0.2em]">
                  Temporal_Signal_Volume
                </h3>
             </div>
             <div className="px-2 py-0.5 border border-[#2a2a35] text-[7px] text-text-tertiary uppercase rounded-sm">Frequency: Realtime</div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.monthlyApplications}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a35" vertical={false} />
                <XAxis 
                  dataKey="month" 
                  stroke="#606070" 
                  fontSize={8} 
                  tickLine={false} 
                  axisLine={false} 
                  tickFormatter={(val) => val.toUpperCase()}
                />
                <YAxis stroke="#606070" fontSize={8} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0a0a0f', borderColor: '#2a2a35', borderRadius: '2px', fontSize: '9px', fontFamily: 'monospace' }}
                  itemStyle={{ color: '#00b4ff' }}
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                />
                <Bar 
                  dataKey="applications" 
                  fill="#00b4ff" 
                  radius={[1, 1, 0, 0]} 
                  barSize={30}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Signal Status Module */}
        <div className="border border-[#2a2a35] bg-[#11111a]/30 p-8 rounded-sm relative">
          <div className="flex items-center gap-3 mb-10 border-b border-[#2a2a35] pb-4">
             <Zap className="w-3.5 h-3.5 text-accent-orange" />
             <h3 className="text-[10px] font-bold text-text-secondary uppercase tracking-[0.2em]">
               Signal_Processing_State
             </h3>
          </div>
          <div className="space-y-8">
            {[
              { label: "Awaiting_Action", value: stats.pendingRequests, color: "bg-accent-orange", shadow: "shadow-[0_0_8px_#ff8c00]", textColor: "text-accent-orange" },
              { label: "Access_Granted", value: stats.acceptedRequests, color: "bg-accent-cyan", shadow: "shadow-[0_0_8px_#00b4ff]", textColor: "text-accent-cyan" },
              { label: "Signals_Rejected", value: stats.rejectedRequests, color: "bg-accent-pink", shadow: "shadow-[0_0_8px_#ff46aa]", textColor: "text-accent-pink" },
            ].map((state, i) => (
              <div key={i} className="space-y-3">
                <div className="flex justify-between items-end">
                  <span className="text-[9px] font-black text-text-tertiary uppercase tracking-widest">{state.label}</span>
                  <span className={`text-sm font-thin ${state.textColor}`}>{state.value}</span>
                </div>
                <div className="h-[2px] w-full bg-[#2a2a35] rounded-full overflow-hidden">
                   <div 
                     className={`h-full ${state.color} ${state.shadow} transition-all duration-1000`} 
                     style={{ width: `${stats.pendingRequests + stats.acceptedRequests + stats.rejectedRequests > 0 ? (state.value / (stats.pendingRequests + stats.acceptedRequests + stats.rejectedRequests)) * 100 : 0}%` }}
                   />
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-12 pt-6 border-t border-[#2a2a35] opacity-30">
             <p className="text-[7px] text-text-tertiary font-mono uppercase tracking-[0.2em] leading-relaxed">
               System_Diagnostic: Status_Nominal // Core_Sync_Complete
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}
