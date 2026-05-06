import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

// GET /api/events/[id]/ticket-types - Get all ticket types for a specific event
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

    const ticketTypes = await prisma.ticketType.findMany({
      where: { eventId: id },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(ticketTypes, { status: 200 });
  } catch (error) {
    console.error("Error fetching ticket types:", error);
    return NextResponse.json(
      { message: "Something went wrong while fetching ticket types." },
      { status: 500 }
    );
  }
}

// POST /api/events/[id]/ticket-types - Add a new ticket type to a specific event
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { id } = resolvedParams;
  const { name, price, description, availableFrom, availableTo, quantity } = await request.json();

  if (!name || price === undefined || !availableFrom) {
    return NextResponse.json(
      { message: "Name, price, and availableFrom date are required for a ticket type." },
      { status: 400 }
    );
  }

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

    const newTicketType = await prisma.ticketType.create({
      data: {
        name,
        price,
        description,
        availableFrom: new Date(availableFrom),
        availableTo: availableTo ? new Date(availableTo) : null,
        quantity,
        eventId: id,
      },
    });

    return NextResponse.json(newTicketType, { status: 201 });
  } catch (error) {
    console.error("Error adding ticket type:", error);
    return NextResponse.json(
      { message: "Something went wrong while adding ticket type." },
      { status: 500 }
    );
  }
}
