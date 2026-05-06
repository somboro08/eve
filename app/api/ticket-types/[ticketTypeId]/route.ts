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

// PUT /api/ticket-types/[ticketTypeId] - Update a specific ticket type
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ ticketTypeId: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { ticketTypeId } = resolvedParams;
  const { name, price, description, availableFrom, availableTo, quantity } = await request.json();

  if (!name || price === undefined || !availableFrom) {
    return NextResponse.json(
      { message: "Name, price, and availableFrom date are required for a ticket type." },
      { status: 400 }
    );
  }

  try {
    const existingTicketType = await prisma.ticketType.findUnique({
      where: { id: ticketTypeId },
      select: { eventId: true },
    });

    if (!existingTicketType) {
      return NextResponse.json({ message: "Ticket type not found." }, { status: 404 });
    }

    if (!(await checkOrganizerAuthorization(existingTicketType.eventId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to modify this ticket type." },
        { status: 403 }
      );
    }

    const updatedTicketType = await prisma.ticketType.update({
      where: { id: ticketTypeId },
      data: { 
        name, 
        price,
        description,
        availableFrom: new Date(availableFrom),
        availableTo: availableTo ? new Date(availableTo) : null,
        quantity,
      },
    });

    return NextResponse.json(updatedTicketType, { status: 200 });
  } catch (error) {
    console.error("Error updating ticket type:", error);
    return NextResponse.json(
      { message: "Something went wrong while updating ticket type." },
      { status: 500 }
    );
  }
}

// DELETE /api/ticket-types/[ticketTypeId] - Delete a specific ticket type
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ ticketTypeId: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { ticketTypeId } = resolvedParams;

  try {
    const existingTicketType = await prisma.ticketType.findUnique({
      where: { id: ticketTypeId },
      select: { eventId: true },
    });

    if (!existingTicketType) {
      return NextResponse.json({ message: "Ticket type not found." }, { status: 404 });
    }

    if (!(await checkOrganizerAuthorization(existingTicketType.eventId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to delete this ticket type." },
        { status: 403 }
      );
    }

    await prisma.ticketType.delete({
      where: { id: ticketTypeId },
    });

    return NextResponse.json({ message: "Ticket type deleted successfully." }, { status: 200 });
  } catch (error) {
    console.error("Error deleting ticket type:", error);
    return NextResponse.json(
      { message: "Something went wrong while deleting ticket type." },
      { status: 500 }
    );
  }
}
