import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";

const METHODS = new Set([
  "mobile_money",
  "bank_transfer",
  "credit_card",
  "debit_card",
  "cash",
  "crypto",
]);

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const beneficiaries = await prisma.paymentBeneficiary.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ beneficiaries });
  } catch (error) {
    console.error("Error fetching beneficiaries:", error);
    return NextResponse.json(
      { message: "Impossible de charger les bénéficiaires." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Corps de requête invalide." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) {
    return NextResponse.json({ message: "Le nom est requis." }, { status: 400 });
  }

  const method = typeof body.paymentMethod === "string" && METHODS.has(body.paymentMethod)
    ? body.paymentMethod
    : "mobile_money";

  try {
    const beneficiary = await prisma.paymentBeneficiary.create({
      data: {
        userId: session.user.id,
        name,
        email: typeof body.email === "string" && body.email ? body.email.trim() : null,
        phoneNumber:
          typeof body.phoneNumber === "string" && body.phoneNumber ? body.phoneNumber.trim() : null,
        paymentMethod: method,
        operator: typeof body.operator === "string" && body.operator ? body.operator : null,
        accountNumber:
          typeof body.accountNumber === "string" && body.accountNumber
            ? body.accountNumber.trim()
            : null,
        bankName: typeof body.bankName === "string" && body.bankName ? body.bankName : null,
        relationship:
          typeof body.relationship === "string" && body.relationship ? body.relationship : null,
      },
    });
    return NextResponse.json({ beneficiary }, { status: 201 });
  } catch (error) {
    console.error("Error creating beneficiary:", error);
    return NextResponse.json(
      { message: "Impossible de créer le bénéficiaire." },
      { status: 500 }
    );
  }
}
