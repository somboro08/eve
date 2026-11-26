import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";
import { serializePaymentMethod } from "@/app/payements/lib/serialize";

const METHOD_TYPES = new Set([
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
    const methods = await prisma.paymentMethod.findMany({
      orderBy: [{ isDefault: "desc" }, { name: "asc" }],
    });
    return NextResponse.json({
      paymentMethods: methods.map(serializePaymentMethod),
    });
  } catch (error) {
    console.error("Error fetching payment methods:", error);
    return NextResponse.json(
      { message: "Impossible de charger les moyens de paiement." },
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

  const type = typeof body.type === "string" && METHOD_TYPES.has(body.type)
    ? body.type
    : "mobile_money";
  const isDefault = Boolean(body.isDefault);

  try {
    const exists = await prisma.paymentMethod.findUnique({ where: { name } });
    if (exists) {
      return NextResponse.json(
        { message: "Un moyen de paiement porte déjà ce nom." },
        { status: 409 }
      );
    }

    const method = await prisma.$transaction(async (tx) => {
      if (isDefault) {
        await tx.paymentMethod.updateMany({ data: { isDefault: false } });
      }
      return tx.paymentMethod.create({
        data: {
          name,
          type,
          provider: typeof body.provider === "string" && body.provider ? body.provider : null,
          accountName:
            typeof body.accountName === "string" && body.accountName ? body.accountName : null,
          accountNumber:
            typeof body.accountNumber === "string" && body.accountNumber
              ? body.accountNumber
              : null,
          currency: typeof body.currency === "string" && body.currency ? body.currency : "XOF",
          isEnabled: body.isEnabled === undefined ? true : Boolean(body.isEnabled),
          isDefault,
        },
      });
    });

    return NextResponse.json(
      { paymentMethod: serializePaymentMethod(method) },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating payment method:", error);
    return NextResponse.json(
      { message: "Impossible de créer le moyen de paiement." },
      { status: 500 }
    );
  }
}
