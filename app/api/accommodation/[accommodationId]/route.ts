import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

// Helper function to check if the user is the organizer of the event
async function checkOrganizerAuthorization(eventId: string, userId: string) {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { organizerId: true },
  });
  return event && event.organizerId === userId;
}

// PUT /api/accommodation/[accommodationId] - Update a specific accommodation option
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ accommodationId: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { accommodationId } = resolvedParams;
  const { name, description, address, website, contactInfo, price } = await request.json();

  if (!name) {
    return NextResponse.json(
      { message: "Name is required for an accommodation option." },
      { status: 400 }
    );
  }

  try {
    const existingAccommodation = await prisma.accommodation.findUnique({
      where: { id: accommodationId },
      select: { eventId: true },
    });

    if (!existingAccommodation) {
      return NextResponse.json({ message: "Accommodation option not found." }, { status: 404 });
    }

    if (!(await checkOrganizerAuthorization(existingAccommodation.eventId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to modify this accommodation option." },
        { status: 403 }
      );
    }

    const updatedAccommodation = await prisma.accommodation.update({
      where: { id: accommodationId },
      data: { 
        name, 
        description,
        address,
        website,
        contactInfo,
        price,
      },
    });

    return NextResponse.json(updatedAccommodation, { status: 200 });
  } catch (error) {
    console.error("Error updating accommodation option:", error);
    return NextResponse.json(
      { message: "Something went wrong while updating accommodation option." },
      { status: 500 }
    );
  }
}

// DELETE /api/accommodation/[accommodationId] - Delete a specific accommodation option
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ accommodationId: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { accommodationId } = resolvedParams;

  try {
    const existingAccommodation = await prisma.accommodation.findUnique({
      where: { id: accommodationId },
      select: { eventId: true },
    });

    if (!existingAccommodation) {
      return NextResponse.json({ message: "Accommodation option not found." }, { status: 404 });
    }

    if (!(await checkOrganizerAuthorization(existingAccommodation.eventId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to delete this accommodation option." },
        { status: 403 }
      );

    }

    await prisma.accommodation.delete({
      where: { id: accommodationId },
    });

    return NextResponse.json({ message: "Accommodation option deleted successfully." }, { status: 200 });
  } catch (error) {
    console.error("Error deleting accommodation option:", error);
    return NextResponse.json(
      { message: "Something went wrong while deleting accommodation option." },
      { status: 500 }
    );
  }
}
