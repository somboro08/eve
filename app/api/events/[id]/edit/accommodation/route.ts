import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

// GET /api/events/[id]/accommodation - Get all accommodation options for a specific event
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

    const accommodations = await prisma.accommodation.findMany({
      where: { eventId: id },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(accommodations, { status: 200 });
  } catch (error) {
    console.error("Error fetching accommodation options:", error);
    return NextResponse.json(
      { message: "Something went wrong while fetching accommodation options." },
      { status: 500 }
    );
  }
}

// POST /api/events/[id]/accommodation - Add a new accommodation option to a specific event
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
  const { name, description, address, website, contactInfo, price } = await request.json();

  if (!name) {
    return NextResponse.json(
      { message: "Name is required for an accommodation option." },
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

    const newAccommodation = await prisma.accommodation.create({
      data: {
        name,
        description,
        address,
        website,
        contactInfo,
        price,
        eventId: id,
      },
    });

    return NextResponse.json(newAccommodation, { status: 201 });
  } catch (error) {
    console.error("Error adding accommodation option:", error);
    return NextResponse.json(
      { message: "Something went wrong while adding accommodation option." },
      { status: 500 }
    );
  }
}
