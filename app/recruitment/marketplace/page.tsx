'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import TalentMarketplace from '@/app/recruitment/marketplace/TalentMarketplace';
import ProviderMarketplace from '@/components/marketplace/ProviderMarketplace';
import SponsorMarketplace from '@/components/marketplace/SponsorMarketplace';
import StaffMarketplace from '@/components/marketplace/StaffMarketplace';
import { Users, Briefcase, Heart, Star, LayoutGrid, Search, Filter } from 'lucide-react';

type MarketplaceTab = 'talent' | 'providers' | 'sponsors' | 'staff';

export default function RecruitmentMarketplacePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-500">Chargement du marketplace...</div>}>
      <RecruitmentMarketplaceContent />
    </Suspense>
  );
}

function RecruitmentMarketplaceContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedTab = searchParams.get('tab') as MarketplaceTab | null;
  const [activeTab, setActiveTab] = useState<MarketplaceTab>(
    requestedTab && ['talent', 'providers', 'sponsors', 'staff'].includes(requestedTab)
      ? requestedTab
      : 'talent'
  );

  useEffect(() => {
    const next = searchParams.get('tab') as MarketplaceTab | null;
    if (next && ['talent', 'providers', 'sponsors', 'staff'].includes(next)) {
      setActiveTab(next);
    }
  }, [searchParams]);

  const tabs = [
    { id: 'talent', label: 'Talents (Staff)', icon: Users, desc: 'Recrutez pour vos événements' },
    { id: 'providers', label: 'Prestataires', icon: Briefcase, desc: 'Services événementiels pro' },
    { id: 'sponsors', label: 'Sponsors', icon: Heart, desc: 'Trouvez du financement' },
    { id: 'staff', label: 'Staff Général', icon: LayoutGrid, desc: 'Main d\'œuvre & Logistique' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-jost pb-20">
      
      {/* Hero Section */}
      <section className="bg-white border-b border-gray-100 pt-16 pb-12 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            Marketplace de <span className="text-blue-600">Recrutement</span>
          </h1>
          <p className="text-gray-500 max-w-2xl mx-auto text-lg">
            Trouvez les meilleurs talents, prestataires et sponsors pour transformer vos événements en succès mémorables.
          </p>
        </div>
      </section>

      {/* Tabs Navigation */}
      <nav className="sticky top-16 z-30 bg-white/80 backdrop-blur-md border-b border-gray-200 px-6 overflow-x-auto no-scrollbar">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-1 h-16">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as MarketplaceTab);
                router.replace(`/recruitment/marketplace?tab=${tab.id}`, { scroll: false });
              }}
              className={`flex items-center gap-3 h-full px-6 border-b-2 transition-all text-sm font-semibold whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600 bg-blue-50/50'
                  : 'border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <tab.icon size={18} />
              <div className="text-left hidden md:block">
                <div className="leading-none mb-0.5">{tab.label}</div>
              </div>
              <span className="md:hidden">{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-10">
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
          {activeTab === 'talent' && <TalentMarketplace />}
          {activeTab === 'providers' && <ProviderMarketplace />}
          {activeTab === 'sponsors' && <SponsorMarketplace />}
          {activeTab === 'staff' && <StaffMarketplace />}
        </div>
      </main>
    </div>
  );
}
