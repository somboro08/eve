"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { 
  Plus, 
  Search, 
  Calendar, 
  Users, 
  TrendingUp, 
  FileText,
  LayoutDashboard,
  Target,
  Trophy,
  MoreVertical,
  ChevronRight,
  BarChart3,
  Settings,
  UserCheck,
  PieChart,
  Archive,
  Trash2,
  Clock
} from "lucide-react";
import { getPrograms, getProgramStats } from "./actions";
import { ProgramType } from "@prisma/client";

export default function ProgramsDashboard() {
  const [programs, setPrograms] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [programsData, statsData] = await Promise.all([
          getPrograms(),
          getProgramStats()
        ]);
        setPrograms(programsData);
        setStats(statsData);
      } catch (error) {
        console.error("Failed to load programs:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const getStatusBadge = (status: string) => {
    const colors: any = {
      DRAFT: "bg-gray-100 text-gray-700 border-gray-200",
      PUBLISHED: "bg-green-100 text-green-700 border-green-200",
      IN_PROGRESS: "bg-blue-100 text-blue-700 border-blue-200",
      CLOSED: "bg-red-100 text-red-700 border-red-200",
      ARCHIVED: "bg-yellow-100 text-yellow-700 border-yellow-200",
    };
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${colors[status] || colors.DRAFT}`}>
        {status}
      </span>
    );
  };

  const getTypeIcon = (type: ProgramType) => {
    switch (type) {
      case "CALL_FOR_PROJECTS": return <Target className="w-4 h-4" />;
      case "COMPETITION": return <Trophy className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const filteredPrograms = programs.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === "all" || p.type === filterType;
    return matchesSearch && matchesType;
  });

  if (isLoading) return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-[1600px] mx-auto px-6 py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2 font-oxanium">
                <LayoutDashboard className="w-6 h-6 text-blue-600" />
                Gestion des Programmes
              </h1>
              <p className="text-gray-500 mt-1 font-Roboto">Pilotez vos appels à candidatures, projets et concours</p>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/programs/new"
                className="inline-flex items-center px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm font-medium"
              >
                <Plus className="w-5 h-5 mr-2" />
                Créer un programme
              </Link>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="mt-8 flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative flex-1 w-full max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Rechercher un programme..."
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none bg-gray-50/50"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto">
              {["all", "CALL_FOR_APPLICATIONS", "CALL_FOR_PROJECTS", "COMPETITION"].map((type) => (
                <button 
                  key={type}
                  onClick={() => setFilterType(type)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${filterType === type ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
                >
                  {type === 'all' ? 'Tous' : type.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-[1600px] mx-auto px-6 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            { label: "Programmes totaux", value: stats?.totalPrograms || 0, icon: LayoutDashboard, color: "text-blue-600", bg: "bg-blue-50", trend: "+12%" },
            { label: "Candidatures reçues", value: stats?.totalApplications || 0, icon: Users, color: "text-green-600", bg: "bg-green-50" },
            { label: "Taux de complétion", value: `${stats?.completionRate || 0}%`, icon: BarChart3, color: "text-purple-600", bg: "bg-purple-50" },
            { label: "Délai moyen", value: "4.2 j", icon: Clock, color: "text-orange-600", bg: "bg-orange-50" },
          ].map((stat, i) => (
            <div key={i} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-2.5 ${stat.bg} ${stat.color} rounded-xl`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                {stat.trend && (
                  <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-lg flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> {stat.trend}
                  </span>
                )}
              </div>
              <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
              <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Programs List */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredPrograms.length > 0 ? (
            filteredPrograms.map((program) => (
              <div key={program.id} className="bg-white rounded-2xl border border-gray-200 overflow-hidden group hover:border-blue-400 transition-all shadow-sm hover:shadow-lg flex flex-col relative">
                <div className="relative h-40 bg-gray-100">
                  {program.coverImageUrl ? (
                    <img src={program.coverImageUrl} alt={program.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-blue-500/10 to-purple-500/10 flex items-center justify-center">
                      <LayoutDashboard className="w-12 h-12 text-blue-200" />
                    </div>
                  )}
                  <div className="absolute top-4 left-4">
                    {getStatusBadge(program.status)}
                  </div>
                  
                  {/* Actions Menu */}
                  <div className="absolute top-4 right-4">
                    <button 
                      onClick={() => setActiveMenu(activeMenu === program.id ? null : program.id)}
                      className="p-2 bg-white/90 backdrop-blur rounded-lg shadow-sm text-gray-500 hover:text-gray-900 transition-all active:scale-95"
                    >
                      <MoreVertical className="w-5 h-5" />
                    </button>
                    
                    {activeMenu === program.id && (
                      <>
                        <div className="fixed inset-0 z-30" onClick={() => setActiveMenu(null)}></div>
                        <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-40 animate-in fade-in zoom-in-95 duration-200">
                          <Link href={`/programs/${program.id}/configuration`} className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600">
                            <Settings className="w-4 h-4" /> Configurer
                          </Link>
                          <Link href={`/programs/${program.id}/applications`} className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600">
                            <UserCheck className="w-4 h-4" /> Candidatures
                          </Link>
                          <Link href={`/programs/${program.id}/evaluation`} className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600">
                            <Trophy className="w-4 h-4" /> Évaluations
                          </Link>
                          <Link href={`/programs/${program.id}/reports`} className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600">
                            <PieChart className="w-4 h-4" /> Rapports
                          </Link>
                          <div className="h-px bg-gray-100 my-1"></div>
                          <Link href={`/programs/${program.id}/close`} className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600">
                            <Archive className="w-4 h-4" /> Clôturer
                          </Link>
                          <button className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 text-left">
                            <Trash2 className="w-4 h-4" /> Supprimer
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
                      {getTypeIcon(program.type)}
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                      {program.type.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors line-clamp-1">
                    {program.title}
                  </h3>
                  <p className="text-sm text-gray-500 mb-6 line-clamp-2">
                    {program.description || "Aucune description fournie pour ce programme."}
                  </p>

                  <div className="mt-auto">
                    <div className="flex items-center justify-between text-sm mb-4">
                      <div className="flex items-center gap-2 text-gray-500">
                        <Users className="w-4 h-4" />
                        <span className="font-medium text-gray-900">{program._count.applications}</span>
                        <span>candidats</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-500">
                        <Calendar className="w-4 h-4" />
                        <span>Clôture: {program.endDate ? new Date(program.endDate).toLocaleDateString() : 'Non définie'}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: '45%' }}></div>
                      </div>
                      <span className="text-xs font-medium text-gray-500">45%</span>
                    </div>
                  </div>
                </div>

                <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                  <Link 
                    href={`/programs/${program.id}/configuration`}
                    className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 group/link"
                  >
                    Détails du programme
                    <ChevronRight className="w-4 h-4 transition-transform group-hover/link:translate-x-1" />
                  </Link>
                  <div className="flex -space-x-2">
                    {[1,2,3].map(i => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-gray-200 overflow-hidden">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${program.id}${i}`} alt="Avatar" />
                      </div>
                    ))}
                    <div className="w-8 h-8 rounded-full border-2 border-white bg-blue-100 flex items-center justify-center text-[10px] font-bold text-blue-600">
                      +{Math.floor(Math.random() * 20)}
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-20 bg-white rounded-3xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-center px-6">
              <div className="p-4 bg-blue-50 rounded-2xl mb-6">
                <LayoutDashboard className="w-12 h-12 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Prêt à lancer votre premier programme ?</h3>
              <p className="text-gray-500 max-w-md mb-8">
                Commencez par créer un appel à candidatures ou un concours. Nous vous guiderons étape par étape.
              </p>
              <Link
                href="/programs/new"
                className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-md font-semibold"
              >
                <Plus className="w-5 h-5 mr-2" />
                Lancer mon premier programme
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
