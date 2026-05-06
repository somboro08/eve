import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import prisma from '@/lib/prisma';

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
    title: `Sponsors de l'événement - ${event?.name || 'Événement'}`,
  };
}

export default async function EventSponsorsPage({ params }: PageProps) {
  const { id: eventId } = await params;
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect('/auth/signin');
  }

  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { organizerId: true, name: true, sponsors: true },
  });

  if (!event) {
    notFound();
  }

  if (event.organizerId !== session.user.id) {
    redirect('/dashboard');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Sponsors pour {event.name}
          </h1>
          <p className="mt-2 text-gray-600">
            Gérez les sponsors assignés à votre événement.
          </p>
          <div className="mt-4">
            <Link
              href={`/events/${eventId}/recruitment/sponsors/search`}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              Rechercher des sponsors
            </Link>
          </div>
        </div>

        {event.sponsors.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm border">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Aucun sponsor assigné
            </h3>
            <p className="text-gray-600 max-w-md mx-auto">
              Il n'y a pas encore de sponsors assignés à cet événement. Utilisez la recherche pour trouver et recruter.
            </p>
          </div>
        ) : (
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <ul role="list" className="divide-y divide-gray-200">
              {event.sponsors.map((sponsor) => (
                <li key={sponsor.id} className="px-4 py-4 sm:px-6">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900">{sponsor.name}</p>
                    <p className="ml-2 flex-shrink-0 flex text-sm text-gray-500">
                      {sponsor.company}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}