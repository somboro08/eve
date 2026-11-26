import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/events/[id]/speakers - Get all speakers for a specific event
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

    const eventSpeakers = await prisma.eventSpeaker.findMany({
      where: { eventId: id },
      include: {
        talent: {
          include: {
            user: true,
          },
        },
      },
      orderBy: { talent: { user: { name: "asc" } } },
    });

    return NextResponse.json(eventSpeakers, { status: 200 });

  } catch (error) {
    console.error("Error fetching speakers:", error);
    return NextResponse.json(
      { message: "Something went wrong while fetching speakers." },
      { status: 500 }
    );
  }
}

// POST /api/events/[id]/speakers - Add a new speaker to a specific event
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
    const { name, email, topic } = body;

    if (!name || !email || !topic) {
      return NextResponse.json(
        { message: "Name, email, and topic are required for a speaker." },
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

    let user = await prisma.user.findUnique({
        where: { email },
    });

    if (!user) {
        user = await prisma.user.create({
            data: { email, name },
        });
    }

    let talentProfile = await prisma.talentProfile.findUnique({
        where: { userId: user.id },
    });

    if (!talentProfile) {
        talentProfile = await prisma.talentProfile.create({
            data: { userId: user.id },
        });
    }

    const newEventSpeaker = await prisma.eventSpeaker.create({
      data: {
        eventId: id,
        talentId: talentProfile.id,
        topic,
      },
    });

    return NextResponse.json(newEventSpeaker, { status: 201 });

  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        return NextResponse.json({ message: "This speaker is already part of the event." }, { status: 409 });
    }
    console.error("Error adding speaker:", error);
    return NextResponse.json(
      { message: "Something went wrong while adding speaker." },
      { status: 500 }
    );
  }
}
