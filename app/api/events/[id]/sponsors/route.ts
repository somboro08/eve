import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/events/[id]/sponsors - Get all sponsors for a specific event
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

    const eventSponsors = await prisma.eventSponsor.findMany({
      where: { eventId: id },
      include: {
        sponsor: true, // Include the full sponsor profile
      },
      orderBy: { sponsor: { name: "asc" } },
    });

    return NextResponse.json(eventSponsors, { status: 200 });

  } catch (error) {
    console.error("Error fetching sponsors:", error);
    return NextResponse.json(
      { message: "Something went wrong while fetching sponsors." },
      { status: 500 }
    );
  }
}

// POST /api/events/[id]/sponsors - Add a new sponsor to a specific event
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
    const { name, level, logoUrl, description, website, industry } = body;

    if (!name || !level) {
      return NextResponse.json(
        { message: "Name and level are required for a sponsor." },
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

    let sponsorProfile = await prisma.sponsorProfile.findUnique({
        where: { name },
    });

    if (!sponsorProfile) {
        sponsorProfile = await prisma.sponsorProfile.create({
            data: { name, logoUrl, description, website, industry },
        });
    }

    const newEventSponsor = await prisma.eventSponsor.create({
      data: {
        eventId: id,
        sponsorId: sponsorProfile.id,
        level,
      },
    });

    return NextResponse.json(newEventSponsor, { status: 201 });

  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        return NextResponse.json({ message: "This sponsor is already part of the event." }, { status: 409 });
    }
    console.error("Error adding sponsor:", error);
    return NextResponse.json(
      { message: "Something went wrong while adding sponsor." },
      { status: 500 }
    );
  }
}
