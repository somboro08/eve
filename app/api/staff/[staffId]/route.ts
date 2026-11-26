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

// PUT /api/staff/[staffId] - Update a specific staff member
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ staffId: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { staffId } = resolvedParams;
  const { name, role } = await request.json();

  if (!name || !role) {
    return NextResponse.json(
      { message: "Name and role are required for staff member." },
      { status: 400 }
    );
  }

  try {
    const existingStaff = await prisma.staff.findUnique({
      where: { id: staffId },
      select: { eventId: true },
    });

    if (!existingStaff) {
      return NextResponse.json({ message: "Staff member not found." }, { status: 404 });
    }

    if (!(await checkOrganizerAuthorization(existingStaff.eventId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to modify this staff member." },
        { status: 403 }
      );
    }

    const updatedStaff = await prisma.staff.update({
      where: { id: staffId },
      data: { name, role },
    });

    return NextResponse.json(updatedStaff, { status: 200 });
  } catch (error) {
    console.error("Error updating staff member:", error);
    return NextResponse.json(
      { message: "Something went wrong while updating staff member." },
      { status: 500 }
    );
  }
}

// DELETE /api/staff/[staffId] - Delete a specific staff member
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ staffId: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { staffId } = resolvedParams;

  try {
    const existingStaff = await prisma.staff.findUnique({
      where: { id: staffId },
      select: { eventId: true },
    });

    if (!existingStaff) {
      return NextResponse.json({ message: "Staff member not found." }, { status: 404 });
    }

    if (!(await checkOrganizerAuthorization(existingStaff.eventId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to delete this staff member." },
        { status: 403 }
      );
    }

    await prisma.staff.delete({
      where: { id: staffId },
    });

    return NextResponse.json({ message: "Staff member deleted successfully." }, { status: 200 });
  } catch (error) {
    console.error("Error deleting staff member:", error);
    return NextResponse.json(
      { message: "Something went wrong while deleting staff member." },
      { status: 500 }
    );
  }
}
