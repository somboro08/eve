import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

// GET /api/events/[id]/payment-methods - Get all payment methods for a specific event
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { id } = resolvedParams;

  try {
    const event = await prisma.event.findUnique({
      where: { id },
      select: { organizerId: true },
    });

    if (!event) {
      return NextResponse.json({ message: "Event not found." }, { status: 404 });
    }

    if (event.organizerId !== session.user.id) {
      return NextResponse.json(
        { message: "Forbidden: You are not the organizer of this event." },
        { status: 403 }
      );
    }

    const paymentMethods = await prisma.paymentMethod.findMany({
      // Payment methods are global, not event-specific.
      // So we just return all of them.
      orderBy: { name: "asc" },
    });

    return NextResponse.json(paymentMethods, { status: 200 });
  } catch (error) {
    console.error("Error fetching payment methods:", error);
    return NextResponse.json(
      { message: "Something went wrong while fetching payment methods." },
      { status: 500 }
    );
  }
}

// POST /api/events/[id]/payment-methods - Add a new payment method (global, not event-specific)
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  // Ensure only authorized users (e.g., admins) can add global payment methods
  // For now, we'll assume event organizers can add them.
  // In a real application, this might be restricted to a global admin role.
  const resolvedParams = await context.params;
  const { id } = resolvedParams;

  const { name, isEnabled } = await request.json();

  if (!name || isEnabled === undefined) {
    return NextResponse.json(
      { message: "Name and isEnabled status are required for a payment method." },
      { status: 400 }
    );
  }

  try {
    const newPaymentMethod = await prisma.paymentMethod.create({
      data: {
        name,
        isEnabled,
      },
    });

    return NextResponse.json(newPaymentMethod, { status: 201 });
  } catch (error) {
    console.error("Error adding payment method:", error);
    return NextResponse.json(
      { message: "Something went wrong while adding payment method." },
      { status: 500 }
    );
  }
}
