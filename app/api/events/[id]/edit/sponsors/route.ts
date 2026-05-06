import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

// GET /api/events/[id]/sponsors - Get all sponsors for a specific event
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

    const sponsors = await prisma.sponsor.findMany({
      where: { eventId: id },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(sponsors, { status: 200 });
  } catch (error) {
    console.error("Error fetching sponsors:", error);
    return NextResponse.json(
      { message: "Something went wrong while fetching sponsors." },
      { status: 500 }
    );
  }
}

// POST /api/events/[id]/sponsors - Add a new sponsor to a specific event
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
  const { name, level } = await request.json();

  if (!name || !level) {
    return NextResponse.json(
      { message: "Name and level are required for sponsor." },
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

    const newSponsor = await prisma.sponsor.create({
      data: {
        name,
        level,
        eventId: id,
      },
    });

    return NextResponse.json(newSponsor, { status: 201 });
  } catch (error) {
    console.error("Error adding sponsor:", error);
    return NextResponse.json(
      { message: "Something went wrong while adding sponsor." },
      { status: 500 }
    );
  }
}
