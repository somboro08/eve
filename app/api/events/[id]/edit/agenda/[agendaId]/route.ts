import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

// PUT /api/events/[id]/edit/agenda/[agendaId] - Update an agenda item
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string, agendaId: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id, agendaId } = await params;
  const { title, description, startTime, endTime, location, roomId } = await request.json();

  try {
    const event = await prisma.event.findUnique({
      where: { id },
      select: { organizerId: true },
    });

    if (!event || event.organizerId !== session.user.id) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const updatedItem = await prisma.agendaItem.update({
      where: { id: agendaId },
      data: {
        title,
        description,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        location,
        roomId,
      },
    });

    return NextResponse.json(updatedItem, { status: 200 });
  } catch (error) {
    console.error("Error updating agenda item:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

// DELETE /api/events/[id]/edit/agenda/[agendaId] - Delete an agenda item
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string, agendaId: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id, agendaId } = await params;

  try {
    const event = await prisma.event.findUnique({
      where: { id },
      select: { organizerId: true },
    });

    if (!event || event.organizerId !== session.user.id) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    await prisma.agendaItem.delete({
      where: { id: agendaId },
    });

    return NextResponse.json({ message: "Item deleted" }, { status: 200 });
  } catch (error) {
    console.error("Error deleting agenda item:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
