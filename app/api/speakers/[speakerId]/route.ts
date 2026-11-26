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

// PUT /api/speakers/[speakerId] - Update a specific speaker
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ speakerId: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { speakerId } = resolvedParams;
  const { name, topic } = await request.json();

  if (!name || !topic) {
    return NextResponse.json(
      { message: "Name and topic are required for speaker." },
      { status: 400 }
    );
  }

  try {
    const existingSpeaker = await prisma.eventSpeaker.findUnique({
      where: { id: speakerId },
      select: { eventId: true },
    });

    if (!existingSpeaker) {
      return NextResponse.json({ message: "Speaker not found." }, { status: 404 });
    }

    if (!(await checkOrganizerAuthorization(existingSpeaker.eventId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to modify this speaker." },
        { status: 403 }
      );
    }

    const updatedSpeaker = await prisma.eventSpeaker.update({
      where: { id: speakerId },
      data: { topic },
    });

    return NextResponse.json(updatedSpeaker, { status: 200 });
  } catch (error) {
    console.error("Error updating speaker:", error);
    return NextResponse.json(
      { message: "Something went wrong while updating speaker." },
      { status: 500 }
    );
  }
}

// DELETE /api/speakers/[speakerId] - Delete a specific speaker
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ speakerId: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { speakerId } = resolvedParams;

  try {
    const existingSpeaker = await prisma.eventSpeaker.findUnique({
      where: { id: speakerId },
      select: { eventId: true },
    });

    if (!existingSpeaker) {
      return NextResponse.json({ message: "Speaker not found." }, { status: 404 });
    }

    if (!(await checkOrganizerAuthorization(existingSpeaker.eventId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to delete this speaker." },
        { status: 403 }
      );
    }

    await prisma.eventSpeaker.delete({
      where: { id: speakerId },
    });

    return NextResponse.json({ message: "Speaker deleted successfully." }, { status: 200 });
  } catch (error) {
    console.error("Error deleting speaker:", error);
    return NextResponse.json(
      { message: "Something went wrong while deleting speaker." },
      { status: 500 }
    );
  }
}
