import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import prisma from '@/lib/prisma';
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ClockIcon,
  UserGroupIcon,
  BuildingOfficeIcon,
  SparklesIcon,
}
 from '@heroicons/react/24/outline';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const event = await prisma.event.findUnique({
    where: { id },
    select: { name: true },
  });

  return {
    title: `Demandes reçues - ${event?.name || 'Événement'}`,
  };
}

export default async function ReceivedRecruitmentRequestsPage({ params }: PageProps) {
  const { id: eventId } = await params;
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

  // Fetch received requests for this event (where the organizer is the current user)
  const receivedRequests = await prisma.recruitmentRequest.findMany({
    where: {
      eventId,
      event: {
        organizerId: session.user.id,
      },
    },
    include: {
      event: {
        select: { name: true },
      },
      sender: {
        select: { name: true, email: true, avatar: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  // Hydrate target details (Staff, Sponsor, Provider) for each request
  const requestsWithTargetDetails = await Promise.all(
    receivedRequests.map(async (request) => {
      let targetDetails: any = null;
      if (request.targetType === 'STAFF') {
        targetDetails = await prisma.staff.findUnique({
          where: { id: request.targetId },
          select: { name: true, role: true },
        });
      } else if (request.targetType === 'SPONSOR') {
        targetDetails = await prisma.sponsor.findUnique({
          where: { id: request.targetId },
          select: { name: true, company: true },
        });
      } else if (request.targetType === 'PROVIDER') {
        targetDetails = await prisma.provider.findUnique({
          where: { id: request.targetId },
          select: { name: true, serviceType: true },
        });
      }
      return { ...request, targetDetails };
    })
  );

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ACCEPTED':
        return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
      case 'REJECTED':
        return <ExclamationCircleIcon className="w-5 h-5 text-red-500" />;
      case 'PENDING':
      default:
        return <ClockIcon className="w-5 h-5 text-yellow-500" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'ACCEPTED':
        return 'Acceptée';
      case 'REJECTED':
        return 'Refusée';
      case 'PENDING':
      default:
        return 'En attente';
    }
  };

  const getTargetTypeIcon = (targetType: string) => {
    switch (targetType) {
      case 'STAFF':
        return <UserGroupIcon className="w-5 h-5 text-purple-500" />;
      case 'SPONSOR':
        return <BuildingOfficeIcon className="w-5 h-5 text-green-500" />;
      case 'PROVIDER':
        return <SparklesIcon className="w-5 h-5 text-orange-500" />;
      default:
        return null;
    }
  };

  const getTargetName = (request: any) => {
    if (!request.targetDetails) return 'Cible inconnue';
    if (request.targetType === 'STAFF') return request.targetDetails.name;
    if (request.targetType === 'SPONSOR') return request.targetDetails.name;
    if (request.targetType === 'PROVIDER') return request.targetDetails.name;
    return 'Cible inconnue';
  };

  const getTargetDescription = (request: any) => {
    if (!request.targetDetails) return '';
    if (request.targetType === 'STAFF') return request.targetDetails.role;
    if (request.targetType === 'SPONSOR') return request.targetDetails.company;
    if (request.targetType === 'PROVIDER') return request.targetDetails.serviceType?.join(', ');
    return '';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
            <Link
              href={`/events/${eventId}/recruitment/requests`}
              className="hover:text-blue-600"
            >
              ← Retour aux demandes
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
            Demandes reçues pour {event.name}
          </h1>
          <p className="mt-2 text-gray-600">
            Gérez les demandes de collaboration et de service pour votre événement.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {requestsWithTargetDetails.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm border">
            <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              📥
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Aucune demande reçue
            </h3>
            <p className="text-gray-600 max-w-md mx-auto">
              Il n&apos;y a pas encore de demandes de recrutement ou de partenariat pour votre événement.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {requestsWithTargetDetails.map((request) => (
              <div
                key={request.id}
                className="bg-white rounded-xl shadow-sm border p-5 flex items-start space-x-4"
              >
                <div
                  className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${
                    request.targetType === 'STAFF'
                      ? 'bg-purple-100'
                      : request.targetType === 'SPONSOR'
                      ? 'bg-green-100'
                      : 'bg-orange-100'
                  }`}
                >
                  {getTargetTypeIcon(request.targetType)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        Demande pour {getTargetName(request)}
                      </h3>
                      <p className="text-sm text-gray-600">
                        De : <span className="font-medium">{request.sender.name}</span>{' '}
                        (<span className="italic">{request.sender.email}</span>)
                      </p>
                    </div>
                    <div
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${
                        request.status === 'ACCEPTED'
                          ? 'bg-green-100 text-green-800'
                          : request.status === 'REJECTED'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {getStatusIcon(request.status)}
                      <span>{getStatusLabel(request.status)}</span>
                    </div>
                  </div>
                  <p className="mt-3 text-gray-700 text-sm">
                    Message :{' '}
                    <span className="italic">{request.message || 'Aucun message.'}</span>
                  </p>
                  {request.response && (
                    <p className="mt-2 text-gray-700 text-sm border-t pt-2">
                      Votre réponse :{' '}
                      <span className="italic">{request.response}</span>
                    </p>
                  )}
                  <div className="mt-2 text-xs text-gray-500">
                    Reçu le {new Date(request.createdAt).toLocaleDateString('fr-FR')}
                  </div>
                  {request.status === 'PENDING' && (
                    <div className="mt-4 flex gap-3">
                      <button className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors">
                        Accepter
                      </button>
                      <button className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors">
                        Refuser
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
