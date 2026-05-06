import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";

// GET /api/events/[id]/providers - Get all providers for a specific event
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

    const providers = await prisma.eventProvider.findMany({
      where: { eventId: id },
      include: {
        talent: {
          include: {
            user: true,
          },
        },
      },
      orderBy: {
        talent: {
          user: {
            name: "asc",
          },
        },
      },
    });

    return NextResponse.json(providers, { status: 200 });
  } catch (error) {
    console.error("Error fetching providers:", error);
    return NextResponse.json(
      { message: "Something went wrong while fetching providers." },
      { status: 500 }
    );
  }
}

// POST /api/events/[id]/providers - Add a new provider to a specific event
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
  const { name, email, service } = await request.json();

  if (!name || !email || !service) {
    return NextResponse.json(
      { message: "Name, email, and service are required for a provider." },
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

    const newEventProvider = await prisma.eventProvider.create({
      data: {
        eventId: id,
        talentId: talentProfile.id,
        service,
      },
    });

    return NextResponse.json(newEventProvider, { status: 201 });

  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        return NextResponse.json({ message: "This provider is already part of the event." }, { status: 409 });
    }
    console.error("Error adding provider:", error);
    return NextResponse.json(
      { message: "Something went wrong while adding provider." },
      { status: 500 }
    );
  }
}
