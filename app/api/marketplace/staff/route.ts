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
    const role = searchParams.get('role') || '';
    const minExperience = searchParams.get('minExperience') || '';
    const maxRate = searchParams.get('maxRate') || '';
    const skills = searchParams.get('skills') || '';
    const available = searchParams.get('available'); // 'true' or 'false'
    const page = searchParams.get('page') || '1';

    const where: any = {};

    if (q) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { role: { contains: q, mode: 'insensitive' } },
        { experience: { contains: q, mode: 'insensitive' } },
      ];
    }

    if (role) {
      where.role = { contains: role, mode: 'insensitive' };
    }

    if (minExperience) {
      where.experience = { gte: minExperience };
    }

    if (maxRate) {
      where.hourlyRate = { lte: parseFloat(maxRate) };
    }

    if (skills) {
      const skillsArray = skills.split(',').map(s => s.trim());
      where.skills = { hasSome: skillsArray };
    }

    if (available !== null) { // Check if 'available' param is present
      where.isAvailable = available === 'true';
    } else {
      where.isAvailable = true; // Default to available staff in marketplace
    }

    // Exclude staff already assigned to an event
    where.eventId = null;

    const pageNumber = parseInt(page);
    const pageSize = 12;
    const skip = (pageNumber - 1) * pageSize;

    const [staff, totalCount] = await Promise.all([
      prisma.staff.findMany({
        where,
        select: { // Select specific fields to optimize payload
          id: true,
          name: true,
          role: true,
          email: true,
          isAvailable: true,
          hourlyRate: true,
          experience: true,
          skills: true,
          portfolioUrl: true,
          rating: true,
          reviewsCount: true,
          eventId: true, // Should be null for marketplace
          user: { select: { email: true } },
          // No need to include event details, as these are global staff
        },
        orderBy: { rating: 'desc' },
        skip,
        take: pageSize,
      }),
      prisma.staff.count({ where }),
    ]);

    // Popular skills for suggestions (global, not event-specific)
    const popularSkills = await prisma.$queryRaw<Array<{ skill: string; count: number }>>`
      SELECT UNNEST(skills) as skill, COUNT(*)::int as count
      FROM "Staff"
      WHERE "eventId" IS NULL -- Only count skills from unassigned staff
      GROUP BY skill
      ORDER BY count DESC
      LIMIT 10
    `;

    return NextResponse.json({
      staff,
      totalCount,
      popularSkills,
    });
  } catch (error) {
    console.error('Error fetching global staff marketplace:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
