"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { 
  Mail, MessageSquare, Clock, Send, 
  Users, Shield, History, Plus, 
  Settings, CheckCircle, AlertCircle,
  Terminal, Zap, Activity, ChevronRight
} from "lucide-react";

export default function CommunicationDashboardPage() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState("MESSAGING");

  const tabs = [
    { id: "MESSAGING", label: "Broadcast_Stream", icon: <Mail className="h-3.5 w-3.5" /> },
    { id: "DISCUSSION", label: "Collaborative_Mesh", icon: <MessageSquare className="h-3.5 w-3.5" /> },
    { id: "AUTOMATION", label: "Signal_Automation", icon: <Clock className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-8 border-b border-[#2a2a35]">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Terminal className="w-4 h-4 text-accent-cyan" />
            <h2 className="text-[11px] font-bold uppercase tracking-[0.3em] text-text-primary">Comm_Engagement_Nexus</h2>
          </div>
          <p className="text-[9px] font-mono text-text-tertiary uppercase tracking-widest">Protocol_v4.2 // Uplink_Channels</p>
        </div>
      </div>

      <div className="flex bg-black/40 p-1 rounded-sm border border-[#2a2a35] w-fit">
         {tabs.map((tab) => (
           <button
             key={tab.id}
             onClick={() => setActiveTab(tab.id)}
             className={`flex items-center gap-3 px-6 py-2 rounded-sm text-[9px] font-black uppercase tracking-widest transition-all ${
               activeTab === tab.id 
                 ? 'bg-accent-cyan text-black shadow-[0_0_10px_rgba(0,180,255,0.3)]' 
                 : 'text-text-tertiary hover:text-white hover:bg-white/5'
             }`}
           >
             {tab.icon}
             <span>{tab.label}</span>
           </button>
         ))}
      </div>

      <div className="grid grid-cols-1 gap-6">
         {activeTab === "MESSAGING" && (
            <div className="bg-[#11111a]/50 border border-[#2a2a35] rounded-sm overflow-hidden flex flex-col min-h-[600px] relative group">
               <div className="absolute top-0 left-0 w-1 h-12 bg-accent-cyan opacity-20 group-hover:opacity-100 transition-opacity"></div>
               
               <div className="p-6 border-b border-[#2a2a35] bg-black/40 flex justify-between items-center">
                  <div className="flex items-center gap-4">
                     <div className="p-2 border border-accent-cyan/20 bg-accent-cyan/5 text-accent-cyan rounded-sm">
                        <Send className="h-4 w-4" />
                     </div>
                     <div>
                        <h3 className="text-[11px] font-bold text-text-primary uppercase tracking-[0.2em]">Execute_Broadcast</h3>
                        <p className="text-[8px] text-text-tertiary font-mono uppercase tracking-widest">Multi_Channel_Transmission</p>
                     </div>
                  </div>
                  <button className="text-text-tertiary text-[9px] font-black uppercase tracking-widest flex items-center hover:text-accent-cyan transition-colors">
                     <History className="h-3.5 w-3.5 mr-2" /> Transmission_Logs
                  </button>
               </div>
               
               <div className="p-10 flex-1 space-y-10">
                  <div className="space-y-8">
                     <div className="space-y-4">
                        <label className="text-[9px] font-black text-text-tertiary uppercase tracking-[0.3em] ml-1">Target_Registry_Sector</label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                           {['All_Units', 'Kernel_Admins', 'Orators', 'High_Priority'].map(target => (
                             <button key={target} className="flex items-center justify-center gap-3 p-4 bg-black/40 border border-[#2a2a35] rounded-sm hover:border-accent-cyan/40 hover:bg-accent-cyan/5 transition-all group/target">
                                {target === 'Kernel_Admins' ? <Shield className="h-3.5 w-3.5 text-accent-orange" /> : <Users className="h-3.5 w-3.5 text-accent-cyan" />}
                                <span className="text-[9px] font-bold uppercase tracking-widest text-text-secondary group-hover/target:text-text-primary">{target}</span>
                             </button>
                           ))}
                        </div>
                     </div>
                     
                     <div className="space-y-2">
                        <label className="text-[9px] font-black text-text-tertiary uppercase tracking-[0.3em] ml-1">Transmission_Subject</label>
                        <input type="text" className="w-full bg-black border border-[#2a2a35] rounded-sm py-3 px-4 text-[11px] font-mono text-white focus:border-accent-cyan outline-none transition-all placeholder:text-[#1a1a25]" placeholder="ENTER_SUBJECT_LINE..." />
                     </div>
                     
                     <div className="space-y-2">
                        <label className="text-[9px] font-black text-text-tertiary uppercase tracking-[0.3em] ml-1">Core_Payload_Content</label>
                        <textarea rows={10} className="w-full bg-black border border-[#2a2a35] rounded-sm py-3 px-4 text-[11px] font-mono text-white focus:border-accent-cyan outline-none transition-all resize-none placeholder:text-[#1a1a25]" placeholder="INPUT_MESSAGE_DATA_STREAM..."></textarea>
                     </div>
                  </div>
                  
                  <div className="flex justify-end pt-4">
                     <button className="bg-accent-cyan text-black px-10 py-4 rounded-sm font-black text-[10px] uppercase tracking-[0.3em] flex items-center gap-4 hover:bg-white transition-all shadow-[0_0_30px_rgba(0,180,255,0.2)] active:scale-95">
                        <Send className="h-4 w-4" />
                        <span>Initialize_Transmission</span>
                     </button>
                  </div>
               </div>
            </div>
         )}

         {activeTab === "AUTOMATION" && (
            <div className="space-y-8">
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[
                    { title: "Registry_Verification", desc: "Automatic signal post-auth injection.", status: "ACTIVE", accent: "cyan", icon: <CheckCircle className="h-4 w-4" /> },
                    { title: "T_Minus_24_Alert", desc: "Operational reminder pulse at T-24h.", status: "PENDING", accent: "purple", icon: <Clock className="h-4 w-4" /> },
                    { title: "Uplink_Node_Redirect", desc: "Virtual mesh connection string.", status: "DISABLED", accent: "orange", icon: <AlertCircle className="h-4 w-4" /> },
                    { title: "Mission_Debrief", desc: "Post-operation data wrap signal.", status: "DRAFT", accent: "pink", icon: <Settings className="h-4 w-4" /> },
                  ].map((signal, i) => (
                    <div key={i} className="bg-[#11111a]/50 border border-[#2a2a35] p-8 rounded-sm hover:border-white/20 transition-all cursor-pointer group relative overflow-hidden">
                       <div className={`absolute top-0 left-0 w-1 h-8 bg-accent-${signal.accent} opacity-20 group-hover:opacity-100 transition-opacity`}></div>
                       
                       <div className="flex justify-between items-start mb-6">
                          <div className={`p-3 rounded-sm border border-accent-${signal.accent}/20 bg-accent-${signal.accent}/5 text-accent-${signal.accent}`}>
                             {signal.icon}
                          </div>
                          <span className={`text-[8px] font-black px-2 py-0.5 rounded-sm tracking-tighter ${
                             signal.status === 'ACTIVE' ? 'bg-green-500 text-black' : 
                             signal.status === 'DISABLED' ? 'bg-[#2a2a35] text-text-tertiary' :
                             'bg-accent-purple text-black'
                          }`}>
                             {signal.status}
                          </span>
                       </div>
                       <h4 className="text-[11px] font-bold text-text-primary uppercase tracking-widest mb-2">{signal.title}</h4>
                       <p className="text-[9px] text-text-tertiary font-mono leading-relaxed uppercase tracking-widest">{signal.desc}</p>
                    </div>
                  ))}
                  <button className="border border-dashed border-[#2a2a35] rounded-sm p-8 flex flex-col items-center justify-center bg-white/5 hover:border-accent-cyan/40 hover:bg-accent-cyan/5 transition-all group">
                     <Plus className="h-8 w-8 text-[#1a1a25] group-hover:text-accent-cyan mb-4 transition-colors" />
                     <span className="text-[9px] font-black text-text-tertiary uppercase tracking-[0.2em] group-hover:text-text-primary">Create_New_Signal</span>
                  </button>
               </div>
            </div>
         )}
         
         {activeTab === "DISCUSSION" && (
            <div className="bg-[#11111a]/50 border border-[#2a2a35] rounded-sm h-[600px] flex items-center justify-center text-center p-12 relative group overflow-hidden">
               <div className="absolute inset-0 bg-accent-cyan/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
               <div className="relative z-10 max-w-sm">
                  <div className="p-6 border border-[#2a2a35] bg-black rounded-full w-fit mx-auto mb-8 shadow-[0_0_20px_rgba(0,0,0,0.5)]">
                     <MessageSquare className="h-12 w-12 text-text-tertiary" />
                  </div>
                  <h3 className="text-sm font-bold text-text-primary uppercase tracking-[0.3em] mb-4">Collaborative_Mesh</h3>
                  <p className="text-[10px] text-text-tertiary font-mono uppercase tracking-widest leading-relaxed mb-10">Encrypted real-time communication channel for operational command and mission organizers.</p>
                  <button className="px-8 py-3 border border-accent-cyan text-accent-cyan text-[10px] font-black uppercase tracking-[0.3em] hover:bg-accent-cyan hover:text-black transition-all shadow-[0_0_15px_rgba(0,180,255,0.1)] rounded-sm">
                     Initialize_Mesh_Uplink
                  </button>
               </div>
            </div>
         )}
      </div>
    </div>
  );
}
