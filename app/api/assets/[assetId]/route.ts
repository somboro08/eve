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

// PUT /api/assets/[assetId] - Update a specific event asset
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ assetId: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { assetId } = resolvedParams;
  const { name, type, url, description } = await request.json();

  if (!name || !type || !url) {
    return NextResponse.json(
      { message: "Name, type, and URL are required for an event asset." },
      { status: 400 }
    );
  }

  try {
    const existingAsset = await prisma.eventAsset.findUnique({
      where: { id: assetId },
      select: { eventId: true },
    });

    if (!existingAsset) {
      return NextResponse.json({ message: "Event asset not found." }, { status: 404 });
    }

    if (!(await checkOrganizerAuthorization(existingAsset.eventId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to modify this event asset." },
        { status: 403 }
      );
    }

    const updatedAsset = await prisma.eventAsset.update({
      where: { id: assetId },
      data: { 
        name, 
        type,
        url,
        description,
      },
    });

    return NextResponse.json(updatedAsset, { status: 200 });
  } catch (error) {
    console.error("Error updating event asset:", error);
    return NextResponse.json(
      { message: "Something went wrong while updating event asset." },
      { status: 500 }
    );
  }
}

// DELETE /api/assets/[assetId] - Delete a specific event asset
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ assetId: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { assetId } = resolvedParams;

  try {
    const existingAsset = await prisma.eventAsset.findUnique({
      where: { id: assetId },
      select: { eventId: true },
    });

    if (!existingAsset) {
      return NextResponse.json({ message: "Event asset not found." }, { status: 404 });
    }

    if (!(await checkOrganizerAuthorization(existingAsset.eventId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to delete this event asset." },
        { status: 403 }
      );
    }

    await prisma.eventAsset.delete({
      where: { id: assetId },
    });

    return NextResponse.json({ message: "Event asset deleted successfully." }, { status: 200 });
  } catch (error) {
    console.error("Error deleting event asset:", error);
    return NextResponse.json(
      { message: "Something went wrong while deleting event asset." },
      { status: 500 }
    );
  }
}
