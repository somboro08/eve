import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q') || '';
    const serviceType = searchParams.get('serviceType') || '';
    const pricing = searchParams.get('pricing') || '';
    const minBudget = searchParams.get('minBudget') || '';
    const maxBudget = searchParams.get('maxBudget') || '';
    const certifications = searchParams.get('certifications') || '';
    const page = searchParams.get('page') || '1';

    const where: any = {};

    if (q) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { serviceType: { has: q } },
      ];
    }

    if (serviceType) {
      where.serviceType = { has: serviceType };
    }

    if (pricing) {
      where.pricing = pricing;
    }

    if (minBudget) {
      where.minBudget = { gte: parseFloat(minBudget) };
    }

    if (maxBudget) {
      where.maxBudget = { lte: parseFloat(maxBudget) };
    }

    if (certifications) {
      const certsArray = certifications.split(',').map(c => c.trim());
      where.certifications = { hasSome: certsArray };
    }

    // Exclude providers already assigned to an event, and hidden listings
    where.eventId = null;
    where.isListed = true;

    const pageNumber = parseInt(page);
    const pageSize = 12;
    const skip = (pageNumber - 1) * pageSize;

    const [providers, totalCount] = await Promise.all([
      prisma.provider.findMany({
        where,
        select: {
          id: true,
          name: true,
          description: true,
          serviceType: true,
          email: true,
          pricing: true,
          minBudget: true,
          maxBudget: true,
          rating: true,
          reviewsCount: true,
          certifications: true,
          eventId: true, // Should be null for marketplace
          user: { select: { email: true } },
        },
        orderBy: { rating: 'desc' }, // Or another relevant field
        skip,
        take: pageSize,
      }),
      prisma.provider.count({ where }),
    ]);

    // Popular service types
    const popularServiceTypes = await prisma.$queryRaw<Array<{ service: string; count: number }>>`
      SELECT UNNEST("serviceType") as service, COUNT(*)::int as count
      FROM "Provider"
      WHERE "eventId" IS NULL AND "isListed" = true
      GROUP BY service
      ORDER BY count DESC
      LIMIT 10
    `;

    // Popular certifications
    const popularCertifications = await prisma.$queryRaw<Array<{ certification: string; count: number }>>`
      SELECT UNNEST(certifications) as certification, COUNT(*)::int as count
      FROM "Provider"
      WHERE "eventId" IS NULL AND "isListed" = true
      GROUP BY certification
      ORDER BY count DESC
      LIMIT 10
    `;


    return NextResponse.json({
      providers,
      totalCount,
      popularServiceTypes,
      popularCertifications,
    });
  } catch (error) {
    console.error('Error fetching global provider marketplace:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
