"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  CheckCircle2, 
  Trophy, 
  Users, 
  Mail, 
  Download, 
  FileBadge, 
  History,
  AlertTriangle,
  ChevronRight,
  ShieldCheck,
  Archive,
  Star
} from "lucide-react";
import { getProgramById, getProgramWinners, closeProgram } from "../../actions";

export default function ProgramClosePage() {
  const { id } = useParams();
  const router = useRouter();
  const [program, setProgram] = useState<any>(null);
  const [winners, setWinners] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [progData, winnersData] = await Promise.all([
          getProgramById(id as string),
          getProgramWinners(id as string)
        ]);
        setProgram(progData);
        setWinners(winnersData);
      } catch (error) {
        console.error("Failed to load closure data:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [id]);

  const handleCloseProgram = async () => {
    if (!confirm("Êtes-vous sûr de vouloir clôturer définitivement ce programme ? Cette action gèlera les nouvelles soumissions.")) return;
    setIsClosing(true);
    try {
      await closeProgram(id as string);
      setProgram({ ...program, status: "CLOSED" });
      alert("Le programme a été clôturé avec succès.");
    } catch (error) {
      console.error("Failed to close program:", error);
    } finally {
      setIsClosing(false);
    }
  };

  if (isLoading) return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );

  const checklist = [
    { label: "Vérification des évaluations", desc: "Toutes les candidatures ont été notées.", done: true },
    { label: "Sélection des lauréats", desc: `${winners.length} candidats ont été acceptés.`, done: winners.length > 0 },
    { label: "Communication finale", desc: "Email de résultats prêt à être envoyé.", done: false },
    { label: "Génération des rapports", desc: "Le rapport de synthèse est disponible.", done: true },
  ];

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
              <p className="text-sm text-gray-500">Clôture et suivi post-programme</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {program.status !== "CLOSED" ? (
              <button 
                onClick={handleCloseProgram}
                disabled={isClosing}
                className="flex items-center gap-2 px-6 py-2.5 bg-red-600 text-white rounded-xl text-sm font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-100 disabled:opacity-50"
              >
                <Archive className="w-4 h-4" />
                {isClosing ? "Clôture en cours..." : "Clôturer le programme"}
              </button>
            ) : (
              <span className="px-4 py-2 bg-gray-100 text-gray-600 rounded-xl text-sm font-bold flex items-center gap-2 border border-gray-200">
                <ShieldCheck className="w-4 h-4 text-green-600" />
                Programme Clôturé
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Checklist & Summary */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Status Alert */}
            {program.status !== "CLOSED" && (
              <div className="bg-orange-50 border border-orange-200 rounded-3xl p-6 flex gap-4">
                <div className="p-3 bg-orange-100 text-orange-600 rounded-2xl h-fit">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-orange-900">Le programme est toujours actif</h3>
                  <p className="text-orange-700 text-sm mt-1">
                    Assurez-vous d'avoir traité toutes les candidatures et informé les participants avant de procéder à la clôture définitive.
                  </p>
                </div>
              </div>
            )}

            {/* Checklist */}
            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-100 bg-gray-50">
                <h3 className="font-bold text-gray-900">Checklist de clôture</h3>
              </div>
              <div className="p-6 space-y-4">
                {checklist.map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-4 rounded-2xl border border-gray-50 bg-gray-50/30">
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-full ${item.done ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-400"}`}>
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <div>
                        <div className={`text-sm font-bold ${item.done ? "text-gray-900" : "text-gray-500"}`}>{item.label}</div>
                        <p className="text-xs text-gray-400">{item.desc}</p>
                      </div>
                    </div>
                    {item.done && <span className="text-[10px] font-black text-green-600 uppercase tracking-widest">Validé</span>}
                  </div>
                ))}
              </div>
            </div>

            {/* Winners Section */}
            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-500" />
                  Liste des lauréats / Admis
                </h3>
                <button className="text-sm font-bold text-blue-600 hover:underline">Voir tout</button>
              </div>
              <div className="p-0">
                {winners.length > 0 ? (
                  <div className="divide-y divide-gray-100">
                    {winners.map((winner) => (
                      <div key={winner.id} className="p-6 flex items-center justify-between hover:bg-gray-50 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold border border-blue-100 overflow-hidden">
                            {winner.user?.image ? <img src={winner.user.image} alt="" className="w-full h-full object-cover" /> : winner.user?.name?.[0]}
                          </div>
                          <div>
                            <div className="font-bold text-gray-900">{winner.user?.name || "Anonyme"}</div>
                            <div className="text-xs text-gray-500">{winner.user?.email}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right hidden md:block">
                            <div className="text-xs font-bold text-gray-400 uppercase">Score final</div>
                            <div className="text-sm font-black text-blue-600">{winner.score?.toFixed(1) || "0.0"} / 20</div>
                          </div>
                          <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                            <Mail className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-12 text-center text-gray-500 italic">
                    Aucun lauréat sélectionné pour le moment.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar Tools */}
          <div className="space-y-8">
            
            {/* Post-Program Actions */}
            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-100 bg-gray-50">
                <h3 className="font-bold text-gray-900">Outils de suivi</h3>
              </div>
              <div className="p-4 space-y-2">
                <button className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-blue-50 group transition-all">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      <FileBadge className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-bold text-gray-700">Certificats de réussite</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-300" />
                </button>
                <button className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-purple-50 group transition-all">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-50 text-purple-600 rounded-xl group-hover:bg-purple-600 group-hover:text-white transition-colors">
                      <Users className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-bold text-gray-700">Annuaire Alumni</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-300" />
                </button>
                <button className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-green-50 group transition-all">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-50 text-green-600 rounded-xl group-hover:bg-green-600 group-hover:text-white transition-colors">
                      <Download className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-bold text-gray-700">Exporter les contrats</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-300" />
                </button>
              </div>
            </div>

            {/* Statistics Mini-Card */}
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-8 text-white shadow-xl">
              <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-6">Bilan en chiffres</h4>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="text-2xl font-black">{winners.length}</div>
                  <div className="text-[10px] font-bold text-gray-400 uppercase">Lauréats</div>
                </div>
                <div>
                  <div className="text-2xl font-black">92%</div>
                  <div className="text-[10px] font-bold text-gray-400 uppercase">Taux de succès</div>
                </div>
                <div>
                  <div className="text-2xl font-black">12.4</div>
                  <div className="text-[10px] font-bold text-gray-400 uppercase">Note Moyenne</div>
                </div>
                <div>
                  <div className="text-2xl font-black">14j</div>
                  <div className="text-[10px] font-bold text-gray-400 uppercase">Durée de sélection</div>
                </div>
              </div>
            </div>

            {/* Feedback */}
            <div className="bg-blue-600 rounded-3xl p-8 text-white shadow-xl shadow-blue-200 relative overflow-hidden group">
              <Star className="absolute -right-4 -top-4 w-24 h-24 text-white/10 rotate-12 group-hover:scale-110 transition-transform" />
              <h3 className="text-lg font-bold mb-2">Évaluation du programme</h3>
              <p className="text-blue-100 text-xs mb-6 leading-relaxed">Récoltez les avis des candidats et des évaluateurs pour améliorer la prochaine édition.</p>
              <button className="px-6 py-3 bg-white text-blue-600 rounded-xl text-xs font-black uppercase tracking-wider hover:shadow-lg transition-all active:scale-95">
                Lancer le sondage
              </button>
            </div>

          </div>

        </div>
      </main>
    </div>
  );
}
