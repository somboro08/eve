import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

interface RouteParams {
  params: Promise<{ eventProviderId: string }>;
}

// Helper to check if the user is the organizer
async function checkOrganizerAuthorization(eventProviderId: string, userId: string) {
    const eventProvider = await prisma.eventProvider.findUnique({
        where: { id: eventProviderId },
        select: { event: { select: { organizerId: true } } },
    });
    return eventProvider?.event.organizerId === userId;
}


// PUT /api/event-providers/[eventProviderId] - Update a specific event provider's service
export async function PUT(request: NextRequest, context: RouteParams) {
  try {
    const resolvedParams = await context.params;
    const { eventProviderId } = resolvedParams;
    if (!eventProviderId) {
        return NextResponse.json({ message: "Event Provider ID is required" }, { status: 400 });
    }

    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!(await checkOrganizerAuthorization(eventProviderId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to modify this provider." },
        { status: 403 }
      );
    }
    
    const { service } = await request.json();
    if (!service) {
      return NextResponse.json({ message: "Service is required." }, { status: 400 });
    }

    const updatedEventProvider = await prisma.eventProvider.update({
      where: { id: eventProviderId },
      data: { service },
    });

    return NextResponse.json(updatedEventProvider, { status: 200 });
  } catch (error) {
    console.error("Error updating event provider:", error);
    return NextResponse.json(
      { message: "Something went wrong while updating event provider." },
      { status: 500 }
    );
  }
}

// DELETE /api/event-providers/[eventProviderId] - Delete a specific event provider member
export async function DELETE(request: NextRequest, context: RouteParams) {
  try {
    const resolvedParams = await context.params;
    const { eventProviderId } = resolvedParams;
    if (!eventProviderId) {
        return NextResponse.json({ message: "Event Provider ID is required" }, { status: 400 });
    }

    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!(await checkOrganizerAuthorization(eventProviderId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to delete this provider." },
        { status: 403 }
      );
    }

    await prisma.eventProvider.delete({
      where: { id: eventProviderId },
    });

    return NextResponse.json({ message: "Provider removed from event successfully." }, { status: 200 });
  } catch (error) {
    console.error("Error deleting event provider:", error);
    return NextResponse.json(
      { message: "Something went wrong while deleting event provider." },
      { status: 500 }
    );
  }
}
