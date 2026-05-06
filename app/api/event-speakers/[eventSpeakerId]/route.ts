import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

interface RouteParams {
  params: Promise<{ eventSpeakerId: string }>;
}

// Helper to check if the user is the organizer
async function checkOrganizerAuthorization(eventSpeakerId: string, userId: string) {
    const eventSpeaker = await prisma.eventSpeaker.findUnique({
        where: { id: eventSpeakerId },
        select: { event: { select: { organizerId: true } } },
    });
    return eventSpeaker?.event.organizerId === userId;
}

// PUT /api/event-speakers/[eventSpeakerId] - Update a specific event speaker's topic
export async function PUT(request: NextRequest, context: RouteParams) {
  try {
    const resolvedParams = await context.params;
    const { eventSpeakerId } = resolvedParams;
    if (!eventSpeakerId) {
        return NextResponse.json({ message: "Event Speaker ID is required" }, { status: 400 });
    }

    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!(await checkOrganizerAuthorization(eventSpeakerId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to modify this speaker." },
        { status: 403 }
      );
    }
    
    const { topic } = await request.json();
    if (!topic) {
      return NextResponse.json({ message: "Topic is required." }, { status: 400 });
    }

    const updatedEventSpeaker = await prisma.eventSpeaker.update({
      where: { id: eventSpeakerId },
      data: { topic },
    });

    return NextResponse.json(updatedEventSpeaker, { status: 200 });
  } catch (error) {
    console.error("Error updating event speaker:", error);
    return NextResponse.json(
      { message: "Something went wrong while updating event speaker." },
      { status: 500 }
    );
  }
}

// DELETE /api/event-speakers/[eventSpeakerId] - Delete a specific event speaker
export async function DELETE(request: NextRequest, context: RouteParams) {
  try {
    const resolvedParams = await context.params;
    const { eventSpeakerId } = resolvedParams;
    if (!eventSpeakerId) {
        return NextResponse.json({ message: "Event Speaker ID is required" }, { status: 400 });
    }

    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!(await checkOrganizerAuthorization(eventSpeakerId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to delete this speaker." },
        { status: 403 }
      );
    }

    await prisma.eventSpeaker.delete({
      where: { id: eventSpeakerId },
    });

    return NextResponse.json({ message: "Speaker removed from event successfully." }, { status: 200 });
  } catch (error) {
    console.error("Error deleting event speaker:", error);
    return NextResponse.json(
      { message: "Something went wrong while deleting event speaker." },
      { status: 500 }
    );
  }
}
