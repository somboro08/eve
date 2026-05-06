import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

// GET /api/events/[id]/modality - Get event modality settings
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
      select: { organizerId: true, modality: true, hasMultipleStages: true },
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

    return NextResponse.json({
        modality: event.modality,
        hasMultipleStages: event.hasMultipleStages,
    }, { status: 200 });
  } catch (error) {
    console.error("Error fetching event modality:", error);
    return NextResponse.json(
      { message: "Something went wrong while fetching event modality." },
      { status: 500 }
    );
  }
}

// PUT /api/events/[id]/modality - Update event modality settings
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { id } = resolvedParams;
  const { modality, hasMultipleStages } = await request.json();

  if (!modality || hasMultipleStages === undefined) {
    return NextResponse.json(
      { message: "Modality and hasMultipleStages are required." },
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

    const updatedEvent = await prisma.event.update({
      where: { id },
      data: { 
        modality, 
        hasMultipleStages,
      },
    });

    return NextResponse.json({
        modality: updatedEvent.modality,
        hasMultipleStages: updatedEvent.hasMultipleStages,
    }, { status: 200 });
  } catch (error) {
    console.error("Error updating event modality:", error);
    return NextResponse.json(
      { message: "Something went wrong while updating event modality." },
      { status: 500 }
    );
  }
}
