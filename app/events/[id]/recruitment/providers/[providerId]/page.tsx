import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import prisma from '@/lib/prisma';
import ProviderProfile from '@/components/recruitment/ProviderProfile';
import { CurrencyEuroIcon, AcademicCapIcon, TagIcon } from '@heroicons/react/24/outline';
import { ProviderWithDetails } from '@/app/types';
import SendRecruitmentRequest from '@/components/recruitment/SendRecruitmentRequest';

interface PageProps {
  params: Promise<{ id: string; providerId: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id: eventId, providerId } = await params;
  const [event, provider] = await Promise.all([
    prisma.event.findUnique({
      where: { id: eventId },
      select: { name: true },
    }),
    prisma.provider.findUnique({
      where: { id: providerId },
      select: { name: true, serviceType: true },
    }),
  ]);

  return {
    title: `${provider?.name} ${provider?.serviceType && provider.serviceType.length > 0 ? `- ${provider.serviceType.join(', ')}` : ''} | ${event?.name || 'Événement'}`,
  };
}

export default async function ProviderProfilePage({ params }: PageProps) {
  const { id: eventId, providerId } = await params;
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

  // Récupérer le prestataire avec tous les détails
  const provider = await prisma.provider.findUnique({
    where: { id: providerId },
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
        where: { eventId, targetType: 'PROVIDER' },
        take: 1,
      },
    },
  });

  if (!provider) {
    notFound();
  }

  // Récupérer les prestataires similaires
  const similarProviders = await prisma.provider.findMany({
    where: {
      id: { not: providerId },
      // Filter by serviceType or certifications for more relevance
      ...(provider.serviceType && provider.serviceType.length > 0 && {
        serviceType: { hasSome: provider.serviceType },
      }),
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
  const existingRequest = provider.recruitmentRequests[0];

  const providerWithDetails: ProviderWithDetails = {
    ...provider,
    recruitmentRequests: existingRequest ? [existingRequest] : [],
  };

  const getPricingLabel = (pricing?: string) => {
    switch (pricing) {
      case 'HOURLY': return 'Tarif horaire';
      case 'DAILY': return 'Tarif journalier';
      case 'PROJECT': return 'Forfait projet';
      default: return 'Tarif non spécifié';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                <Link
                  href={`/events/${eventId}/recruitment/providers`}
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
                {provider.name}
              </h1>
              {provider.serviceType && provider.serviceType.length > 0 && (
                <p className="mt-2 text-lg text-gray-600">{provider.serviceType.join(', ')}</p>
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
                  targetType="PROVIDER"
                  targetId={provider.id}
                  targetName={provider.name}
                  eventId={eventId}
                >
                  <button className="px-6 py-3 bg-orange-600 text-white font-medium rounded-lg hover:bg-orange-700 transition-colors shadow-sm">
                    Envoyer une demande de service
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
            <ProviderProfile provider={providerWithDetails} eventId={eventId} />
            
            {/* You can add more specific provider-related components here, e.g., portfolio, client testimonials */}
          </div>

          {/* Colonne droite - Infos complémentaires */}
          <div className="space-y-6">
            {/* Informations de tarification */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="font-semibold text-gray-900 mb-4">
                Tarification
              </h3>
              <div className="space-y-4">
                {provider.pricing && (
                  <div>
                    <div className="text-sm text-gray-500">Type de tarification</div>
                    <div className="font-medium text-gray-900">
                      {getPricingLabel(provider.pricing)}
                    </div>
                  </div>
                )}
                
                {(provider.minBudget || provider.maxBudget) && (
                  <div>
                    <div className="text-sm text-gray-500">Budget estimé</div>
                    <div className="font-medium text-gray-900">
                      {provider.minBudget && `${parseFloat(provider.minBudget.toString())}€`}
                      {provider.minBudget && provider.maxBudget && ' - '}
                      {provider.maxBudget && `${parseFloat(provider.maxBudget.toString())}€`}
                      {!provider.minBudget && !provider.maxBudget && 'Sur devis'}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Certifications */}
            {provider.certifications && provider.certifications.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="font-semibold text-gray-900 mb-4">
                  Certifications
                </h3>
                <div className="flex flex-wrap gap-2">
                  {provider.certifications.map((cert, index) => (
                    <span
                      key={index}
                      className="px-3 py-1.5 bg-orange-50 text-orange-700 text-sm font-medium rounded-lg"
                    >
                      {cert}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Prestataires similaires */}
            {similarProviders.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="font-semibold text-gray-900 mb-4">
                  Prestataires similaires
                </h3>
                <div className="space-y-3">
                  {similarProviders.map((similar) => (
                    <Link
                      key={similar.id}
                      href={`/events/${eventId}/recruitment/providers/${similar.id}`}
                      className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="w-12 h-12 bg-gradient-to-br from-orange-100 to-amber-100 rounded-lg flex items-center justify-center">
                        <span className="font-semibold text-orange-600">
                          {similar.name.charAt(0)}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-900 truncate">
                          {similar.name}
                        </div>
                        {similar.serviceType && similar.serviceType.length > 0 && (
                          <div className="text-sm text-gray-600 truncate">
                            {similar.serviceType.join(', ')}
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
