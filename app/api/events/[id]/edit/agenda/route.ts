import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

// GET /api/events/[id]/agenda - Get all agenda items for a specific event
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

    const agendaItems = await prisma.agendaItem.findMany({
      where: { eventId: id },
      orderBy: { startTime: "asc" },
    });

    return NextResponse.json(agendaItems, { status: 200 });
  } catch (error) {
    console.error("Error fetching agenda items:", error);
    return NextResponse.json(
      { message: "Something went wrong while fetching agenda items." },
      { status: 500 }
    );
  }
}

// POST /api/events/[id]/agenda - Add a new agenda item to a specific event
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
  const { title, description, startTime, endTime, location, roomId, responsibleId } = await request.json();

  if (!title || !startTime || !endTime) {
    return NextResponse.json(
      { message: "Title, start time, and end time are required for an agenda item." },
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

    const newAgendaItem = await prisma.agendaItem.create({
      data: {
        title,
        description,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        location,
        roomId,
        eventId: id,
      },
    });

    return NextResponse.json(newAgendaItem, { status: 201 });
  } catch (error) {
    console.error("Error adding agenda item:", error);
    return NextResponse.json(
      { message: "Something went wrong while adding agenda item." },
      { status: 500 }
    );
  }
}
