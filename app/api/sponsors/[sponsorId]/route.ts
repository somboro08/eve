import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

// Helper function to check if the user is the organizer of the event
async function checkOrganizerAuthorization(eventId: string | null, userId: string) {
  if (!eventId) return false;
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { organizerId: true },
  });
  return event && event.organizerId === userId;
}

// PUT /api/sponsors/[sponsorId] - Update a specific sponsor
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ sponsorId: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { sponsorId } = resolvedParams;
  const { name, level } = await request.json();

  if (!name || !level) {
    return NextResponse.json(
      { message: "Name and level are required for sponsor." },
      { status: 400 }
    );
  }

  try {
    const existingSponsor = await prisma.sponsor.findUnique({
      where: { id: sponsorId },
      select: { eventId: true },
    });

    if (!existingSponsor) {
      return NextResponse.json({ message: "Sponsor not found." }, { status: 404 });
    }

    if (!(await checkOrganizerAuthorization(existingSponsor.eventId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to modify this sponsor." },
        { status: 403 }
      );
    }

    const updatedSponsor = await prisma.sponsor.update({
      where: { id: sponsorId },
      data: { name, level },
    });

    return NextResponse.json(updatedSponsor, { status: 200 });
  } catch (error) {
    console.error("Error updating sponsor:", error);
    return NextResponse.json(
      { message: "Something went wrong while updating sponsor." },
      { status: 500 }
    );
  }
}

// DELETE /api/sponsors/[sponsorId] - Delete a specific sponsor
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ sponsorId: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { sponsorId } = resolvedParams;

  try {
    const existingSponsor = await prisma.sponsor.findUnique({
      where: { id: sponsorId },
      select: { eventId: true },
    });

    if (!existingSponsor) {
      return NextResponse.json({ message: "Sponsor not found." }, { status: 404 });
    }

    if (!(await checkOrganizerAuthorization(existingSponsor.eventId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to delete this sponsor." },
        { status: 403 }
      );
    }

    await prisma.sponsor.delete({
      where: { id: sponsorId },
    });

    return NextResponse.json({ message: "Sponsor deleted successfully." }, { status: 200 });
  } catch (error) {
    console.error("Error deleting sponsor:", error);
    return NextResponse.json(
      { message: "Something went wrong while deleting sponsor." },
      { status: 500 }
    );
  }
}
