"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  Mail, 
  MessageSquare, 
  Bell, 
  Plus, 
  Search, 
  History, 
  Settings2, 
  ChevronRight,
  Send,
  Eye,
  Trash2,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  Copy
} from "lucide-react";
import { getProgramById, getProgramMessages } from "../../actions";

export default function ProgramCommunicationPage() {
  const { id } = useParams();
  const router = useRouter();
  const [program, setProgram] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"center" | "templates" | "notifications">("center");

  useEffect(() => {
    async function loadData() {
      try {
        const [progData, msgData] = await Promise.all([
          getProgramById(id as string),
          getProgramMessages(id as string)
        ]);
        setProgram(progData);
        setMessages(msgData);
      } catch (error) {
        console.error("Failed to load communication data:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [id]);

  if (isLoading) return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <ArrowLeft className="w-5 h-5 text-gray-500" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-900">{program.title}</h1>
              <p className="text-sm text-gray-500">Centre de communication</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100">
              <Plus className="w-4 h-4" />
              Nouveau message
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-8 py-2">
            {[
              { id: "center", label: "Historique des échanges", icon: History },
              { id: "templates", label: "Modèles d'emails", icon: FileText },
              { id: "notifications", label: "Notifications auto.", icon: Bell },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 py-4 px-2 border-b-2 transition-all font-bold text-sm whitespace-nowrap ${
                  activeTab === tab.id 
                    ? "border-blue-600 text-blue-600" 
                    : "border-transparent text-gray-500 hover:text-gray-900"
                }`}
              >
                <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? "text-blue-600" : "text-gray-400"}`} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-10">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          {/* Tab: Message Center */}
          {activeTab === "center" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Rechercher dans l'historique..."
                    className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <select className="px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium outline-none">
                    <option>Tous les types</option>
                    <option>Emails</option>
                    <option>Système</option>
                  </select>
                </div>
              </div>

              <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
                {messages.length > 0 ? (
                  <div className="divide-y divide-gray-100">
                    {messages.map((msg) => (
                      <div key={msg.id} className="p-6 hover:bg-gray-50 transition-colors group">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-4">
                            <div className={`p-3 rounded-2xl ${msg.status === 'SENT' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                              {msg.status === 'SENT' ? <CheckCircle2 className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
                            </div>
                            <div>
                              <h4 className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{msg.subject}</h4>
                              <p className="text-sm text-gray-500 mt-1 flex items-center gap-2">
                                <span className="font-medium text-gray-700">À: {msg.recipientEmail}</span>
                                <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(msg.createdAt).toLocaleString()}</span>
                              </p>
                              <div className="mt-4 text-sm text-gray-600 line-clamp-2 italic border-l-2 border-gray-200 pl-4" dangerouslySetInnerHTML={{ __html: msg.content }}></div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" title="Voir l'email">
                              <Eye className="w-5 h-5" />
                            </button>
                            <button className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all">
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-20 text-center">
                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 mx-auto mb-4">
                      <History className="w-8 h-8" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">Aucun message envoyé</h3>
                    <p className="text-gray-500 text-sm mb-6">L'historique des communications s'affichera ici.</p>
                    <button className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-100">
                      Envoyer votre premier email
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab: Templates */}
          {activeTab === "templates" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { title: "Confirmation de réception", trigger: "Automatique à la soumission", icon: CheckCircle2, color: "bg-green-50 text-green-600" },
                  { title: "Convocation à l'entretien", trigger: "Manuel par l'évaluateur", icon: Mail, color: "bg-blue-50 text-blue-600" },
                  { title: "Admission au programme", trigger: "Manuel / Automatique", icon: Award, color: "bg-purple-50 text-purple-600" },
                  { title: "Refus de candidature", trigger: "Manuel", icon: XCircle, color: "bg-red-50 text-red-600" },
                ].map((template, i) => (
                  <div key={i} className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all group">
                    <div className="flex items-start justify-between mb-6">
                      <div className={`p-3 rounded-2xl ${template.color}`}>
                        <template.icon className="w-6 h-6" />
                      </div>
                      <div className="flex items-center gap-1">
                        <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors"><Copy className="w-4 h-4" /></button>
                        <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors"><Settings2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                    <h4 className="text-lg font-bold text-gray-900 mb-1">{template.title}</h4>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-6 flex items-center gap-2">
                      <Clock className="w-3 h-3" /> {template.trigger}
                    </p>
                    <button className="w-full py-3 bg-gray-50 text-gray-600 rounded-xl text-sm font-bold group-hover:bg-blue-600 group-hover:text-white transition-all flex items-center justify-center gap-2">
                      <FileText className="w-4 h-4" />
                      Modifier le modèle
                    </button>
                  </div>
                ))}
              </div>
              <button className="w-full py-6 border-2 border-dashed border-gray-200 rounded-3xl text-gray-400 hover:text-blue-600 hover:border-blue-400 hover:bg-blue-50 transition-all flex flex-col items-center justify-center gap-2">
                <Plus className="w-6 h-6" />
                <span className="font-bold">Créer un nouveau modèle d'email</span>
              </button>
            </div>
          )}

          {/* Tab: Notifications */}
          {activeTab === "notifications" && (
            <div className="space-y-8">
              <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
                  <h3 className="font-bold text-gray-900">Automatisation des alertes</h3>
                </div>
                <div className="divide-y divide-gray-100">
                  {[
                    { label: "Accusé de réception immédiat", desc: "Envoyer un email dès que le candidat valide sa soumission", active: true },
                    { label: "Rappel de candidature incomplète", desc: "Relancer les brouillons 48h avant la clôture", active: false },
                    { label: "Alerte nouvelle candidature", desc: "Notifier l'organisateur pour chaque nouveau dossier", active: true },
                    { label: "Notification de résultat", desc: "Envoyer l'email automatique lors du passage au statut final", active: true },
                  ].map((notif, i) => (
                    <div key={i} className="p-6 flex items-center justify-between hover:bg-gray-50 transition-colors">
                      <div className="flex-1 pr-8">
                        <div className="font-bold text-gray-900 mb-1">{notif.label}</div>
                        <p className="text-sm text-gray-500">{notif.desc}</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={notif.active} onChange={() => {}} />
                        <div className="w-12 h-7 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6 bg-blue-50 rounded-3xl flex gap-4 border border-blue-100">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-blue-600 shadow-sm flex-shrink-0">
                  <Settings2 className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-blue-900 mb-1">Variables dynamiques</h4>
                  <p className="text-blue-700 text-sm mb-4">
                    Utilisez des balises pour personnaliser vos messages avec les données des candidats.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {["{{nom}}", "{{prenom}}", "{{nom_programme}}", "{{score_total}}", "{{statut_actuel}}"].map(tag => (
                      <span key={tag} className="px-3 py-1 bg-white text-blue-600 rounded-lg text-xs font-bold border border-blue-200 cursor-copy hover:bg-blue-100 transition-colors">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

// Mock components used in templates tab icons
function Award(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>
  );
}

function XCircle(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
  );
}
