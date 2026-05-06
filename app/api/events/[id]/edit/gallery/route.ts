import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

// GET /api/events/[id]/gallery - Get all gallery items for a specific event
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

    const galleryItems = await prisma.galleryItem.findMany({
      where: { eventId: id },
      orderBy: { id: "asc" }, // Or by a more relevant field like 'createdAt'
    });

    return NextResponse.json(galleryItems, { status: 200 });
  } catch (error) {
    console.error("Error fetching gallery items:", error);
    return NextResponse.json(
      { message: "Something went wrong while fetching gallery items." },
      { status: 500 }
    );
  }
}

// POST /api/events/[id]/gallery - Add a new gallery item to a specific event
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
  const { url, type, description } = await request.json();

  if (!url || !type) {
    return NextResponse.json(
      { message: "URL and type are required for a gallery item." },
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

    const newGalleryItem = await prisma.galleryItem.create({
      data: {
        url,
        type,
        description,
        eventId: id,
      },
    });

    return NextResponse.json(newGalleryItem, { status: 201 });
  } catch (error) {
    console.error("Error adding gallery item:", error);
    return NextResponse.json(
      { message: "Something went wrong while adding gallery item." },
      { status: 500 }
    );
  }
}
