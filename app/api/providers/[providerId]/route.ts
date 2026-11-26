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

// PUT /api/providers/[providerId] - Update a specific provider
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ providerId: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { providerId } = resolvedParams;
  const { name, service } = await request.json();

  if (!name || !service) {
    return NextResponse.json(
      { message: "Name and service are required for provider." },
      { status: 400 }
    );
  }

  try {
    const existingProvider = await prisma.provider.findUnique({
      where: { id: providerId },
      select: { eventId: true },
    });

    if (!existingProvider) {
      return NextResponse.json({ message: "Provider not found." }, { status: 404 });
    }

    if (!(await checkOrganizerAuthorization(existingProvider.eventId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to modify this provider." },
        { status: 403 }
      );
    }

    const updatedProvider = await prisma.provider.update({
      where: { id: providerId },
      data: { name, serviceType: [service] },
    });

    return NextResponse.json(updatedProvider, { status: 200 });
  } catch (error) {
    console.error("Error updating provider:", error);
    return NextResponse.json(
      { message: "Something went wrong while updating provider." },
      { status: 500 }
    );
  }
}

// DELETE /api/providers/[providerId] - Delete a specific provider
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ providerId: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { providerId } = resolvedParams;

  try {
    const existingProvider = await prisma.provider.findUnique({
      where: { id: providerId },
      select: { eventId: true },
    });

    if (!existingProvider) {
      return NextResponse.json({ message: "Provider not found." }, { status: 404 });
    }

    if (!(await checkOrganizerAuthorization(existingProvider.eventId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to delete this provider." },
        { status: 403 }
      );
    }

    await prisma.provider.delete({
      where: { id: providerId },
    });

    return NextResponse.json({ message: "Provider deleted successfully." }, { status: 200 });
  } catch (error) {
    console.error("Error deleting provider:", error);
    return NextResponse.json(
      { message: "Something went wrong while deleting provider." },
      { status: 500 }
    );
  }
}
