'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  Users, 
  Star, 
  MapPin, 
  ChevronRight, 
  Search, 
  Filter, 
  DollarSign, 
  CheckCircle2,
  MessageSquare,
  UserPlus,
  Loader2,
  Briefcase,
  Mail
} from 'lucide-react';
import RecruitTalentButton from '@/components/marketplace/RecruitTalentButton';

interface MarketplaceProfile {
  id: string;
  userId: string;
  bio: string;
  headline: string;
  profilePictureUrl: string;
  skills: string[];
  hourlyRate: number;
  dailyRate: number;
  currency: string;
  availabilityStatus: string;
  user: {
    id?: string;
    name: string;
    image: string;
    email?: string | null;
    professionalTitle: string;
    staffListing?: { id: string } | null;
  }
}

export default function TalentMarketplace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [profiles, setProfiles] = useState<MarketplaceProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProfiles() {
      setLoading(true);
      try {
        // Pour l'instant on utilise un endpoint qui filtre listAsTalent=true
        const res = await fetch('/api/recruitment/marketplace-profiles?type=talent');
        if (res.ok) {
          const data = await res.json();
          setProfiles(data);
        }
      } catch (err) {
        setError("Impossible de charger les talents.");
      } finally {
        setLoading(false);
      }
    }
    fetchProfiles();
  }, [searchParams]);

  if (loading) return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-pulse">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="bg-white rounded-3xl border border-gray-100 p-8 h-80">
          <div className="w-16 h-16 bg-gray-100 rounded-2xl mb-6"></div>
          <div className="h-4 bg-gray-100 rounded w-3/4 mb-4"></div>
          <div className="h-3 bg-gray-100 rounded w-1/2"></div>
        </div>
      ))}
    </div>
  );

  if (profiles.length === 0) return (
    <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm">
      <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-300">
        <Users size={40} />
      </div>
      <h3 className="text-xl font-bold text-gray-900 mb-2">Aucun talent disponible</h3>
      <p className="text-gray-500 max-w-sm mx-auto">
        Soyez le premier à proposer vos services en configurant votre espace pro !
      </p>
      <Link href="/recruitment/profile" className="mt-8 inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all">
        Compléter mon profil
      </Link>
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {profiles.map((profile) => (
        <div key={profile.id} className="group bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-blue-500/5 transition-all flex flex-col overflow-hidden">
          <div className="p-8 flex-1">
            <div className="flex items-start justify-between mb-6">
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gray-100 border border-gray-100">
                  <img 
                    src={profile.profilePictureUrl || profile.user.image || "/default-avatar.png"} 
                    alt={profile.user.name} 
                    className="w-full h-full object-cover"
                  />
                </div>
                {profile.availabilityStatus === 'Available' && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                )}
              </div>
              <div className="flex flex-col items-end">
                <div className="text-lg font-bold text-blue-600">{profile.hourlyRate}€<span className="text-[10px] text-gray-400 font-medium">/h</span></div>
                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Tarif indicatif</div>
              </div>
            </div>

            <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors mb-1">
              {profile.user.name}
            </h3>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
              {profile.headline || profile.user.professionalTitle || "Talent EventFlow"}
            </p>

            <p className="text-sm text-gray-500 line-clamp-2 mb-6 leading-relaxed">
              {profile.bio || "Aucune description détaillée."}
            </p>

            <div className="flex flex-wrap gap-2">
              {profile.skills.slice(0, 3).map((skill, i) => (
                <span key={i} className="px-2.5 py-1 bg-gray-50 text-gray-600 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                  {skill}
                </span>
              ))}
              {profile.skills.length > 3 && (
                <span className="px-2.5 py-1 bg-gray-50 text-gray-400 rounded-lg text-[10px] font-bold">
                  +{profile.skills.length - 3}
                </span>
              )}
            </div>
          </div>

          <div className="p-6 bg-gray-50/50 border-t border-gray-50 flex gap-3">
            <Link 
              href={`/recruitment/marketplace/talent/${profile.id}`}
              className="flex-1 py-3 bg-white border border-gray-200 text-gray-700 rounded-xl text-xs font-bold hover:bg-gray-50 transition-all text-center"
            >
              Voir profil
            </Link>
            {profile.user.staffListing?.id ? (
              <RecruitTalentButton
                staffId={profile.user.staffListing.id}
                talentName={profile.user.name}
              />
            ) : profile.user.email ? (
              <a
                href={`mailto:${profile.user.email}?subject=${encodeURIComponent(
                  `Opportunité de collaboration — ${profile.user.name}`
                )}`}
                className="flex-1 py-3 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
              >
                <Mail size={14} /> Contacter
              </a>
            ) : (
              <span className="flex-1 py-3 text-center text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Contact indisponible
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
