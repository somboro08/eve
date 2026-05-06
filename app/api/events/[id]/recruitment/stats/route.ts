import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import prisma from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: eventId } = await params;
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    // Vérifier si l'utilisateur est l'organisateur
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      select: { organizerId: true },
    });

    if (!event || event.organizerId !== session.user.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 403 });
    }

    // Récupérer les statistiques
    const [
      totalStaff,
      totalSponsors,
      totalProviders,
      pendingRequests,
      acceptedRequests,
      rejectedRequests,
    ] = await Promise.all([
      prisma.staff.count({ where: { eventId } }),
      prisma.sponsor.count({ where: { eventId } }),
      prisma.provider.count({ where: { eventId } }),
      prisma.recruitmentRequest.count({
        where: { eventId, status: 'PENDING' },
      }),
      prisma.recruitmentRequest.count({
        where: { eventId, status: 'ACCEPTED' },
      }),
      prisma.recruitmentRequest.count({
        where: { eventId, status: 'REJECTED' },
      }),
    ]);

    // Données mensuelles (derniers 6 mois)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyData = await prisma.$queryRaw<Array<{ month: string; count: number }>>`
      SELECT 
        TO_CHAR("createdAt", 'YYYY-MM') as month,
        COUNT(*) as count
      FROM "RecruitmentRequest"
      WHERE "eventId" = ${eventId}
        AND "createdAt" >= ${sixMonthsAgo}
      GROUP BY TO_CHAR("createdAt", 'YYYY-MM')
      ORDER BY month
    `;

    const monthlyApplications = monthlyData.map(item => ({
      month: new Date(item.month + '-01').toLocaleDateString('fr-FR', { month: 'short' }),
      applications: Number(item.count),
    }));

    return NextResponse.json({
      totalStaff,
      totalSponsors,
      totalProviders,
      pendingRequests,
      acceptedRequests,
      rejectedRequests,
      monthlyApplications,
    });
  } catch (error) {
    console.error('Error fetching recruitment stats:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
