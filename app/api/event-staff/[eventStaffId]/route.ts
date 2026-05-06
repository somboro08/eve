import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

interface RouteParams {
  params: Promise<{ eventStaffId: string }>;
}

// Helper to check if the user is the organizer
async function checkOrganizerAuthorization(eventStaffId: string, userId: string) {
    const eventStaff = await prisma.eventStaff.findUnique({
        where: { id: eventStaffId },
        select: { event: { select: { organizerId: true } } },
    });
    return eventStaff?.event.organizerId === userId;
}


// PUT /api/event-staff/[eventStaffId] - Update a specific event staff member's role
export async function PUT(request: NextRequest, context: RouteParams) {
  try {
    const resolvedParams = await context.params;
    const { eventStaffId } = resolvedParams;
    if (!eventStaffId) {
        return NextResponse.json({ message: "Event Staff ID is required" }, { status: 400 });
    }

    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!(await checkOrganizerAuthorization(eventStaffId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to modify this staff member." },
        { status: 403 }
      );
    }
    
    const { role } = await request.json();
    if (!role) {
      return NextResponse.json({ message: "Role is required." }, { status: 400 });
    }

    const updatedEventStaff = await prisma.eventStaff.update({
      where: { id: eventStaffId },
      data: { role },
    });

    return NextResponse.json(updatedEventStaff, { status: 200 });
  } catch (error) {
    console.error("Error updating event staff:", error);
    return NextResponse.json(
      { message: "Something went wrong while updating event staff." },
      { status: 500 }
    );
  }
}

// DELETE /api/event-staff/[eventStaffId] - Delete a specific event staff member
export async function DELETE(request: NextRequest, context: RouteParams) {
  try {
    const resolvedParams = await context.params;
    const { eventStaffId } = resolvedParams;
    if (!eventStaffId) {
        return NextResponse.json({ message: "Event Staff ID is required" }, { status: 400 });
    }

    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!(await checkOrganizerAuthorization(eventStaffId, session.user.id))) {
      return NextResponse.json(
        { message: "Forbidden: You are not authorized to delete this staff member." },
        { status: 403 }
      );
    }

    await prisma.eventStaff.delete({
      where: { id: eventStaffId },
    });

    return NextResponse.json({ message: "Staff member removed from event successfully." }, { status: 200 });
  } catch (error) {
    console.error("Error deleting event staff:", error);
    return NextResponse.json(
      { message: "Something went wrong while deleting event staff." },
      { status: 500 }
    );
  }
}
