import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import prisma from '@/lib/prisma';
import { RecruitmentRequest } from '@prisma/client';
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ClockIcon,
  UserGroupIcon,
  BuildingOfficeIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';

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
    title: `Demandes envoyées - ${event?.name || 'Événement'}`,
  };
}

export default async function SentRecruitmentRequestsPage({ params }: PageProps) {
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

  // Fetch sent requests for this event and sender
  const sentRequests = await prisma.recruitmentRequest.findMany({
    where: {
      eventId,
      senderId: session.user.id,
    },
    include: {
      event: {
        select: { name: true },
      },
      sender: {
        select: { name: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  // Hydrate target details (Staff, Sponsor, Provider) for each request
  const requestsWithTargetDetails = await Promise.all(
    sentRequests.map(async (request) => {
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
            Mes demandes envoyées pour {event.name}
          </h1>
          <p className="mt-2 text-gray-600">
            Suivez le statut de toutes vos demandes de recrutement et de partenariat.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {requestsWithTargetDetails.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm border">
            <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              📬
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Aucune demande envoyée
            </h3>
            <p className="text-gray-600 max-w-md mx-auto">
              Vous n&apos;avez pas encore envoyé de demande de recrutement ou de partenariat pour cet événement.
            </p>
            <div className="mt-6">
              <Link
                href={`/events/${eventId}/recruitment/staff`}
                className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                Commencer à recruter
              </Link>
            </div>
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
                        {getTargetName(request)}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {request.targetType === 'STAFF' ? 'Staff' : request.targetType === 'SPONSOR' ? 'Sponsor' : 'Prestataire'}
                        {getTargetDescription(request) && ` - ${getTargetDescription(request)}`}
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
                    Votre message :{' '}
                    <span className="italic">{request.message || 'Aucun message.'}</span>
                  </p>
                  {request.response && (
                    <p className="mt-2 text-gray-700 text-sm border-t pt-2">
                      Réponse :{' '}
                      <span className="italic">{request.response}</span>
                    </p>
                  )}
                  <p className="mt-2 text-xs text-gray-500">
                    Envoyé le {new Date(request.createdAt).toLocaleDateString('fr-FR')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
