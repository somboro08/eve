import GlobalDashboard from '@/components/recruitment/GlobalDashboard';
import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';

export const metadata: Metadata = {
  title: 'Tableau de bord Global de Recrutement',
  description: 'Vue d\'ensemble de toutes les activités de recrutement sur EventFlow Pro.',
};

export default async function GlobalRecruitmentDashboardPage() {
  const session = await getServerSession(authOptions);

  // Rediriger si l\'utilisateur n\'est pas authentifié
  if (!session?.user?.id) {
    redirect('/auth/signin');
  }

  // Pour un tableau de bord global, on pourrait vérifier si l\'utilisateur a des droits d\'administrateur
  // ou si c\'est un organisateur pour voir l\'ensemble de ses événements.
  // Pour l\'instant, on suppose que tout organisateur peut accéder à son dashboard global.

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <GlobalDashboard />
      </div>
    </div>
  );
}
