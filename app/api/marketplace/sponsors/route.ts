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
    const industry = searchParams.get('industry') || '';
    const companySize = searchParams.get('companySize') || '';
    const budgetRange = searchParams.get('budgetRange') || '';
    const page = searchParams.get('page') || '1';

    const where: any = {};

    if (q) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { company: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ];
    }

    if (industry) {
      where.industries = { has: industry };
    }

    if (companySize) {
      where.companySize = companySize;
    }

    if (budgetRange) {
      where.budgetRange = budgetRange;
    }

    // Exclude sponsors already assigned to an event, and hidden listings
    where.eventId = null;
    where.isListed = true;

    const pageNumber = parseInt(page);
    const pageSize = 12;
    const skip = (pageNumber - 1) * pageSize;

    const [sponsors, totalCount] = await Promise.all([
      prisma.sponsor.findMany({
        where,
        select: {
          id: true,
          name: true,
          company: true,
          description: true,
          email: true,
          companySize: true,
          budgetRange: true,
          industries: true,
          website: true,
          logoUrl: true,
          eventId: true, // Should be null for marketplace
          user: { select: { email: true } },
        },
        orderBy: { createdAt: 'desc' }, // Or another relevant field
        skip,
        take: pageSize,
      }),
      prisma.sponsor.count({ where }),
    ]);

    // Popular industries for suggestions (global)
    const popularIndustries = await prisma.$queryRaw<Array<{ industry: string; count: number }>>`
      SELECT UNNEST(industries) as industry, COUNT(*)::int as count
      FROM "Sponsor"
      WHERE "eventId" IS NULL AND "isListed" = true
      GROUP BY 1
      ORDER BY count DESC
      LIMIT 10
    `;

    return NextResponse.json({
      sponsors,
      totalCount,
      popularIndustries,
    });
  } catch (error) {
    console.error('Error fetching global sponsor marketplace:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
