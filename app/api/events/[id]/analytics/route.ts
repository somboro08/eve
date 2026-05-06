import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

// GET /api/events/[id]/analytics - Get mock analytics data for a specific event
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { id } = resolvedParams;

  try {
    const event = await prisma.event.findUnique({
      where: { id },
      select: { organizerId: true },
    });

    if (!event) {
      return NextResponse.json({ message: "Event not found." }, { status: 404 });
    }

    if (event.organizerId !== session.user.id) {
      return NextResponse.json(
        { message: "Forbidden: You are not the organizer of this event." },
        { status: 403 }
      );
    }

    // Return mock analytics data for now
    const mockAnalytics = {
      totalParticipants: 120,
      ticketsSold: 95,
      totalRevenue: 2500.75,
    };

    return NextResponse.json(mockAnalytics, { status: 200 });
  } catch (error) {
    console.error("Error fetching event analytics:", error);
    return NextResponse.json(
      { message: "Something went wrong while fetching event analytics." },
      { status: 500 }
    );
  }
}
