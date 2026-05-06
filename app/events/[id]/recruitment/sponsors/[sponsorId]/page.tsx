import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import prisma from '@/lib/prisma';
import SponsorProfile from '@/components/recruitment/SponsorProfile';
import { CurrencyEuroIcon, BuildingOfficeIcon, LinkIcon } from '@heroicons/react/24/outline';
import { SponsorWithDetails } from '@/app/types';
import SendRecruitmentRequest from '@/components/recruitment/SendRecruitmentRequest';

interface PageProps {
  params: Promise<{ id: string; sponsorId: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id: eventId, sponsorId } = await params;
  const [event, sponsor] = await Promise.all([
    prisma.event.findUnique({
      where: { id: eventId },
      select: { name: true },
    }),
    prisma.sponsor.findUnique({
      where: { id: sponsorId },
      select: { name: true, company: true },
    }),
  ]);

  return {
    title: `${sponsor?.name} ${sponsor?.company ? `- ${sponsor.company}` : ''} | ${event?.name || 'Événement'}`,
  };
}

export default async function SponsorProfilePage({ params }: PageProps) {
  const { id: eventId, sponsorId } = await params;
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect('/auth/signin');
  }

  // Vérifier si l'utilisateur est l'organisateur
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { organizerId: true, name: true },
  });

  if (!event) {
    notFound();
  }

  if (event.organizerId !== session.user.id) {
    redirect('/dashboard');
  }

  // Récupérer le sponsor avec tous les détails
  const sponsor = await prisma.sponsor.findUnique({
    where: { id: sponsorId },
    include: {
      event: {
        include: {
          organizer: {
            select: {
              name: true,
              email: true,
              company: true,
              avatar: true,
            },
          },
        },
      },
      recruitmentRequests: {
        where: { eventId, targetType: 'SPONSOR' },
        take: 1,
      },
    },
  });

  if (!sponsor) {
    notFound();
  }

  // Récupérer les sponsors similaires
  const similarSponsors = await prisma.sponsor.findMany({
    where: {
      id: { not: sponsorId },
      // Filter by industries if available
      ...(sponsor.industries && sponsor.industries.length > 0 && {
        industries: { hasSome: sponsor.industries },
      }),
      // Consider filtering by budgetRange or companySize for more relevance
    },
    include: {
      event: {
        select: {
          name: true,
          organizer: {
            select: { name: true },
          },
        },
      },
    },
    take: 4,
  });

  // Vérifier si une demande existe déjà
  const existingRequest = sponsor.recruitmentRequests[0];

  const sponsorWithDetails: SponsorWithDetails = {
    ...sponsor,
    recruitmentRequests: existingRequest ? [existingRequest] : [],
  };

  const getCompanySizeLabel = (size?: string) => {
    switch (size) {
      case 'SMALL': return 'Petite entreprise';
      case 'MEDIUM': return 'Moyenne entreprise';
      case 'LARGE': return 'Grande entreprise';
      case 'ENTERPRISE': return 'Entreprise';
      default: return 'Taille non spécifiée';
    }
  };

  const getBudgetRangeLabel = (range?: string) => {
    switch (range) {
      case '0-1000': return '0-1 000€';
      case '1000-5000': return '1 000-5 000€';
      case '5000-10000': return '5 000-10 000€';
      case '10000+': return '10 000€+';
      default: return 'Budget non spécifié';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                <Link
                  href={`/events/${eventId}/recruitment/sponsors`}
                  className="hover:text-blue-600"
                >
                  ← Retour à la recherche
                </Link>
                <span>•</span>
                <Link
                  href={`/events/${eventId}/recruitment`}
                  className="hover:text-blue-600"
                >
                  Centre de recrutement
                </Link>
              </div>
              <h1 className="text-3xl font-bold text-gray-900">
                {sponsor.name}
              </h1>
              {sponsor.company && (
                <p className="mt-2 text-lg text-gray-600">{sponsor.company}</p>
              )}
            </div>
            
            <div className="flex flex-col sm:items-end gap-3">
              {existingRequest ? (
                <div className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  existingRequest.status === 'PENDING'
                    ? 'bg-yellow-100 text-yellow-800'
                    : existingRequest.status === 'ACCEPTED'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }`}>
                  Demande {existingRequest.status === 'PENDING' ? 'en attente' : 
                          existingRequest.status === 'ACCEPTED' ? 'acceptée' : 'refusée'}
                </div>
              ) : (
                <SendRecruitmentRequest
                  isOpen={false} // This component will trigger a modal, so it should not be open by default
                  onClose={() => {}}
                  targetType="SPONSOR"
                  targetId={sponsor.id}
                  targetName={sponsor.name}
                  eventId={eventId}
                >
                  <button className="px-6 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors shadow-sm">
                    Envoyer une demande de partenariat
                  </button>
                </SendRecruitmentRequest>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Colonne gauche - Profil */}
          <div className="lg:col-span-2 space-y-8">
            <SponsorProfile sponsor={sponsorWithDetails} eventId={eventId} />
            
            {/* You can add more specific sponsor-related components here, e.g., past collaborations, impact reports */}
          </div>

          {/* Colonne droite - Infos complémentaires */}
          <div className="space-y-6">
            {/* Informations Clés */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="font-semibold text-gray-900 mb-4">
                Informations Clés
              </h3>
              <div className="space-y-4">
                {sponsor.companySize && (
                  <div>
                    <div className="text-sm text-gray-500">Taille d&apos;entreprise</div>
                    <div className="font-medium text-gray-900">
                      {getCompanySizeLabel(sponsor.companySize)}
                    </div>
                  </div>
                )}
                
                {sponsor.budgetRange && (
                  <div>
                    <div className="text-sm text-gray-500">Budget de sponsoring</div>
                    <div className="font-medium text-gray-900">
                      {getBudgetRangeLabel(sponsor.budgetRange)}
                    </div>
                  </div>
                )}

                {sponsor.website && (
                  <div>
                    <div className="text-sm text-gray-500">Site web</div>
                    <a
                      href={sponsor.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline break-all"
                    >
                      {new URL(sponsor.website).hostname}
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Industries */}
            {sponsor.industries && sponsor.industries.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="font-semibold text-gray-900 mb-4">
                  Industries
                </h3>
                <div className="flex flex-wrap gap-2">
                  {sponsor.industries.map((industry, index) => (
                    <span
                      key={index}
                      className="px-3 py-1.5 bg-green-50 text-green-700 text-sm font-medium rounded-lg"
                    >
                      {industry}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Sponsor similaires */}
            {similarSponsors.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="font-semibold text-gray-900 mb-4">
                  Sponsors similaires
                </h3>
                <div className="space-y-3">
                  {similarSponsors.map((similar) => (
                    <Link
                      key={similar.id}
                      href={`/events/${eventId}/recruitment/sponsors/${similar.id}`}
                      className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="w-12 h-12 bg-gradient-to-br from-green-100 to-emerald-100 rounded-lg flex items-center justify-center">
                        <span className="font-semibold text-green-600">
                          {similar.name.charAt(0)}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-900 truncate">
                          {similar.name}
                        </div>
                        {similar.company && (
                          <div className="text-sm text-gray-600 truncate">
                            {similar.company}
                          </div>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
