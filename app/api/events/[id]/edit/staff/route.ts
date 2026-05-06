import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

// GET /api/events/[id]/staff - Get all staff for a specific event
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  console.log("params in GET /api/events/[id]/edit/staff:", context.params);
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { id } = resolvedParams;

  try {
    const event = await prisma.event.findUnique({
      where: { id },
      select: { organizerId: true }, // Only need organizerId for authorization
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

    const staff = await prisma.staff.findMany({
      where: { eventId: id },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(staff, { status: 200 });
  } catch (error) {
    console.error("Error fetching staff:", error);
    return NextResponse.json(
      { message: "Something went wrong while fetching staff." },
      { status: 500 }
    );
  }
}

// POST /api/events/[id]/staff - Add a new staff member to a specific event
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
  const { name, role } = await request.json();

  if (!name || !role) {
    return NextResponse.json(
      { message: "Name and role are required for staff member." },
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

    const newStaff = await prisma.staff.create({
      data: {
        name,
        role,
        eventId: id,
      },
    });

    return NextResponse.json(newStaff, { status: 201 });
  } catch (error) {
    console.error("Error adding staff member:", error);
    return NextResponse.json(
      { message: "Something went wrong while adding staff member." },
      { status: 500 }
    );
  }
}
