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

// PUT /api/agenda/[agendaItemId] - Update a specific agenda item
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ agendaItemId: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { agendaItemId } = resolvedParams;
  const { title, description, startTime, endTime, location } = await request.json();

  if (!title || !startTime || !endTime) {
    return NextResponse.json(
      { message: "Title, start time, and end time are required for an agenda item." },
      { status: 400 }
    );
  }

  try {
    const existingAgendaItem = await prisma.agendaItem.findUnique({
      where: { id: agendaItemId },
      select: { eventId: true },
    });

    if (!existingAgendaItem) {
      return NextResponse.json({ message: "Agenda item not found." }, { status: 404 });
    }

    if (!(await checkOrganizerAuthorization(existingAgendaItem.eventId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to modify this agenda item." },
        { status: 403 }
      );
    }

    const updatedAgendaItem = await prisma.agendaItem.update({
      where: { id: agendaItemId },
      data: { 
        title, 
        description,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        location,
      },
    });

    return NextResponse.json(updatedAgendaItem, { status: 200 });
  } catch (error) {
    console.error("Error updating agenda item:", error);
    return NextResponse.json(
      { message: "Something went wrong while updating agenda item." },
      { status: 500 }
    );
  }
}

// DELETE /api/agenda/[agendaItemId] - Delete a specific agenda item
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ agendaItemId: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { agendaItemId } = resolvedParams;

  try {
    const existingAgendaItem = await prisma.agendaItem.findUnique({
      where: { id: agendaItemId },
      select: { eventId: true },
    });

    if (!existingAgendaItem) {
      return NextResponse.json({ message: "Agenda item not found." }, { status: 404 });
    }

    if (!(await checkOrganizerAuthorization(existingAgendaItem.eventId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to delete this agenda item." },
        { status: 403 }
      );
    }

    await prisma.agendaItem.delete({
      where: { id: agendaItemId },
    });

    return NextResponse.json({ message: "Agenda item deleted successfully." }, { status: 200 });
  } catch (error) {
    console.error("Error deleting agenda item:", error);
    return NextResponse.json(
      { message: "Something went wrong while deleting agenda item." },
      { status: 500 }
    );
  }
}
