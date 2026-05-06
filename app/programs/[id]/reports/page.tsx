"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  Download, 
  FileText, 
  Calendar, 
  Users, 
  Star,
  ChevronRight,
  Printer,
  Share2,
  Filter
} from "lucide-react";
import { getProgramById, getProgramDetailedStats } from "../../actions";

export default function ProgramReportsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [program, setProgram] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [progData, statsData] = await Promise.all([
          getProgramById(id as string),
          getProgramDetailedStats(id as string)
        ]);
        setProgram(progData);
        setStats(statsData);
      } catch (error) {
        console.error("Failed to load report data:", error);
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
              <p className="text-sm text-gray-500">Rapports et analyses détaillées</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-600 rounded-xl text-sm font-bold hover:bg-gray-50 transition-all">
              <Printer className="w-4 h-4" />
              Imprimer
            </button>
            <button className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100">
              <Download className="w-4 h-4" />
              Exporter le rapport PDF
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Column */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl w-fit mb-4">
                  <Users className="w-6 h-6" />
                </div>
                <div className="text-3xl font-black text-gray-900">{stats.totalApplications}</div>
                <div className="text-sm font-bold text-gray-400 uppercase tracking-wider mt-1">Total Candidats</div>
              </div>
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl w-fit mb-4">
                  <Star className="w-6 h-6" />
                </div>
                <div className="text-3xl font-black text-gray-900">{stats.averageScore.toFixed(1)}</div>
                <div className="text-sm font-bold text-gray-400 uppercase tracking-wider mt-1">Moyenne des notes</div>
              </div>
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <div className="p-3 bg-green-50 text-green-600 rounded-2xl w-fit mb-4">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div className="text-3xl font-black text-gray-900">84%</div>
                <div className="text-sm font-bold text-gray-400 uppercase tracking-wider mt-1">Taux d'engagement</div>
              </div>
            </div>

            {/* Funnel de conversion */}
            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-blue-600" />
                  Entonnoir de sélection
                </h3>
                <Filter className="w-4 h-4 text-gray-400" />
              </div>
              <div className="p-8 space-y-8">
                {stats.funnel.map((step: any, i: number) => {
                  const percentage = stats.totalApplications > 0 ? (step.count / stats.totalApplications) * 100 : 0;
                  return (
                    <div key={i} className="space-y-2">
                      <div className="flex justify-between items-end mb-1">
                        <span className="text-sm font-bold text-gray-700">{step.name}</span>
                        <span className="text-sm font-black text-gray-900">{step.count} <span className="text-gray-400 font-bold ml-1">({percentage.toFixed(0)}%)</span></span>
                      </div>
                      <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-1000"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Score Distribution */}
            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-100 bg-gray-50">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-purple-600" />
                  Répartition des scores
                </h3>
              </div>
              <div className="p-8">
                <div className="flex items-end gap-4 h-64 pt-8">
                  {stats.scoreDistribution.map((dist: any, i: number) => {
                    const maxHeight = Math.max(...stats.scoreDistribution.map((d: any) => d.count));
                    const height = maxHeight > 0 ? (dist.count / maxHeight) * 100 : 0;
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center gap-4 h-full group">
                        <div className="flex-1 w-full bg-gray-50 rounded-2xl relative overflow-hidden flex items-end">
                          <div 
                            className="w-full bg-purple-500 rounded-xl transition-all duration-1000 group-hover:bg-purple-600"
                            style={{ height: `${height}%` }}
                          >
                            <div className="absolute top-2 left-0 w-full text-center text-[10px] font-black text-purple-900 opacity-0 group-hover:opacity-100 transition-opacity">
                              {dist.count}
                            </div>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-gray-500">{dist.range}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            
            {/* Recent Activity */}
            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-100 bg-gray-50">
                <h3 className="font-bold text-gray-900">Activités récentes</h3>
              </div>
              <div className="p-6 space-y-6">
                {stats.recentApplications.map((app: any, i: number) => (
                  <div key={i} className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold flex-shrink-0">
                      {app.user?.name?.[0] || "A"}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-gray-900">{app.user?.name || "Anonyme"}</div>
                      <p className="text-xs text-gray-500">A déposé son dossier</p>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">{new Date(app.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
              <button className="w-full py-4 bg-gray-50 text-sm font-bold text-blue-600 hover:bg-blue-50 transition-colors flex items-center justify-center gap-2 border-t border-gray-100">
                Voir tout l'historique
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Export Cards */}
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-8 text-white shadow-xl shadow-blue-200">
              <div className="p-3 bg-white/20 backdrop-blur rounded-2xl w-fit mb-6">
                <Download className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">Exportation groupée</h3>
              <p className="text-blue-100 text-sm mb-6 leading-relaxed">Téléchargez l'intégralité des dossiers et des évaluations en un clic.</p>
              <button className="w-full py-4 bg-white text-blue-600 rounded-2xl font-bold shadow-lg hover:shadow-xl transition-all active:scale-95">
                Générer l'archive .ZIP
              </button>
            </div>

            {/* Social Share */}
            <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
              <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Share2 className="w-4 h-4 text-gray-400" />
                Partager les résultats
              </h4>
              <p className="text-sm text-gray-500 mb-6">Générez un lien d'accès public (lecture seule) pour vos partenaires.</p>
              <button className="w-full py-3 border-2 border-blue-600 text-blue-600 rounded-2xl font-bold hover:bg-blue-600 hover:text-white transition-all">
                Activer le lien public
              </button>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
