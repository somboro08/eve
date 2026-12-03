'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  Search, 
  Filter, 
  ArrowUpRight, 
  MoreHorizontal, 
  CheckCircle, 
  XCircle, 
  Clock, 
  ChevronRight,
  ChevronLeft,
  Download,
  Mail,
  Trophy,
  ArrowUpDown,
  User,
  ExternalLink,
  ChevronDown,
  LayoutGrid,
  List as ListIcon,
  Trash2,
  Send,
  Loader2,
  Settings,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import CollectionFormsPanel from '@/components/forms/CollectionFormsPanel';

interface Candidature {
  id: string;
  campaignId: string;
  userId: string | null;
  formResponseId: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'SHORTLISTED' | 'IN_REVIEW';
  statusReason: string | null;
  score: number | null;
  createdAt: string;
  user?: {
    name: string | null;
    email: string | null;
    image: string | null;
  };
  formResponse: {
    id: string;
    answers: Record<string, any>;
    createdAt: string;
  };
}

interface Campaign {
  id: string;
  title: string;
  description: string | null;
  status: string;
  form?: {
    id: string;
    content: any;
  };
}

export default function CampaignDashboardPage() {
  const { id: campaignId } = useParams();
  const router = useRouter();
  
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [candidatures, setCandidatures] = useState<Candidature[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedCandidatureId, setSelectedCandidatureId] = useState<string | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  // Stats
  const stats = useMemo(() => {
    const total = candidatures.length;
    const accepted = candidatures.filter(c => c.status === 'ACCEPTED').length;
    const pending = candidatures.filter(c => c.status === 'PENDING').length;
    const avgScore = candidatures.filter(c => c.score !== null).reduce((acc, c) => acc + (c.score || 0), 0) / (candidatures.filter(c => c.score !== null).length || 1);
    
    return { total, accepted, pending, avgScore: Math.round(avgScore * 10) / 10 };
  }, [candidatures]);

  useEffect(() => {
    fetchData();
  }, [campaignId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Campaign Details
      const campaignRes = await fetch(`/api/recruitment/campaigns`);
      const allCampaigns = await campaignRes.json();
      const currentCampaign = allCampaigns.find((c: any) => c.id === campaignId);
      setCampaign(currentCampaign);

      // 2. Fetch Candidatures
      const candidaturesRes = await fetch(`/api/recruitment/campaigns/${campaignId}/candidatures`);
      const data = await candidaturesRes.json();
      setCandidatures(data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: string, reason?: string) => {
    try {
      const response = await fetch(`/api/recruitment/campaigns/${campaignId}/candidatures`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          updates: [{ id, status: newStatus, reason }]
        })
      });

      if (response.ok) {
        setCandidatures(prev => prev.map(c => 
          c.id === id ? { ...c, status: newStatus as any, statusReason: reason || null } : c
        ));
        toast.success('Statut mis à jour (temporairement)');
      }
    } catch (error) {
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const handlePublish = async () => {
    if (!confirm('Êtes-vous sûr de vouloir publier les statuts ? Cela enverra un email à tous les candidats concernés.')) return;
    
    setIsPublishing(true);
    try {
      const response = await fetch(`/api/recruitment/campaigns/${campaignId}/candidatures/publish`, {
        method: 'POST'
      });
      const result = await response.json();
      
      if (response.ok) {
        toast.success(result.message || 'Statuts publiés avec succès !');
      } else {
        toast.error(result.error || 'Erreur lors de la publication');
      }
    } catch (error) {
      toast.error('Erreur lors de la publication');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleCampaignStatus = async () => {
    if (!campaign) return;
    const nextStatus = campaign.status === 'ACTIVE' ? 'CLOSED' : 'ACTIVE';
    try {
      const response = await fetch(`/api/recruitment/campaigns/${campaignId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Le statut n’a pas pu être modifié.');
      setCampaign({ ...campaign, status: nextStatus });
      toast.success(nextStatus === 'ACTIVE' ? 'Campagne publiée.' : 'Campagne clôturée.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Erreur lors de la modification du statut.');
    }
  };

  const filteredCandidatures = useMemo(() => {
    return candidatures.filter(c => {
      const name = c.user?.name || (c.formResponse.answers as any).name || (c.formResponse.answers as any).nom || '';
      const email = c.user?.email || (c.formResponse.answers as any).email || '';
      const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [candidatures, searchTerm, statusFilter]);

  const selectedCandidature = useMemo(() => 
    candidatures.find(c => c.id === selectedCandidatureId), 
    [candidatures, selectedCandidatureId]
  );

  if (loading && !campaign) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header section */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-[1600px] mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                <span className="cursor-pointer hover:text-blue-600" onClick={() => router.push('/recruitment/campaigns')}>Recrutement</span>
                <ChevronRight className="w-4 h-4" />
                <span className="font-medium text-gray-900">Dashboard Campagne</span>
              </div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                {campaign?.title}
              </h1>
              <p className="text-gray-500 mt-2 max-w-2xl">{campaign?.description}</p>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={handleCampaignStatus}
                className={`flex items-center px-4 py-2 rounded-lg text-sm font-semibold transition-all ${campaign?.status === 'ACTIVE' ? 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50' : 'bg-emerald-600 text-white hover:bg-emerald-700'}`}
              >
                {campaign?.status === 'ACTIVE' ? 'Clôturer la campagne' : 'Publier la campagne'}
              </button>
              <button 
                onClick={() => router.push(`/recruitment/campaigns/${campaignId}/apply`)}
                className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Voir l'offre
              </button>
              <button 
                onClick={handlePublish}
                disabled={isPublishing || candidatures.length === 0}
                className="flex items-center px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg text-sm font-bold shadow-lg shadow-blue-200 hover:opacity-90 disabled:opacity-50 transition-all"
              >
                {isPublishing ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Send className="w-4 h-4 mr-2" />
                )}
                Publier les Statuts
              </button>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
              <div className="text-sm font-medium text-gray-500">Total Candidats</div>
              <div className="text-2xl font-bold text-gray-900 mt-1">{stats.total}</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
              <div className="text-sm font-medium text-green-600">Acceptés</div>
              <div className="text-2xl font-bold text-green-700 mt-1">{stats.accepted}</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
              <div className="text-sm font-medium text-yellow-600">En attente</div>
              <div className="text-2xl font-bold text-yellow-700 mt-1">{stats.pending}</div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
              <div className="text-sm font-medium text-purple-600">Score Moyen</div>
              <div className="text-2xl font-bold text-purple-700 mt-1 flex items-center">
                <Trophy className="w-5 h-5 mr-2 text-yellow-500" />
                {stats.avgScore}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-[1600px] mx-auto px-6 py-8">
        <div className="mb-6"><CollectionFormsPanel kind="campaign" opportunityId={String(campaignId)} /></div>
        {/* Filters & Actions Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input 
                type="text"
                placeholder="Chercher un candidat par nom ou email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all shadow-sm"
              />
            </div>
            
            <div className="flex items-center bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
              {(['ALL', 'PENDING', 'ACCEPTED', 'REJECTED', 'SHORTLISTED'] as const).map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    statusFilter === status 
                      ? 'bg-blue-600 text-white shadow-md' 
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {status === 'ALL' ? 'Tous' : 
                   status === 'PENDING' ? 'Attente' : 
                   status === 'ACCEPTED' ? 'Admis' : 
                   status === 'REJECTED' ? 'Refusé' : 'Shortlist'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center bg-white border border-gray-200 rounded-lg p-1">
              <button 
                onClick={() => setViewMode('table')}
                className={`p-2 rounded-md ${viewMode === 'table' ? 'bg-gray-100 text-blue-600' : 'text-gray-400'}`}
              >
                <ListIcon className="w-5 h-5" />
              </button>
              <button 
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-md ${viewMode === 'grid' ? 'bg-gray-100 text-blue-600' : 'text-gray-400'}`}
              >
                <LayoutGrid className="w-5 h-5" />
              </button>
            </div>
            <button className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50">
              <Download className="w-4 h-4 mr-2" />
              Exporter (CSV)
            </button>
          </div>
        </div>

        {/* Candidatures Content */}
        {filteredCandidatures.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-20 text-center shadow-sm">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="w-10 h-10 text-gray-300" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">Aucun résultat trouvé</h3>
            <p className="text-gray-500 mt-2">Ajustez vos filtres ou lancez une nouvelle recherche.</p>
          </div>
        ) : (
          <div className="grid grid-cols-12 gap-8">
            {/* Table/List View */}
            <div className={`${selectedCandidatureId ? 'col-span-7' : 'col-span-12'} transition-all duration-300`}>
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-gray-50/50">
                    <tr>
                      <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Candidat</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Score</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Statut</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredCandidatures.map((cand) => {
                      const name = cand.user?.name || (cand.formResponse.answers as any).name || (cand.formResponse.answers as any).nom || 'Anonyme';
                      const email = cand.user?.email || (cand.formResponse.answers as any).email || 'No email';
                      
                      return (
                        <tr 
                          key={cand.id} 
                          onClick={() => setSelectedCandidatureId(cand.id)}
                          className={`group cursor-pointer transition-colors ${selectedCandidatureId === cand.id ? 'bg-blue-50/50' : 'hover:bg-gray-50'}`}
                        >
                          <td className="px-6 py-5">
                            <div className="flex items-center">
                              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-gray-500 font-bold border border-white shadow-sm overflow-hidden">
                                {cand.user?.image ? (
                                  <img src={cand.user.image} alt={name} className="w-full h-full object-cover" />
                                ) : (
                                  name.charAt(0).toUpperCase()
                                )}
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-bold text-gray-900">{name}</div>
                                <div className="text-xs text-gray-500">{email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-5">
                            {cand.score !== null ? (
                              <div className="flex items-center">
                                <span className={`px-2.5 py-1 rounded-lg text-sm font-bold ${
                                  cand.score > 80 ? 'bg-green-100 text-green-700' :
                                  cand.score > 50 ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                                }`}>
                                  {cand.score} pts
                                </span>
                              </div>
                            ) : (
                              <span className="text-xs text-gray-400">N/A</span>
                            )}
                          </td>
                          <td className="px-6 py-5">
                            <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ring-1 ring-inset ${
                              cand.status === 'ACCEPTED' ? 'bg-green-50 text-green-700 ring-green-600/20' :
                              cand.status === 'REJECTED' ? 'bg-red-50 text-red-700 ring-red-600/20' :
                              cand.status === 'SHORTLISTED' ? 'bg-purple-50 text-purple-700 ring-purple-600/20' :
                              'bg-yellow-50 text-yellow-700 ring-yellow-600/20'
                            }`}>
                              <div className={`w-1.5 h-1.5 rounded-full mr-2 ${
                                cand.status === 'ACCEPTED' ? 'bg-green-600' :
                                cand.status === 'REJECTED' ? 'bg-red-600' :
                                cand.status === 'SHORTLISTED' ? 'bg-purple-600' : 'bg-yellow-600'
                              }`} />
                              {cand.status === 'ACCEPTED' ? 'Accepté' :
                               cand.status === 'REJECTED' ? 'Refusé' :
                               cand.status === 'SHORTLISTED' ? 'Shortlist' : 'En attente'}
                            </div>
                          </td>
                          <td className="px-6 py-5 text-right">
                            <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                              <ChevronRight className={`w-5 h-5 transition-transform ${selectedCandidatureId === cand.id ? 'rotate-180' : ''}`} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Detailed Sidebar Panel */}
            <AnimatePresence>
              {selectedCandidatureId && selectedCandidature && (
                <motion.div 
                  initial={{ x: 50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: 50, opacity: 0 }}
                  className="col-span-5 flex flex-col gap-6"
                >
                  <div className="bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden sticky top-8">
                    {/* Panel Header */}
                    <div className="bg-gray-50 p-6 border-b border-gray-200">
                      <div className="flex items-center justify-between mb-4">
                        <button 
                          onClick={() => setSelectedCandidatureId(null)}
                          className="p-1.5 hover:bg-gray-200 rounded-lg text-gray-500 transition-all"
                        >
                          <XCircle className="w-5 h-5" />
                        </button>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleUpdateStatus(selectedCandidature.id, 'ACCEPTED')}
                            className="p-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-all"
                            title="Accepter"
                          >
                            <CheckCircle className="w-5 h-5" />
                          </button>
                          <button 
                            onClick={() => handleUpdateStatus(selectedCandidature.id, 'REJECTED')}
                            className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-all"
                            title="Refuser"
                          >
                            <XCircle className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                      
                      <div className="flex items-center">
                        <div className="w-16 h-16 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-600 text-2xl font-black">
                          {(selectedCandidature.user?.name || (selectedCandidature.formResponse.answers as any).name || 'A').charAt(0)}
                        </div>
                        <div className="ml-4">
                          <h3 className="text-xl font-black text-gray-900 leading-tight">
                            {selectedCandidature.user?.name || (selectedCandidature.formResponse.answers as any).name || 'Candidat Anonyme'}
                          </h3>
                          <div className="flex items-center text-gray-500 text-sm mt-1">
                            <Mail className="w-4 h-4 mr-1" />
                            {selectedCandidature.user?.email || (selectedCandidature.formResponse.answers as any).email}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Status & Decision UI */}
                    <div className="p-6 border-b border-gray-200 bg-blue-50/20">
                      <h4 className="text-sm font-bold text-gray-900 mb-4 flex items-center">
                        <Settings className="w-4 h-4 mr-2 text-blue-600" />
                        Décision
                      </h4>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Changer le statut</label>
                          <div className="grid grid-cols-2 gap-2">
                            {(['PENDING', 'IN_REVIEW', 'SHORTLISTED', 'ACCEPTED', 'REJECTED'] as const).map(s => (
                              <button
                                key={s}
                                onClick={() => handleUpdateStatus(selectedCandidature.id, s)}
                                className={`px-3 py-2 rounded-lg text-xs font-bold border transition-all ${
                                  selectedCandidature.status === s 
                                    ? 'bg-blue-600 text-white border-blue-600 shadow-md' 
                                    : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
                                }`}
                              >
                                {s}
                              </button>
                            ))}
                          </div>
                        </div>
                        
                        <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Motif de la décision</label>
                          <textarea 
                            value={selectedCandidature.statusReason || ''}
                            onChange={(e) => handleUpdateStatus(selectedCandidature.id, selectedCandidature.status, e.target.value)}
                            placeholder="Saisissez ici la raison qui sera envoyée par email au candidat..."
                            className="w-full p-3 text-sm bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none h-24 transition-all"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Responses View */}
                    <div className="p-6 overflow-y-auto max-h-[400px]">
                      <h4 className="text-sm font-bold text-gray-900 mb-4 flex items-center">
                        <FileText className="w-4 h-4 mr-2 text-blue-600" />
                        Réponses au formulaire
                      </h4>
                      <div className="space-y-6">
                        {Object.entries(selectedCandidature.formResponse.answers).map(([key, value]) => (
                          <div key={key} className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                            <div className="text-xs font-bold text-gray-400 uppercase mb-1">{key.replace('field_', 'Question ')}</div>
                            <div className="text-sm text-gray-900 font-medium leading-relaxed">
                              {typeof value === 'boolean' ? (value ? 'Oui' : 'Non') : 
                               Array.isArray(value) ? value.join(', ') : 
                               String(value)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
