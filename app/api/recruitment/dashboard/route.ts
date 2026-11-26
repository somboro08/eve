import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    // This dashboard is global, so it should show stats for all events
    // created by the current organizer.
    const organizerId = session.user.id;

    // Fetch parameters for time range
    const { searchParams } = new URL(request.url);
    const timeRange = searchParams.get('range') || 'month'; // 'week', 'month', 'quarter', 'year'

    let startDate: Date;
    const now = new Date();
    switch (timeRange) {
      case 'week':
        startDate = new Date(now.setDate(now.getDate() - 7));
        break;
      case 'month':
        startDate = new Date(now.setMonth(now.getMonth() - 1));
        break;
      case 'quarter':
        startDate = new Date(now.setMonth(now.getMonth() - 3));
        break;
      case 'year':
        startDate = new Date(now.setFullYear(now.getFullYear() - 1));
        break;
      default:
        startDate = new Date(now.setMonth(now.getMonth() - 1)); // Default to month
        break;
    }

    // Get all events by this organizer
    const events = await prisma.event.findMany({
      where: {
        organizerId: organizerId,
        date: { gte: startDate }, // Filter events within the time range
      },
      select: {
        id: true,
        budget: true, // Assuming budget exists on Event model
      },
    });

    const eventIds = events.map(event => event.id);

    // Calculate total budget from events
    const totalBudget = events.reduce((sum, event) => sum + (event.budget || 0), 0);

    // Fetch recruitment requests for these events within the time range
    const recruitmentRequests = await prisma.recruitmentRequest.findMany({
      where: {
        eventId: { in: eventIds },
        createdAt: { gte: startDate },
      },
      select: {
        id: true,
        status: true,
        targetType: true,
        eventId: true,
      },
    });

    const totalRequests = recruitmentRequests.length;
    const acceptedRequests = recruitmentRequests.filter(req => req.status === 'ACCEPTED').length;
    const acceptanceRate = totalRequests > 0 ? (acceptedRequests / totalRequests) * 100 : 0;

    // Active recruitments - number of distinct events with PENDING requests
    const activeRecruitments = new Set(
      recruitmentRequests
        .filter(req => req.status === 'PENDING')
        .map(req => req.eventId)
    ).size;

    // Top needed roles (example - would need more sophisticated logic to calculate real "needed" roles)
    // This example will count targetTypes of PENDING requests
    const topNeededRolesMap: { [key: string]: number } = {};
    recruitmentRequests
      .filter(req => req.status === 'PENDING')
      .forEach(req => {
        topNeededRolesMap[req.targetType] = (topNeededRolesMap[req.targetType] || 0) + 1;
      });

    const topNeededRoles = Object.entries(topNeededRolesMap)
      .sort(([, countA], [, countB]) => countB - countA)
      .map(([role, count]) => ({ role, count }));

    // Monthly growth (placeholder for now, actual calculation would compare current period to previous)
    const monthlyGrowth = 15; // Example value

    return NextResponse.json({
      totalEvents: events.length,
      activeRecruitments: activeRecruitments,
      totalRequests: totalRequests,
      acceptanceRate: parseFloat(acceptanceRate.toFixed(2)),
      totalBudget: parseFloat(totalBudget.toFixed(2)),
      topNeededRoles: topNeededRoles,
      monthlyGrowth: monthlyGrowth,
    });
  } catch (error) {
    console.error('Error fetching global dashboard stats:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
