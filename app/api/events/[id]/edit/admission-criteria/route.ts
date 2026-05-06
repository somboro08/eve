import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

// GET /api/events/[id]/admission-criteria - Get event admission criteria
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
      select: { organizerId: true, admissionCriteria: true },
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
        admissionCriteria: event.admissionCriteria,
    }, { status: 200 });
  } catch (error) {
    console.error("Error fetching event admission criteria:", error);
    return NextResponse.json(
      { message: "Something went wrong while fetching event admission criteria." },
      { status: 500 }
    );
  }
}

// PUT /api/events/[id]/admission-criteria - Update event admission criteria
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
  const { admissionCriteria } = await request.json();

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
        admissionCriteria,
      },
    });

    return NextResponse.json({
        admissionCriteria: updatedEvent.admissionCriteria,
    }, { status: 200 });
  } catch (error) {
    console.error("Error updating event admission criteria:", error);
    return NextResponse.json(
      { message: "Something went wrong while updating event admission criteria." },
      { status: 500 }
    );
  }
}
