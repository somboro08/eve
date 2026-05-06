import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

interface RouteParams {
  params: Promise<{ eventSponsorId: string }>;
}

// Helper to check if the user is the organizer
async function checkOrganizerAuthorization(eventSponsorId: string, userId: string) {
    const eventSponsor = await prisma.eventSponsor.findUnique({
        where: { id: eventSponsorId },
        select: { event: { select: { organizerId: true } } },
    });
    return eventSponsor?.event.organizerId === userId;
}

// PUT /api/event-sponsors/[eventSponsorId] - Update a specific event sponsor's level
export async function PUT(request: NextRequest, context: RouteParams) {
  try {
    const resolvedParams = await context.params;
    const { eventSponsorId } = resolvedParams;
    if (!eventSponsorId) {
        return NextResponse.json({ message: "Event Sponsor ID is required" }, { status: 400 });
    }

    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!(await checkOrganizerAuthorization(eventSponsorId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to modify this sponsor." },
        { status: 403 }
      );
    }
    
    const { level } = await request.json();
    if (!level) {
      return NextResponse.json({ message: "Level is required." }, { status: 400 });
    }

    const updatedEventSponsor = await prisma.eventSponsor.update({
      where: { id: eventSponsorId },
      data: { level },
    });

    return NextResponse.json(updatedEventSponsor, { status: 200 });
  } catch (error) {
    console.error("Error updating event sponsor:", error);
    return NextResponse.json(
      { message: "Something went wrong while updating event sponsor." },
      { status: 500 }
    );
  }
}

// DELETE /api/event-sponsors/[eventSponsorId] - Delete a specific event sponsor
export async function DELETE(request: NextRequest, context: RouteParams) {
  try {
    const resolvedParams = await context.params;
    const { eventSponsorId } = resolvedParams;
    if (!eventSponsorId) {
        return NextResponse.json({ message: "Event Sponsor ID is required" }, { status: 400 });
    }

    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!(await checkOrganizerAuthorization(eventSponsorId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to delete this sponsor." },
        { status: 403 }
      );
    }

    await prisma.eventSponsor.delete({
      where: { id: eventSponsorId },
    });

    return NextResponse.json({ message: "Sponsor removed from event successfully." }, { status: 200 });
  } catch (error) {
    console.error("Error deleting event sponsor:", error);
    return NextResponse.json(
      { message: "Something went wrong while deleting event sponsor." },
      { status: 500 }
    );
  }
}