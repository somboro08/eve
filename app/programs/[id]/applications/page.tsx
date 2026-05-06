"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  Search, 
  Filter, 
  Download, 
  MoreVertical, 
  User, 
  Calendar, 
  Star,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  Mail,
  ChevronRight,
  FileText
} from "lucide-react";
import { getProgramById, getProgramApplications, updateApplicationStatus } from "../../actions";

export default function ProgramApplicationsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [program, setProgram] = useState<any>(null);
  const [applications, setApplications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    async function loadData() {
      try {
        const [progData, appsData] = await Promise.all([
          getProgramById(id as string),
          getProgramApplications(id as string)
        ]);
        setProgram(progData);
        setApplications(appsData);
      } catch (error) {
        console.error("Failed to load applications:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [id]);

  const handleStatusChange = async (appId: string, statusId: string) => {
    try {
      await updateApplicationStatus(appId, statusId);
      // Update local state
      setApplications(prev => prev.map(app => 
        app.id === appId ? { ...app, statusId, status: program.statuses.find((s: any) => s.id === statusId) } : app
      ));
    } catch (error) {
      console.error("Failed to update status:", error);
    }
  };

  const filteredApps = applications.filter(app => {
    const matchesSearch = 
      (app.user?.name || "Anonyme").toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || app.statusId === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (isLoading) return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <button onClick={() => router.push(`/programs`)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <ArrowLeft className="w-5 h-5 text-gray-500" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-gray-900">{program.title}</h1>
                <p className="text-sm text-gray-500">Gestion des {applications.length} candidatures</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-600 rounded-xl text-sm font-bold hover:bg-gray-50 transition-all">
                <Download className="w-4 h-4" />
                Exporter CSV
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100">
                <Mail className="w-4 h-4" />
                Communiquer
              </button>
            </div>
          </div>

          {/* Filters Bar */}
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Rechercher un candidat ou un n° de dossier..."
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <select 
                className="pl-4 pr-10 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">Tous les statuts</option>
                {program.statuses.map((s: any) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <button className="p-2.5 bg-white border border-gray-200 rounded-xl text-gray-500 hover:text-blue-600 hover:border-blue-200 transition-all">
                <Filter className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Candidat</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Date de soumission</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Score</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Statut</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredApps.length > 0 ? (
                  filteredApps.map((app) => (
                    <tr key={app.id} className="group hover:bg-gray-50/80 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold border border-blue-100">
                            {app.user?.image ? (
                              <img src={app.user.image} alt="" className="w-full h-full rounded-full object-cover" />
                            ) : (
                              <User className="w-5 h-5" />
                            )}
                          </div>
                          <div>
                            <div className="font-bold text-gray-900">{app.user?.name || "Anonyme"}</div>
                            <div className="text-xs text-gray-500">{app.user?.email || `ID: ${app.id.slice(0, 8)}`}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600 font-medium">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          {new Date(app.createdAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${
                            app.score >= 15 ? "bg-green-50 text-green-700" : app.score >= 10 ? "bg-blue-50 text-blue-700" : "bg-gray-100 text-gray-600"
                          }`}>
                            <Star className="w-3.5 h-3.5 fill-current" />
                            {app.score?.toFixed(1) || "0.0"}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <select
                          className={`text-xs font-bold px-3 py-1.5 rounded-full border-none ring-1 ring-inset focus:ring-2 focus:ring-blue-500 transition-all ${
                            app.status ? "" : "bg-gray-100 text-gray-600 ring-gray-200"
                          }`}
                          style={{ 
                            backgroundColor: app.status?.color + '15', 
                            color: app.status?.color,
                            boxShadow: `inset 0 0 0 1px ${app.status?.color}40`
                          }}
                          value={app.statusId || ""}
                          onChange={(e) => handleStatusChange(app.id, e.target.value)}
                        >
                          <option value="">Sélectionner</option>
                          {program.statuses.map((s: any) => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => router.push(`/programs/${id}/evaluation?appId=${app.id}`)}
                            className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                            title="Évaluer"
                          >
                            <FileText className="w-5 h-5" />
                          </button>
                          <button className="p-2 text-gray-400 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-all">
                            <MoreVertical className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-20 text-center">
                      <div className="flex flex-col items-center">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 mb-4">
                          <Search className="w-8 h-8" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-1">Aucune candidature trouvée</h3>
                        <p className="text-gray-500 text-sm">Ajustez vos filtres ou lancez une nouvelle recherche.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          
          {/* Pagination Placeholder */}
          <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between">
            <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Affichage de {filteredApps.length} sur {applications.length}
            </div>
            <div className="flex items-center gap-2">
              <button className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-400 cursor-not-allowed">Précédent</button>
              <button className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-400 cursor-not-allowed">Suivant</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
