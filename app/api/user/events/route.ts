import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const userEvents = await prisma.event.findMany({
      where: {
        organizerId: session.user.id,
      },
      orderBy: {
        createdAt: "desc", // Order by creation date, newest first
      },
      select: {
        id: true,
        name: true,
        date: true,
        location: true,
        modality: true,
        _count: {
          select: { participants: true },
        },
      },
    });

    return NextResponse.json(
      userEvents.map(({ _count, ...event }) => ({
        ...event,
        participants: _count.participants,
      })),
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching user events:", error);
    return NextResponse.json(
      { message: "Something went wrong while fetching your events." },
      { status: 500 }
    );
  }
}
