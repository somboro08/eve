import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import prisma from '@/lib/prisma';
import StaffProfile from '@/components/recruitment/StaffProfile';
import StaffPortfolio from '@/components/recruitment/StaffPortfolio';
import StaffReviews from '@/components/recruitment/StaffReviews';
import RecruitmentRequestButton from '@/components/recruitment/RecruitmentRequestButton';

interface PageProps {
  params: Promise<{ id: string; staffId: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id: eventId, staffId } = await params;
  const [event, staff] = await Promise.all([
    prisma.event.findUnique({
      where: { id: eventId },
      select: { name: true },
    }),
    prisma.staff.findUnique({
      where: { id: staffId },
      select: { name: true, role: true },
    }),
  ]);

  return {
    title: `${staff?.name} - ${staff?.role} | ${event?.name || 'Événement'}`,
  };
}

export default async function StaffProfilePage({ params }: PageProps) {
  const { id: eventId, staffId } = await params;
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

  // Récupérer le staff avec tous les détails
  const staff = await prisma.staff.findUnique({
    where: { id: staffId },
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
        where: { eventId },
        take: 1,
      },
    },
  });

  if (!staff) {
    notFound();
  }

  // Récupérer les avis
  const reviews = await prisma.staffReview.findMany({
    where: { staffId },
    include: {
      reviewer: {
        select: {
          name: true,
          avatar: true,
          company: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 10,
  });

  // Récupérer les événements similaires
  const similarStaff = await prisma.staff.findMany({
    where: {
      id: { not: staffId },
      role: staff.role,
      isAvailable: true,
      skills: { hasSome: staff.skills || [] },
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
  const existingRequest = staff.recruitmentRequests[0];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                <Link
                  href={`/events/${eventId}/recruitment/staff`}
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
                {staff.name}
              </h1>
              <p className="mt-2 text-lg text-gray-600">{staff.role}</p>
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
                <RecruitmentRequestButton
                  eventId={eventId}
                  targetType="STAFF"
                  targetId={staffId}
                  targetName={staff.name}
                  className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                />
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
            <StaffProfile staff={staff} eventId={eventId} />
            
            {staff.portfolioUrl && (
              <StaffPortfolio portfolioUrl={staff.portfolioUrl} />
            )}
            
            <StaffReviews
              staffId={staffId}
              reviews={reviews}
              averageRating={staff.rating || 0}
              reviewsCount={staff.reviewsCount || 0}
            />
          </div>

          {/* Colonne droite - Infos complémentaires */}
          <div className="space-y-6">
            {/* Tarifs et disponibilité */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="font-semibold text-gray-900 mb-4">
                Tarifs & Disponibilité
              </h3>
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-gray-500">Tarif horaire</div>
                  <div className="text-2xl font-bold text-gray-900">
                    {staff.hourlyRate ? `${parseFloat(staff.hourlyRate.toString())}€` : 'Sur devis'}
                  </div>
                </div>
                
                <div>
                  <div className="text-sm text-gray-500">Disponibilité</div>
                  <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
                    staff.isAvailable
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    <div className={`w-2 h-2 rounded-full ${
                      staff.isAvailable ? 'bg-green-500' : 'bg-red-500'
                    }`}></div>
                    {staff.isAvailable ? 'Disponible immédiatement' : 'Indisponible'}
                  </div>
                </div>
              </div>
            </div>

            {/* Compétences */}
            {staff.skills && staff.skills.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="font-semibold text-gray-900 mb-4">
                  Compétences
                </h3>
                <div className="flex flex-wrap gap-2">
                  {staff.skills.map((skill, index) => (
                    <span
                      key={index}
                      className="px-3 py-1.5 bg-blue-50 text-blue-700 text-sm font-medium rounded-lg"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Événement actuel */}
            {staff.event && (
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="font-semibold text-gray-900 mb-4">
                  Événement actuel
                </h3>
                <div className="space-y-3">
                  <div>
                    <div className="text-sm text-gray-500">Événement</div>
                    <div className="font-medium">{staff.event.name}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Organisateur</div>
                    <div className="flex items-center gap-3 mt-2">
                      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                        <span className="font-semibold text-gray-600">
                          {(staff.event.organizer.name || '?').charAt(0)}
                        </span>
                      </div>
                      <div>
                        <div className="font-medium">{staff.event.organizer.name}</div>
                        {staff.event.organizer.company && (
                          <div className="text-sm text-gray-600">
                            {staff.event.organizer.company}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Staff similaires */}
            {similarStaff.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="font-semibold text-gray-900 mb-4">
                  Professionnels similaires
                </h3>
                <div className="space-y-3">
                  {similarStaff.map((similar) => (
                    <Link
                      key={similar.id}
                      href={`/events/${eventId}/recruitment/staff/${similar.id}`}
                      className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-blue-100 rounded-full flex items-center justify-center">
                        <span className="font-semibold text-purple-600">
                          {similar.name.charAt(0)}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-900 truncate">
                          {similar.name}
                        </div>
                        <div className="text-sm text-gray-600 truncate">
                          {similar.role}
                        </div>
                      </div>
                      <div className="text-sm font-medium text-blue-600">
                        {similar.hourlyRate ? `${parseFloat(similar.hourlyRate.toString())}€` : ''}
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
