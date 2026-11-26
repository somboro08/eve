import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

async function ownedBeneficiary(beneficiaryId: string, userId: string) {
  return prisma.paymentBeneficiary.findFirst({
    where: { id: beneficiaryId, userId },
  });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ beneficiaryId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { beneficiaryId } = await context.params;
  const existing = await ownedBeneficiary(beneficiaryId, session.user.id);
  if (!existing) {
    return NextResponse.json({ message: "Bénéficiaire introuvable." }, { status: 404 });
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Corps de requête invalide." }, { status: 400 });
  }

  const data: any = {};
  for (const field of ["name", "email", "phoneNumber", "paymentMethod", "operator", "accountNumber", "bankName", "relationship"]) {
    if (typeof body[field] === "string") {
      data[field] = body[field].trim() || null;
    }
  }
  if (typeof data.name === "string" && !data.name) delete data.name;

  try {
    const beneficiary = await prisma.paymentBeneficiary.update({
      where: { id: beneficiaryId },
      data,
    });
    return NextResponse.json({ beneficiary });
  } catch (error) {
    console.error("Error updating beneficiary:", error);
    return NextResponse.json(
      { message: "Impossible de mettre à jour le bénéficiaire." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ beneficiaryId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { beneficiaryId } = await context.params;
  const existing = await ownedBeneficiary(beneficiaryId, session.user.id);
  if (!existing) {
    return NextResponse.json({ message: "Bénéficiaire introuvable." }, { status: 404 });
  }

  try {
    await prisma.paymentBeneficiary.delete({ where: { id: beneficiaryId } });
    return NextResponse.json({ message: "Bénéficiaire supprimé." });
  } catch (error) {
    console.error("Error deleting beneficiary:", error);
    return NextResponse.json(
      { message: "Impossible de supprimer le bénéficiaire." },
      { status: 500 }
    );
  }
}
