import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  if (!id) {
    return NextResponse.json(
      { message: "Event ID is required" },
      { status: 400 }
    );
  }

  try {
    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        organizer: {
          select: { id: true, name: true, image: true },
        },
        eventSpeakers: true,
        eventSponsors: true,
        agendaItems: {
          orderBy: { startTime: 'asc' }
        },
        forms: {
          select: { id: true, name: true, status: true }
        },
        _count: {
          select: {
            participants: true
          }
        }
      },
    });

    if (!event) {
      return NextResponse.json(
        { message: "Event not found." },
        { status: 404 }
      );
    }

    // Only allow public viewing if event is not private (add logic if visibility field exists)
    // For now, we assume all reachable by ID are viewable

    return NextResponse.json(event, { status: 200 });
  } catch (error) {
    console.error("Error fetching public event:", error);
    return NextResponse.json(
      { message: "Something went wrong while fetching the event." },
      { status: 500 }
    );
  }
}
