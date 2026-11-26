import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { notFound, redirect } from 'next/navigation';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import prisma from '@/lib/prisma';
import RequestsDashboard from '@/components/recruitment/RequestsDashboard';
import RequestsStats from '@/components/recruitment/RequestsStats';

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const event = await prisma.event.findUnique({
    where: { id },
    select: { name: true },
  });

  return {
    title: `Gestion des Demandes - ${event?.name || 'Événement'}`,
  };
}

export default async function RequestsManagementPage({ params, searchParams }: PageProps) {
  const { id: eventId } = await params;
  const resolvedSearchParams = await searchParams;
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

  // Récupérer les paramètres
  const {
    status = '',
    type = '',
    page = '1',
  } = resolvedSearchParams;

  // Construire les filtres
  const where: any = { eventId };

  if (status) {
    where.status = status;
  }

  if (type) {
    where.targetType = type;
  }

  // Pagination
  const pageNumber = parseInt(page as string) || 1;
  const pageSize = 20;
  const skip = (pageNumber - 1) * pageSize;

  // Récupérer les demandes
  const [requests, totalCount] = await Promise.all([
    prisma.recruitmentRequest.findMany({
      where,
      include: {
        sender: {
          select: {
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: pageSize,
    }),
    prisma.recruitmentRequest.count({ where }),
  ]);

  // Récupérer les détails des cibles
  const requestsWithDetails = (await Promise.all(
    requests.map(async (request) => {
      let targetDetails = null;

      switch (request.targetType) {
        case 'STAFF':
          targetDetails = await prisma.staff.findUnique({
            where: { id: request.targetId },
            select: {
              name: true,
              role: true,
              email: true,
              phone: true,
            },
          });
          break;
        case 'SPONSOR':
          targetDetails = await prisma.sponsor.findUnique({
            where: { id: request.targetId },
            select: {
              name: true,
              company: true,
              email: true,
            },
          });
          break;
        case 'PROVIDER':
          targetDetails = await prisma.provider.findUnique({
            where: { id: request.targetId },
            select: {
              name: true,
              serviceType: true,
              email: true,
            },
          });
          break;
      }

      return {
        ...request,
        targetDetails,
      };
    })
  )) as import('@/app/types').RecruitmentRequestWithDetails[];

  // Statistiques
  const stats = await prisma.$queryRaw<Array<{ status: string; type: string; count: number }>>`
    SELECT status, "targetType" as type, COUNT(*) as count
    FROM "RecruitmentRequest"
    WHERE "eventId" = ${eventId}
    GROUP BY status, "targetType"
    ORDER BY status, type
  `;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Gestion des Demandes - {event.name}
          </h1>
          <p className="mt-2 text-gray-600">
            Suivez et gérez toutes vos demandes de recrutement
          </p>
        </div>

        {/* Statistiques */}
        <div className="mb-8">
          <RequestsStats
            eventId={eventId}
            stats={stats}
          />
        </div>

        {/* Tableau des demandes */}
        <RequestsDashboard
          requests={requestsWithDetails}
          eventId={eventId}
          totalCount={totalCount}
          currentPage={pageNumber}
          pageSize={pageSize}
          searchParams={resolvedSearchParams}
        />

        {/* Conseils */}
        <div className="mt-12 bg-blue-50 rounded-2xl border border-blue-200 p-8">
          <h2 className="text-xl font-bold text-blue-900 mb-4">
            💡 Bonnes pratiques de gestion
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="space-y-2">
              <h3 className="font-semibold text-blue-800">Réponse rapide</h3>
              <p className="text-sm text-blue-700">
                Répondez dans les 48h pour maximiser vos chances
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-blue-800">Communication claire</h3>
              <p className="text-sm text-blue-700">
                Soyez précis sur les attentes et les conditions
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-blue-800">Suivi régulier</h3>
              <p className="text-sm text-blue-700">
                Mettez à jour le statut des demandes régulièrement
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}