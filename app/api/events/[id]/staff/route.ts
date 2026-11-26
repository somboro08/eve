import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";

// Interface for GET/POST route params
interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/events/[id]/staff - Get all staff for a specific event
export async function GET(request: NextRequest, context: RouteParams) {
  try {
    const resolvedParams = await context.params;
    const { id } = resolvedParams;

    if (!id) {
      return NextResponse.json(
        { message: "Event ID is required" },
        { status: 400 }
      );
    }

    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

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

    const eventStaff = await prisma.eventStaff.findMany({
      where: { eventId: id },
      include: {
        talent: true, // Include the full talent profile
      },
      orderBy: { talent: { user: { name: "asc" } } },
    });

    return NextResponse.json(eventStaff, { status: 200 });

  } catch (error) {
    console.error("Error fetching staff:", error);
    return NextResponse.json(
      { message: "Something went wrong while fetching staff." },
      { status: 500 }
    );
  }
}

// POST /api/events/[id]/staff - Add a new staff member to a specific event
export async function POST(request: NextRequest, context: RouteParams) {
  try {
    const resolvedParams = await context.params;
    const { id } = resolvedParams;

    if (!id) {
      return NextResponse.json(
        { message: "Event ID is required" },
        { status: 400 }
      );
    }

    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, email, role } = body;

    if (!name || !email || !role) {
      return NextResponse.json(
        { message: "Name, email, and role are required for staff member." },
        { status: 400 }
      );
    }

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

    // Simplified workflow:
    // 1. Find or create a User.
    // 2. Find or create a TalentProfile for that User.
    // 3. Create the EventStaff record.

    let user = await prisma.user.findUnique({
        where: { email },
    });

    if (!user) {
        user = await prisma.user.create({
            data: {
                email,
                name,
            },
        });
    }

    let talentProfile = await prisma.talentProfile.findUnique({
        where: { userId: user.id },
    });

    if (!talentProfile) {
        talentProfile = await prisma.talentProfile.create({
            data: {
                userId: user.id,
                isAvailable: false, // Assume they are not available by default
            },
        });
    }

    const newEventStaff = await prisma.eventStaff.create({
      data: {
        eventId: id,
        talentId: talentProfile.id,
        role,
      },
    });

    return NextResponse.json(newEventStaff, { status: 201 });

  } catch (error) {
    // Handle potential unique constraint violation if staff is already in the event
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        return NextResponse.json({ message: "This staff member is already part of the event." }, { status: 409 });
    }
    console.error("Error adding staff member:", error);
    return NextResponse.json(
      { message: "Something went wrong while adding staff member." },
      { status: 500 }
    );
  }
}
