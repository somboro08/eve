import { NextResponse, NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

// PUT /api/payment-methods/[paymentMethodId] - Update a specific payment method
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ paymentMethodId: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { paymentMethodId } = resolvedParams;
  const { name, isEnabled } = await request.json();

  if (!name || isEnabled === undefined) {
    return NextResponse.json(
      { message: "Name and isEnabled status are required for a payment method." },
      { status: 400 }
    );
  }

  try {
    const updatedPaymentMethod = await prisma.paymentMethod.update({
      where: { id: paymentMethodId },
      data: { 
        name, 
        isEnabled,
      },
    });

    return NextResponse.json(updatedPaymentMethod, { status: 200 });
  } catch (error) {
    console.error("Error updating payment method:", error);
    return NextResponse.json(
      { message: "Something went wrong while updating payment method." },
      { status: 500 }
    );
  }
}

// DELETE /api/payment-methods/[paymentMethodId] - Delete a specific payment method
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ paymentMethodId: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await context.params;
  const { paymentMethodId } = resolvedParams;

  try {
    await prisma.paymentMethod.delete({
      where: { id: paymentMethodId },
    });

    return NextResponse.json({ message: "Payment method deleted successfully." }, { status: 200 });
  } catch (error) {
    console.error("Error deleting payment method:", error);
    return NextResponse.json(
      { message: "Something went wrong while deleting payment method." },
      { status: 500 }
    );
  }
}
