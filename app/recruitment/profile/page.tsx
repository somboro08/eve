'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import toast from 'react-hot-toast';
import { 
  Briefcase, 
  Users, 
  Heart, 
  CheckCircle2, 
  Globe, 
  DollarSign, 
  Star, 
  ArrowLeft,
  Loader2,
  Save,
  ShieldCheck,
  Zap,
  Layout,
  ChevronRight,
  Plus,
  ExternalLink,
  Search
} from 'lucide-react';

export default function ProfessionalHubPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('settings'); // 'settings' | 'talent' | 'provider' | 'sponsor'
  const [newTag, setNewTag] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    bio: '',
    headline: '',
    hourlyRate: 0,
    dailyRate: 0,
    currency: 'EUR',
    availabilityStatus: 'Available',
    listAsTalent: false,
    listAsProvider: false,
    listAsSponsor: false,
    skills: [] as string[],
    servicesOffered: [] as string[],
    experienceYears: 0,
    companyName: '',
    companyWebsite: '',
    industry: '',
    minSponsorshipAmount: 0
  });

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    } else if (status === 'authenticated' && session?.user?.id) {
      fetchProfile();
    }
  }, [status, session]);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/recruitment/marketplace-profile');
      if (!res.ok) {
        throw new Error(`Chargement impossible (${res.status})`);
      }
      const data = await res.json();
      if (data) {
        setFormData((prev) => ({
          ...prev,
          ...data,
          skills: data.skills || [],
          servicesOffered: data.servicesOffered || [],
          experienceYears: data.experienceYears ?? 0,
          minSponsorshipAmount: data.minSponsorshipAmount ?? 0,
        }));
      }
    } catch (err) {
      console.error(err);
      toast.error("Impossible de charger votre profil. Réessayez.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/recruitment/marketplace-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (!res.ok) {
        throw new Error(`Enregistrement impossible (${res.status})`);
      }
      const saved = await res.json();
      setFormData((prev) => ({
        ...prev,
        ...saved,
        skills: saved.skills || prev.skills,
        servicesOffered: saved.servicesOffered || prev.servicesOffered,
      }));
      toast.success("Profil mis à jour. Vos annonces marketplace sont synchronisées.");
    } catch (err) {
      console.error(err);
      toast.error("L'enregistrement a échoué. Vérifiez vos informations et réessayez.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center font-jost">
      <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" />
      <p className="text-gray-500 font-medium">Initialisation de votre espace...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-jost pb-20">
      {/* Header */}
      <nav className="sticky top-16 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200 px-6">
        <div className="max-w-5xl mx-auto flex items-center justify-between h-16">
          <div className="flex items-center gap-4">
            <button onClick={() => router.back()} className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-lg">
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-lg font-bold tracking-tight">Mon Espace Professionnel</h1>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/recruitment/marketplace"
              className="hidden sm:flex items-center gap-2 px-4 py-2 text-sm font-semibold text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
            >
              <Search size={18} />
              Marketplace
            </Link>
            <button 
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-5 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-all shadow-sm shadow-blue-100 disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save size={18} />}
              {saving ? "Enregistrement..." : "Enregistrer"}
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Sidebar Tabs */}
          <aside className="lg:col-span-4 space-y-2 border border-gray-200 p-6 rounded-2xl">
            <button 
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-3 p-4 rounded-2xl text-sm font-medium transition-all ${activeTab === 'settings' ? 'bg-white border border-gray-100 shadow-sm text-blue-600' : 'text-gray-500 hover:bg-gray-100'}`}
            >
              <Zap className="w-5 h-5" /> Visibilité & Général
            </button>
            <button 
              onClick={() => setActiveTab('talent')}
              className={`w-full flex items-center gap-3 p-4 rounded-2xl text-sm font-medium transition-all ${activeTab === 'talent' ? 'bg-white border border-gray-100 shadow-sm text-blue-600' : 'text-gray-500 hover:bg-gray-100'}`}
            >
              <Users className="w-5 h-5" /> Profil Talent (Staff)
            </button>
            <button 
              onClick={() => setActiveTab('provider')}
              className={`w-full flex items-center gap-3 p-4 rounded-2xl text-sm font-medium transition-all ${activeTab === 'provider' ? 'bg-white border border-gray-100 shadow-sm text-blue-600' : 'text-gray-500 hover:bg-gray-100'}`}
            >
              <Briefcase className="w-5 h-5" /> Profil Prestataire
            </button>
            <button 
              onClick={() => setActiveTab('sponsor')}
              className={`w-full flex items-center gap-3 p-4 rounded-2xl text-sm font-medium transition-all ${activeTab === 'sponsor' ? 'bg-white border border-gray-100 shadow-sm text-blue-600' : 'text-gray-500 hover:bg-gray-100'}`}
            >
              <Heart className="w-5 h-5" /> Profil Sponsor
            </button>

            <div className="mt-8 p-6 bg-transparent border border-gray-200 rounded-3xl text-gray-600">
              <ShieldCheck className="w-10 h-10 mb-4 opacity-50" />
              <h3 className="text-lg font-bold mb-2">Profil Certifié</h3>
              <p className="text-green-600 font-serif text-xs leading-relaxed">
                Les profils complets reçoivent 4x plus de propositions de recrutement de la part des organisateurs.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-blue-50/60 border border-blue-100 space-y-3">
              <h3 className="text-sm font-bold text-blue-900">Votre présence publique</h3>
              <p className="text-[11px] text-blue-700/80 leading-relaxed">
                Chaque rôle activé crée une annonce visible dans la marketplace correspondante.
              </p>
              <Link
                href="/recruitment/marketplace?tab=talent"
                className="inline-flex items-center gap-2 text-xs font-bold text-blue-600 hover:text-blue-700"
              >
                Explorer la marketplace <ExternalLink size={14} />
              </Link>
            </div>
          </aside>

          {/* Form Content */}
          <div className="lg:col-span-8 space-y-8">
            
            {activeTab === 'settings' && (
              <div className="bg-gray-100 p-8 rounded-1xl border border-gray-100 shadow-sm space-y-8 animate-in fade-in slide-in-from-bottom-2">
                <div className="pb-6 border-b border-gray-50">
                  <h2 className="text-xl font-bold">Visibilité sur la Marketplace</h2>
                  <p className="text-sm text-gray-500 mt-1">Choisissez comment vous souhaitez apparaître dans les recherches.</p>
                </div>

                <div className="grid gap-4">
                  {[
                    { id: 'listAsTalent', label: 'Apparaître comme Talent (Staff)', icon: Users, desc: 'Pour être recruté sur des événements' },
                    { id: 'listAsProvider', label: 'Apparaître comme Prestataire', icon: Briefcase, desc: 'Pour offrir des services professionnels' },
                    { id: 'listAsSponsor', label: 'Apparaître comme Sponsor', icon: Heart, desc: 'Pour soutenir des événements' }
                  ].map((role) => (
                    <button 
                      key={role.id}
                      onClick={() => setFormData(prev => ({ ...prev, [role.id]: !prev[role.id as keyof typeof prev] }))}
                      className={`flex items-center justify-between p-5 rounded-2xl border transition-all ${formData[role.id as keyof typeof formData] ? 'border-blue-200 bg-blue-50/30' : 'border-gray-100 hover:border-gray-200'}`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`p-2.5 rounded-xl ${formData[role.id as keyof typeof formData] ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                          <role.icon size={20} />
                        </div>
                        <div className="text-left">
                          <div className="text-sm font-bold">{role.label}</div>
                          <div className="text-[11px] text-gray-500">{role.desc}</div>
                        </div>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${formData[role.id as keyof typeof formData] ? 'bg-blue-600 border-blue-600' : 'border-gray-200'}`}>
                        {formData[role.id as keyof typeof formData] && <CheckCircle2 size={16} className="text-white" />}
                      </div>
                    </button>
                  ))}
                </div>

                <div className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Slogan / Headline</label>
                    <input 
                      type="text" 
                      value={formData.headline}
                      onChange={(e) => setFormData(prev => ({ ...prev, headline: e.target.value }))}
                      placeholder="Ex: Photographe événementiel avec 10 ans d'expérience"
                      className="w-full px-5 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:border-blue-200 outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Bio professionnelle</label>
                    <textarea 
                      rows={4}
                      value={formData.bio}
                      onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                      placeholder="Décrivez votre parcours et ce que vous apportez aux événements..."
                      className="w-full px-5 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:border-blue-200 outline-none transition-all resize-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {(activeTab === 'talent' || activeTab === 'provider') && (
              <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-8 animate-in fade-in slide-in-from-bottom-2">
                <div className="pb-6 border-b border-gray-50">
                  <h2 className="text-xl font-bold">Détails Financiers & Compétences</h2>
                  <p className="text-sm text-gray-500 mt-1">Définissez vos tarifs et ce que vous proposez.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Taux Horaire</label>
                    <div className="relative">
                      <input 
                        type="number" 
                        value={formData.hourlyRate}
                        onChange={(e) => setFormData(prev => ({ ...prev, hourlyRate: Number(e.target.value) }))}
                        className="w-full px-5 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:border-blue-200 outline-none transition-all pl-10"
                      />
                      <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Taux Journalier</label>
                    <div className="relative">
                      <input 
                        type="number" 
                        value={formData.dailyRate}
                        onChange={(e) => setFormData(prev => ({ ...prev, dailyRate: Number(e.target.value) }))}
                        className="w-full px-5 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:border-blue-200 outline-none transition-all pl-10"
                      />
                      <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    </div>
                  </div>
                  {activeTab === 'talent' && (
                    <div className="space-y-2 sm:col-span-2">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Années d'expérience</label>
                      <input 
                        type="number"
                        min={0}
                        value={formData.experienceYears}
                        onChange={(e) => setFormData(prev => ({ ...prev, experienceYears: Number(e.target.value) }))}
                        className="w-full px-5 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:border-blue-200 outline-none transition-all"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Compétences / Services</label>
                  <div className="flex flex-wrap gap-2">
                    {(activeTab === 'talent' ? formData.skills : formData.servicesOffered).map((skill, i) => (
                      <span key={i} className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold flex items-center gap-2">
                        {skill}
                        <button
                          type="button"
                          onClick={() => {
                            const key = activeTab === 'talent' ? 'skills' : 'servicesOffered';
                            setFormData(prev => ({ ...prev, [key]: prev[key].filter((_, idx) => idx !== i) }));
                          }}
                          aria-label={`Retirer ${skill}`}
                        >
                          &times;
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key !== 'Enter') return;
                        e.preventDefault();
                        const val = newTag.trim();
                        if (!val) return;
                        const key = activeTab === 'talent' ? 'skills' : 'servicesOffered';
                        setFormData(prev => ({
                          ...prev,
                          [key]: prev[key].includes(val) ? prev[key] : [...prev[key], val],
                        }));
                        setNewTag('');
                      }}
                      placeholder={activeTab === 'talent' ? 'Ex: Photographie' : 'Ex: Traiteur'}
                      className="flex-1 px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:border-blue-200 outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const val = newTag.trim();
                        if (!val) return;
                        const key = activeTab === 'talent' ? 'skills' : 'servicesOffered';
                        setFormData(prev => ({
                          ...prev,
                          [key]: prev[key].includes(val) ? prev[key] : [...prev[key], val],
                        }));
                        setNewTag('');
                      }}
                      className="px-4 py-3 bg-white border border-gray-200 rounded-2xl text-xs font-bold text-gray-600 hover:border-blue-200 hover:text-blue-600 transition-all flex items-center gap-1.5"
                    >
                      <Plus size={14} /> Ajouter
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'sponsor' && (
              <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-8 animate-in fade-in slide-in-from-bottom-2">
                <div className="pb-6 border-b border-gray-50">
                  <h2 className="text-xl font-bold">Profil de Sponsoring</h2>
                  <p className="text-sm text-gray-500 mt-1">Informations pour les organisateurs cherchant du soutien.</p>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Nom de l'entreprise</label>
                    <input 
                      type="text" 
                      value={formData.companyName}
                      onChange={(e) => setFormData(prev => ({ ...prev, companyName: e.target.value }))}
                      className="w-full px-5 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:border-blue-200 outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Site web de l'entreprise</label>
                    <input 
                      type="url" 
                      value={formData.companyWebsite}
                      onChange={(e) => setFormData(prev => ({ ...prev, companyWebsite: e.target.value }))}
                      placeholder="https://..."
                      className="w-full px-5 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:border-blue-200 outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Secteur d'activité</label>
                    <input 
                      type="text" 
                      value={formData.industry}
                      onChange={(e) => setFormData(prev => ({ ...prev, industry: e.target.value }))}
                      className="w-full px-5 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:border-blue-200 outline-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Budget de sponsoring min.</label>
                    <input 
                      type="number" 
                      value={formData.minSponsorshipAmount}
                      onChange={(e) => setFormData(prev => ({ ...prev, minSponsorshipAmount: Number(e.target.value) }))}
                      className="w-full px-5 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:border-blue-200 outline-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
