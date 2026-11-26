import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { Prisma } from "@prisma/client";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";
import {
  PAYMENT_INCLUDE,
  makeReference,
  serializePayment,
} from "@/app/payements/lib/serialize";

const PAYMENT_TYPES = new Set([
  "event",
  "training",
  "workshop",
  "subscription",
  "donation",
  "other",
]);

const DEFAULT_METHOD_NAMES: Record<string, string> = {
  mobile_money: "Mobile Money",
  bank_transfer: "Virement bancaire",
  credit_card: "Carte de crédit",
  debit_card: "Carte de débit",
  cash: "Espèces",
  crypto: "Cryptomonnaie",
};

/**
 * GET /api/payments
 * Query params:
 *  - scope: "mine" (payer) | "organizer" (events I own or administer)
 *  - eventId: restrict to one event
 *  - status: restrict to one status
 */
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope") ?? "mine";
  const eventId = searchParams.get("eventId");
  const status = searchParams.get("status");

  const userId = session.user.id;
  const email = session.user.email?.trim().toLowerCase();

  let where: Prisma.PaymentWhereInput = {};

  if (scope === "organizer") {
    where = {
      event: {
        OR: [
          { organizerId: userId },
          { admins: { some: { id: userId } } },
        ],
      },
    };
  } else {
    where = email
      ? {
          OR: [
            { userId },
            { participant: { is: { email: { equals: email, mode: "insensitive" } } } },
          ],
        }
      : { userId };
  }

  if (eventId) where.eventId = eventId;
  if (status) where.status = status;

  try {
    const payments = await prisma.payment.findMany({
      where,
      include: PAYMENT_INCLUDE,
      orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({
      payments: payments.map(serializePayment),
    });
  } catch (error) {
    console.error("Error fetching payments:", error);
    return NextResponse.json(
      { message: "Impossible de charger les paiements." },
      { status: 500 }
    );
  }
}

/**
 * POST /api/payments
 * Creates one payment per participant for an event owned/administered by the user.
 */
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

  const eventId: string | undefined = body.eventId;
  if (!eventId) {
    return NextResponse.json({ message: "eventId est requis." }, { status: 400 });
  }

  const requestedIds: string[] = Array.isArray(body.participantIds)
    ? body.participantIds.filter((id: unknown): id is string => typeof id === "string")
    : [];

  if (requestedIds.length === 0) {
    return NextResponse.json(
      { message: "Sélectionnez au moins un participant." },
      { status: 400 }
    );
  }

  try {
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: { admins: { select: { id: true } } },
    });

    if (!event) {
      return NextResponse.json({ message: "Événement introuvable." }, { status: 404 });
    }

    const canManage =
      event.organizerId === session.user.id ||
      event.admins.some((admin) => admin.id === session.user.id);

    if (!canManage) {
      return NextResponse.json(
        { message: "Vous n'êtes pas autorisé à gérer les paiements de cet événement." },
        { status: 403 }
      );
    }

    const participants = await prisma.participant.findMany({
      where: { id: { in: requestedIds }, eventId },
      include: { ticketType: true },
    });

    if (participants.length === 0) {
      return NextResponse.json(
        { message: "Aucun participant valide trouvé pour cet événement." },
        { status: 400 }
      );
    }

    // Resolve (or create) the payment method to attach to the payments.
    let paymentMethod = body.paymentMethodId
      ? await prisma.paymentMethod.findUnique({ where: { id: body.paymentMethodId } })
      : null;

    if (!paymentMethod) {
      const methodType =
        typeof body.methodType === "string" && DEFAULT_METHOD_NAMES[body.methodType]
          ? body.methodType
          : "mobile_money";
      const methodName =
        typeof body.methodName === "string" && body.methodName.trim().length > 0
          ? body.methodName.trim()
          : DEFAULT_METHOD_NAMES[methodType];

      paymentMethod = await prisma.paymentMethod.findUnique({ where: { name: methodName } });
      if (!paymentMethod) {
        const isFirstMethod = (await prisma.paymentMethod.count()) === 0;
        paymentMethod = await prisma.paymentMethod.create({
          data: {
            name: methodName,
            type: methodType,
            provider: methodType === "mobile_money" ? methodName : null,
            currency: typeof body.currency === "string" ? body.currency : "XOF",
            isEnabled: true,
            isDefault: isFirstMethod,
          },
        });
      }
    }

    const paymentType =
      typeof body.type === "string" && PAYMENT_TYPES.has(body.type) ? body.type : "event";
    const installments = Number.isFinite(body.installments) && body.installments > 0
      ? Math.min(Math.round(body.installments), 60)
      : 1;
    const dueDate = body.dueDate ? new Date(body.dueDate) : event.date;
    if (Number.isNaN(dueDate.getTime())) {
      return NextResponse.json({ message: "Date d'échéance invalide." }, { status: 400 });
    }

    const amounts: Record<string, number> =
      body.amounts && typeof body.amounts === "object" ? body.amounts : {};

    // Link participants to platform users through their email when possible.
    const emails = participants.map((participant) => participant.email.toLowerCase());
    const users = await prisma.user.findMany({
      where: { email: { in: emails, mode: "insensitive" } },
      select: { id: true, email: true },
    });
    const userIdByEmail = new Map(
      users
        .filter((user): user is { id: string; email: string } => Boolean(user.email))
        .map((user) => [user.email.toLowerCase(), user.id])
    );

    const draftPayments = participants.map((participant) => {
      const perParticipantAmount = Number(amounts[participant.id]);
      const fallbackAmount = Number(body.amount);
      const ticketPrice = participant.ticketType?.price ?? 0;
      const eventPrice = event.price ?? 0;

      let amount = Number.isFinite(perParticipantAmount) && perParticipantAmount > 0
        ? perParticipantAmount
        : Number.isFinite(fallbackAmount) && fallbackAmount > 0
          ? fallbackAmount
          : ticketPrice > 0
            ? ticketPrice
            : eventPrice;

      if (!Number.isFinite(amount) || amount < 0) amount = 0;

      return {
        participant,
        amount,
      };
    });

    if (draftPayments.every((draft) => draft.amount <= 0)) {
      return NextResponse.json(
        { message: "Définissez un montant supérieur à zéro." },
        { status: 400 }
      );
    }

    const created = await prisma.$transaction(
      draftPayments.map(({ participant, amount }) =>
        prisma.payment.create({
          data: {
            amount,
            currency: typeof body.currency === "string" ? body.currency : "XOF",
            status: "pending",
            type: paymentType,
            description:
              typeof body.description === "string" && body.description.trim().length > 0
                ? body.description.trim()
                : `Paiement pour ${event.name}`,
            dueDate,
            installments,
            participantId: participant.id,
            userId: userIdByEmail.get(participant.email.toLowerCase()) ?? null,
            eventId,
            paymentMethodId: paymentMethod.id,
            reference: makeReference(),
          },
          include: PAYMENT_INCLUDE,
        })
      )
    );

    return NextResponse.json(
      { payments: created.map(serializePayment) },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating payments:", error);
    return NextResponse.json(
      { message: "Impossible de créer les paiements." },
      { status: 500 }
    );
  }
}
