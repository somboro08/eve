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

// PUT /api/gallery/[galleryItemId] - Update a specific gallery item
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ galleryItemId: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { galleryItemId } = resolvedParams;
  const { url, type, description } = await request.json();

  if (!url || !type) {
    return NextResponse.json(
      { message: "URL and type are required for a gallery item." },
      { status: 400 }
    );
  }

  try {
    const existingGalleryItem = await prisma.galleryItem.findUnique({
      where: { id: galleryItemId },
      select: { eventId: true },
    });

    if (!existingGalleryItem) {
      return NextResponse.json({ message: "Gallery item not found." }, { status: 404 });
    }

    if (!(await checkOrganizerAuthorization(existingGalleryItem.eventId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to modify this gallery item." },
        { status: 403 }
      );
    }

    const updatedGalleryItem = await prisma.galleryItem.update({
      where: { id: galleryItemId },
      data: { 
        url, 
        type,
        description,
      },
    });

    return NextResponse.json(updatedGalleryItem, { status: 200 });
  } catch (error) {
    console.error("Error updating gallery item:", error);
    return NextResponse.json(
      { message: "Something went wrong while updating gallery item." },
      { status: 500 }
    );
  }
}

// DELETE /api/gallery/[galleryItemId] - Delete a specific gallery item
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ galleryItemId: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { galleryItemId } = resolvedParams;

  try {
    const existingGalleryItem = await prisma.galleryItem.findUnique({
      where: { id: galleryItemId },
      select: { eventId: true },
    });

    if (!existingGalleryItem) {
      return NextResponse.json({ message: "Gallery item not found." }, { status: 404 });
    }

    if (!(await checkOrganizerAuthorization(existingGalleryItem.eventId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to delete this gallery item." },
        { status: 403 }
      );
    }

    await prisma.galleryItem.delete({
      where: { id: galleryItemId },
    });

    return NextResponse.json({ message: "Gallery item deleted successfully." }, { status: 200 });
  } catch (error) {
    console.error("Error deleting gallery item:", error);
    return NextResponse.json(
      { message: "Something went wrong while deleting gallery item." },
      { status: 500 }
    );
  }
}
