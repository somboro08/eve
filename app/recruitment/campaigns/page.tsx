'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Plus, 
  Users, 
  Calendar, 
  ChevronRight, 
  Search, 
  Filter, 
  MoreVertical,
  Edit,
  LayoutDashboard,
  Link as LinkIcon,
  Trash2,
  CheckCircle2,
  Clock,
  Loader2,
  Copy,
  PlusCircle,
  Trophy
} from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';

interface Campaign {
  id: string;
  title: string;
  description: string | null;
  status: 'DRAFT' | 'ACTIVE' | 'CLOSED';
  createdAt: string;
  _count: {
    candidatures: number;
  };
  formId: string;
}

export default function RecruitmentCampaignsPage() {
  const router = useRouter();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/recruitment/campaigns');
      const data = await response.json();
      if (Array.isArray(data)) {
        setCampaigns(data);
      }
    } catch (error) {
      toast.error('Erreur lors du chargement des campagnes');
    } finally {
      setLoading(false);
    }
  };

  const copyPublicLink = (id: string) => {
    const url = `${window.location.origin}/recruitment/campaigns/${id}/apply`;
    navigator.clipboard.writeText(url);
    toast.success('Lien copié dans le presse-papier !');
  };

  const filteredCampaigns = campaigns.filter(c => 
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#191a1b00] p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h1 className="text-4xl font-black text-slate-200 tracking-tight flex items-center">
              Gestion des Recrutements
              <span className="ml-4 px-3 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded-full uppercase tracking-widest">
                Pro
              </span>
            </h1>
            <p className="text-slate-500 mt-2 tracking-tight text-lg">Créez des campagnes complexes et analysez vos talents avec précision.</p>
          </div>
            {/* Search & Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="text"
              placeholder="Rechercher une campagne..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-auto pl-12 pr-4 py-3.5 bg-gray border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm"
            />
          </div>
          <button className="flex items-center px-6 py-3 bg-white border border-slate-200 rounded-2xl text-slate-600 font-bold hover:bg-slate-50 shadow-sm transition-all">
            <Filter className="w-5 h-5 mr-2" />
            Filtres
          </button>
        </div>
          <button 
            onClick={() => router.push('/recruitment/campaigns/new')}
            className="flex items-center px-6 py-3 bg-gray border border-gray text-green rounded-2xl font-bold  hover:scale-105 active:scale-95 transition-all"
          >
            <PlusCircle className="w-5 h-5 mr-2" />
            Nouvelle Campagne
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
            <p className="text-slate-500 mt-4 font-medium">Chargement de vos campagnes...</p>
          </div>
        ) : filteredCampaigns.length === 0 ? (
          <div className="bg-white rounded-3xl border-2 border-dashed border-slate-200 p-20 text-center">
            <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Plus className="w-12 h-12 text-blue-500" />
            </div>
            <h3 className="text-2xl font-black text-slate-900">Aucune campagne pour le moment</h3>
            <p className="text-slate-500 mt-3 max-w-md mx-auto text-lg">
              Lancez votre premier recrutement en créant une campagne avec un formulaire ou un test personnalisé.
            </p>
            <button 
              onClick={() => router.push('/recruitment/campaigns/new')}
              className="mt-8 px-8 py-3.5 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-xl"
            >
              Créer ma première campagne
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCampaigns.map((campaign, index) => (
              <motion.div
                key={campaign.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="group bg-gray rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-2xl hover:border-blue-200 transition-all duration-300 relative overflow-hidden"
              >
                {/* Status Badge */}
                <div className="flex items-center justify-between mb-6">
                  <div className={`flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                    campaign.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 
                    campaign.status === 'DRAFT' ? 'bg-yellow-100 text-yellow-700' : 'bg-slate-100 text-slate-700'
                  }`}>
                    {campaign.status === 'ACTIVE' ? <CheckCircle2 className="w-3 h-3 mr-1" /> : <Clock className="w-3 h-3 mr-1" />}
                    {campaign.status}
                  </div>
                  <button className="p-2 text-slate-400 hover:text-slate-900 rounded-xl hover:bg-slate-50">
                    <MoreVertical className="w-5 h-5" />
                  </button>
                </div>

                <h3 className="text-xl font-black text-yellow-700 group-hover:text-blue-600 transition-colors line-clamp-1">
                  {campaign.title}
                </h3>
                <p className="text-slate-200 mt-2 text-sm line-clamp-2 h-10">
                  {campaign.description || 'Aucune description fournie.'}
                </p>

                {/* Stats row */}
                <div className="flex items-center gap-6 mt-8 p-4 bg-slate border border-2 rounded-2xl">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-200 uppercase tracking-wider">Candidats</span>
                    <span className="text-xl font-black text-slate-2
                    00">{campaign._count.candidatures}</span>
                  </div>
                  <div className="w-px h-8 bg-slate-200" />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Test</span>
                    <span className="flex items-center text-xl font-black text-slate-900">
                      <Trophy className="w-4 h-4 mr-1 text-yellow-500" />
                      Oui
                    </span>
                  </div>
                </div>

                {/* Actions Grid */}
                <div className="grid grid-cols-2 gap-3 mt-8">
                  <button 
                    onClick={() => router.push(`/recruitment/campaigns/${campaign.id}/dashboard`)}
                    className="flex items-center justify-center px-4 py-2.5 bg-blue-50 text-blue-700 rounded-xl text-sm font-bold hover:bg-blue-100 transition-all"
                  >
                    <LayoutDashboard className="w-4 h-4 mr-2" />
                    Dashboard
                  </button>
                  <button 
                    onClick={() => router.push(`/formbuilder?id=${campaign.formId}`)}
                    className="flex items-center justify-center px-4 py-2.5 bg-slate-50 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-100 transition-all"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Éditer Test
                  </button>
                  <button 
                    onClick={() => copyPublicLink(campaign.id)}
                    className="col-span-2 flex items-center justify-center px-4 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-all"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Copier le Lien Public
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
