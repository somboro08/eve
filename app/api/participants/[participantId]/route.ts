import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

// Helper function to check if the user is the organizer of the event
async function checkOrganizerAuthorization(eventId: string, userId: string) {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { organizerId: true },
  });
  return event && event.organizerId === userId;
}

// PUT /api/participants/[participantId] - Update a specific participant
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ participantId: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { participantId } = resolvedParams;
  const { name, email } = await request.json();

  if (!name || !email) {
    return NextResponse.json(
      { message: "Name and email are required for participant." },
      { status: 400 }
    );
  }

  try {
    const existingParticipant = await prisma.participant.findUnique({
      where: { id: participantId },
      select: { eventId: true },
    });

    if (!existingParticipant) {
      return NextResponse.json({ message: "Participant not found." }, { status: 404 });
    }

    if (!(await checkOrganizerAuthorization(existingParticipant.eventId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to modify this participant." },
        { status: 403 }
      );
    }

    const updatedParticipant = await prisma.participant.update({
      where: { id: participantId },
      data: { name, email },
    });

    return NextResponse.json(updatedParticipant, { status: 200 });
  } catch (error) {
    console.error("Error updating participant:", error);
    return NextResponse.json(
      { message: "Something went wrong while updating participant." },
      { status: 500 }
    );
  }
}

// DELETE /api/participants/[participantId] - Delete a specific participant
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ participantId: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { participantId } = resolvedParams;

  try {
    const existingParticipant = await prisma.participant.findUnique({
      where: { id: participantId },
      select: { eventId: true },
    });

    if (!existingParticipant) {
      return NextResponse.json({ message: "Participant not found." }, { status: 404 });
    }

    if (!(await checkOrganizerAuthorization(existingParticipant.eventId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to delete this participant." },
        { status: 403 }
      );
    }

    await prisma.participant.delete({
      where: { id: participantId },
    });

    return NextResponse.json({ message: "Participant deleted successfully." }, { status: 200 });
  } catch (error) {
    console.error("Error deleting participant:", error);
    return NextResponse.json(
      { message: "Something went wrong while deleting participant." },
      { status: 500 }
    );
  }
}
