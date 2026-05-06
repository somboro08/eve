'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Trophy, FileText, ArrowRight, PlusCircle, LayoutDashboard, Zap, Activity, Terminal } from 'lucide-react';

interface RecruitmentDashboardProps {
  eventId: string;
}

interface RecentActivity {
  id: string;
  type: 'STAFF' | 'SPONSOR' | 'PROVIDER';
  name: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  date: Date;
}

export default function RecruitmentDashboard({ eventId }: RecruitmentDashboardProps) {
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const mockActivity: RecentActivity[] = [
      { id: '1', type: 'STAFF', name: 'John Doe', status: 'ACCEPTED', date: new Date() },
      { id: '2', type: 'SPONSOR', name: 'Tech Corp', status: 'PENDING', date: new Date() },
      { id: '3', type: 'PROVIDER', name: 'Sound & Light Co.', status: 'REJECTED', date: new Date() },
    ];
    setRecentActivity(mockActivity);
    setLoading(false);
  }, [eventId]);

  if (loading) {
    return (
      <div className="space-y-10 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           <div className="h-48 bg-[#11111a] border border-[#2a2a35] rounded-sm"></div>
           <div className="h-48 bg-[#11111a] border border-[#2a2a35] rounded-sm"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12 font-mono">
      {/* HUD Quick Actions Modules */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="border border-[#2a2a35] bg-[#11111a]/40 p-10 rounded-sm relative group overflow-hidden hover:border-accent-cyan/50 transition-all">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
             <Trophy size={120} />
          </div>
          <div className="relative z-10">
            <div className="w-12 h-12 border border-accent-cyan/30 bg-accent-cyan/5 text-accent-cyan rounded-sm flex items-center justify-center mb-8">
              <Trophy className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-thin text-text-primary mb-3 uppercase tracking-[0.2em]">Campaign_Matrix</h3>
            <p className="text-[10px] text-text-tertiary mb-10 leading-relaxed uppercase tracking-widest">Execute complex candidacy management, analyze testing metrics, and deploy final decisions.</p>
            <Link 
              href="/recruitment/campaigns"
              className="inline-flex items-center px-6 py-2 border border-accent-cyan text-accent-cyan rounded-sm text-[9px] font-black uppercase tracking-[0.3em] hover:bg-accent-cyan hover:text-black transition-all group/btn shadow-[0_0_15px_rgba(0,180,255,0.1)]"
            >
              Access_Campaign_Logs
              <ArrowRight className="w-3.5 h-3.5 ml-3 group-hover/btn:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        <div className="border border-[#2a2a35] bg-[#11111a]/40 p-10 rounded-sm relative group overflow-hidden hover:border-accent-purple/50 transition-all">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
             <Zap size={120} />
          </div>
          <div className="relative z-10">
            <div className="w-12 h-12 border border-accent-purple/30 bg-accent-purple/5 text-accent-purple rounded-sm flex items-center justify-center mb-8">
              <PlusCircle className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-thin text-text-primary mb-3 uppercase tracking-[0.2em]">Initialize_Node</h3>
            <p className="text-[10px] text-text-tertiary mb-10 leading-relaxed uppercase tracking-widest">Deploy a new acquisition call with advanced logic forms or timed evaluation sequences.</p>
            <Link 
              href="/recruitment/campaigns/new"
              className="inline-flex items-center px-6 py-2 border border-accent-purple text-accent-purple rounded-sm text-[9px] font-black uppercase tracking-[0.3em] hover:bg-accent-purple hover:text-black transition-all group/btn shadow-[0_0_15px_rgba(160,100,255,0.1)]"
            >
              Start_Sequence
              <Zap className="w-3.5 h-3.5 ml-3 group-hover/btn:scale-110 transition-transform" />
            </Link>
          </div>
        </div>
      </div>

      {/* Terminal Activity Feed */}
      <div className="space-y-8">
        <div className="flex items-center gap-4 border-b border-[#2a2a35] pb-6">
          <div className="p-2 border border-[#2a2a35] rounded-sm bg-black/40">
             <Activity className="w-4 h-4 text-accent-orange" />
          </div>
          <h2 className="text-[11px] font-black text-text-primary uppercase tracking-[0.3em]">
            Realtime_Signal_Feed <span className="text-text-tertiary font-thin opacity-50 ml-2">// direct_requests</span>
          </h2>
        </div>

        <div className="border border-[#2a2a35] bg-[#0a0a0f] rounded-sm overflow-hidden">
          {recentActivity.length === 0 ? (
            <div className="p-12 text-center text-text-tertiary italic text-[10px] uppercase tracking-widest bg-[#11111a]/20">
               Awaiting_Incoming_Packets...
            </div>
          ) : (
            <div className="divide-y divide-[#2a2a35]">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="p-6 flex items-center justify-between hover:bg-white/[0.02] transition-colors group">
                  <div className="flex items-center gap-6">
                    <div className="w-1.5 h-1.5 bg-[#2a2a35] rounded-full group-hover:bg-accent-cyan transition-colors"></div>
                    <div>
                      <p className="text-[11px] font-bold text-text-primary uppercase tracking-widest mb-1">{activity.name}</p>
                      <div className="flex items-center gap-4">
                         <span className="text-[8px] font-mono text-text-tertiary uppercase tracking-widest">Type: {activity.type}</span>
                         <div className="w-1 h-1 bg-[#2a2a35] rounded-full"></div>
                         <span className="text-[8px] font-mono text-text-tertiary uppercase tracking-widest">Stamp: {new Date(activity.date).toLocaleTimeString()}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className={`px-3 py-1 border rounded-sm text-[8px] font-black uppercase tracking-[0.2em] shadow-sm ${
                    activity.status === 'ACCEPTED'
                      ? 'border-accent-cyan/30 text-accent-cyan bg-accent-cyan/5'
                      : activity.status === 'REJECTED'
                      ? 'border-accent-pink/30 text-accent-pink bg-accent-pink/5'
                      : 'border-accent-orange/30 text-accent-orange bg-accent-orange/5'
                  }`}>
                    {activity.status}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="flex justify-center pt-4">
           <div className="text-[8px] font-mono text-text-tertiary uppercase tracking-[0.4em] animate-pulse">
              End_Of_Transmission // Sector_07_Registry
           </div>
        </div>
      </div>
    </div>
  );
}
