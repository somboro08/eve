"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { 
  Mail, MessageSquare, Clock, Send, 
  Users, Shield, History, Plus, 
  Settings, CheckCircle, AlertCircle,
  Zap, Activity, ChevronRight
} from "lucide-react";

export default function CommunicationDashboardPage() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState("MESSAGING");

  const tabs = [
    { id: "MESSAGING", label: "Messages", icon: <Mail className="h-3.5 w-3.5" /> },
    { id: "DISCUSSION", label: "Échanges", icon: <MessageSquare className="h-3.5 w-3.5" /> },
    { id: "AUTOMATION", label: "Automatisations", icon: <Clock className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-8 border-b border-border-tertiary">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <MessageSquare className="w-4 h-4 text-c-purple-600" />
            <h2 className="text-[13px] font-bold text-text-primary">Communication avec les participants</h2>
          </div>
          <p className="text-[12px] font-sans text-text-tertiary ">Envoyez des informations et gérez les échanges liés à votre événement.</p>
        </div>
      </div>

      <div className="flex bg-background-secondary p-1 rounded-lg border border-border-tertiary w-fit">
         {tabs.map((tab) => (
           <button
             key={tab.id}
             onClick={() => setActiveTab(tab.id)}
             className={`flex items-center gap-3 px-6 py-2 rounded-lg text-[12px] font-bold transition-all ${
               activeTab === tab.id 
                 ? 'bg-c-purple-600 text-white'
                 : 'text-text-tertiary hover:text-text-primary hover:bg-c-purple-800/5'
             }`}
           >
             {tab.icon}
             <span>{tab.label}</span>
           </button>
         ))}
      </div>

      <div className="grid grid-cols-1 gap-6">
         {activeTab === "MESSAGING" && (
            <div className="bg-background-primary border border-border-tertiary rounded-lg overflow-hidden flex flex-col min-h-[600px] relative group">
               <div className="absolute top-0 left-0 w-1 h-12 bg-c-purple-600 opacity-20 group-hover:opacity-100 transition-opacity"></div>
               
               <div className="p-6 border-b border-border-tertiary bg-background-secondary flex justify-between items-center">
                  <div className="flex items-center gap-4">
                     <div className="p-2 border border-c-purple-600/20 bg-c-purple-600/5 text-c-purple-600 rounded-lg">
                        <Send className="h-4 w-4" />
                     </div>
                     <div>
                        <h3 className="text-[13px] font-bold text-text-primary ">Envoyer un message</h3>
                        <p className="text-[11px] text-text-tertiary font-sans ">Rédigez un message à destination des participants.</p>
                     </div>
                  </div>
                  <button className="text-text-tertiary text-[12px] font-bold flex items-center hover:text-c-purple-600 transition-colors">
                     <History className="h-3.5 w-3.5 mr-2" /> Historique des envois
                  </button>
               </div>
               
               <div className="p-10 flex-1 space-y-10">
                  <div className="space-y-8">
                     <div className="space-y-4">
                        <label className="text-[12px] font-bold text-text-tertiary ml-1">Destinataires</label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                           {['Tous les participants', 'Administrateurs', 'Intervenants', 'Participants prioritaires'].map(target => (
                             <button key={target} className="flex items-center justify-center gap-3 p-4 bg-background-secondary border border-border-tertiary rounded-lg hover:border-c-purple-600/40 hover:bg-c-purple-600/5 transition-all group/target">
                                {target === 'Administrateurs' ? <Shield className="h-3.5 w-3.5 text-accent-orange" /> : <Users className="h-3.5 w-3.5 text-c-purple-600" />}
                                <span className="text-[12px] font-bold text-text-secondary group-hover/target:text-text-primary">{target}</span>
                             </button>
                           ))}
                        </div>
                     </div>
                     
                     <div className="space-y-2">
                        <label className="text-[12px] font-bold text-text-tertiary ml-1">Objet du message</label>
                        <input type="text" className="w-full bg-background-secondary border border-border-tertiary rounded-lg py-3 px-4 text-[13px] font-sans text-text-primary focus:border-c-purple-600 outline-none transition-all placeholder:text-text-tertiary" placeholder="Saisir l’objet du message" />
                     </div>
                     
                     <div className="space-y-2">
                        <label className="text-[12px] font-bold text-text-tertiary ml-1">Contenu du message</label>
                        <textarea rows={10} className="w-full bg-background-secondary border border-border-tertiary rounded-lg py-3 px-4 text-[13px] font-sans text-text-primary focus:border-c-purple-600 outline-none transition-all resize-none placeholder:text-text-tertiary" placeholder="Écrire votre message"></textarea>
                     </div>
                  </div>
                  
                  <div className="flex justify-end pt-4">
                     <button className="bg-c-purple-600 text-white px-10 py-4 rounded-lg font-bold text-[12px] flex items-center gap-4 hover:bg-c-purple-800 transition-all  active:scale-95">
                        <Send className="h-4 w-4" />
                        <span>Envoyer le message</span>
                     </button>
                  </div>
               </div>
            </div>
         )}

         {activeTab === "AUTOMATION" && (
            <div className="space-y-8">
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[
                    { title: "Confirmation d’inscription", desc: "Message automatique après inscription.", status: "ACTIVE", accent: "cyan", icon: <CheckCircle className="h-4 w-4" /> },
                    { title: "Rappel avant l’événement", desc: "Rappel envoyé 24 heures avant le début.", status: "PENDING", accent: "purple", icon: <Clock className="h-4 w-4" /> },
                    { title: "Lien de redirection", desc: "Définissez la page vers laquelle rediriger les participants.", status: "DISABLED", accent: "orange", icon: <AlertCircle className="h-4 w-4" /> },
                    { title: "Message de suivi", desc: "Message à envoyer après l’événement.", status: "DRAFT", accent: "pink", icon: <Settings className="h-4 w-4" /> },
                  ].map((signal, i) => (
                    <div key={i} className="bg-background-primary border border-border-tertiary p-8 rounded-lg hover:border-border-secondary/20 transition-all cursor-pointer group relative overflow-hidden">
                       <div className={`absolute top-0 left-0 w-1 h-8 bg-accent-${signal.accent} opacity-20 group-hover:opacity-100 transition-opacity`}></div>
                       
                       <div className="flex justify-between items-start mb-6">
                          <div className={`p-3 rounded-lg border border-accent-${signal.accent}/20 bg-accent-${signal.accent}/5 text-accent-${signal.accent}`}>
                             {signal.icon}
                          </div>
                          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-lg tracking-tighter ${
                             signal.status === 'ACTIVE' ? 'bg-green-500 text-black' : 
                             signal.status === 'DISABLED' ? 'bg-background-secondary text-text-tertiary' :
                             'bg-accent-purple text-black'
                          }`}>
                             {signal.status === 'ACTIVE' ? 'Actif' : signal.status === 'PENDING' ? 'En attente' : signal.status === 'DISABLED' ? 'Désactivé' : 'Brouillon'}
                          </span>
                       </div>
                       <h4 className="text-[13px] font-bold text-text-primary mb-2">{signal.title}</h4>
                       <p className="text-[12px] text-text-tertiary font-sans leading-relaxed ">{signal.desc}</p>
                    </div>
                  ))}
                  <button className="border border-dashed border-border-tertiary rounded-lg p-8 flex flex-col items-center justify-center bg-background-secondary hover:border-c-purple-600/40 hover:bg-c-purple-600/5 transition-all group">
                     <Plus className="h-8 w-8 text-text-tertiary group-hover:text-c-purple-600 mb-4 transition-colors" />
                     <span className="text-[12px] font-bold text-text-tertiary group-hover:text-text-primary">Créer une automatisation</span>
                  </button>
               </div>
            </div>
         )}
         
         {activeTab === "DISCUSSION" && (
            <div className="bg-background-primary border border-border-tertiary rounded-lg h-[600px] flex items-center justify-center text-center p-12 relative group overflow-hidden">
               <div className="absolute inset-0 bg-c-purple-600/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
               <div className="relative z-10 max-w-sm">
                  <div className="p-6 border border-border-tertiary bg-background-secondary rounded-full w-fit mx-auto mb-8 ">
                     <MessageSquare className="h-12 w-12 text-text-tertiary" />
                  </div>
                  <h3 className="text-sm font-bold text-text-primary mb-4">Échanges</h3>
                  <p className="text-[12px] text-text-tertiary font-sans leading-relaxed mb-10">Un espace pour échanger avec les participants et l’équipe d’organisation.</p>
                  <button className="px-8 py-3 border border-c-purple-600 text-c-purple-600 text-[12px] font-bold hover:bg-c-purple-600 hover:text-black transition-all  rounded-lg">
                     Ouvrir les échanges
                  </button>
               </div>
            </div>
         )}
      </div>
    </div>
  );
}
