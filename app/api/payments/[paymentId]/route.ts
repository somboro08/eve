import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import prisma from "@/lib/prisma";
import { makeReference, serializePayment } from "@/app/payements/lib/serialize";

const PAYMENT_STATUSES = new Set([
  "pending",
  "processing",
  "completed",
  "failed",
  "refunded",
  "partial",
]);

const PAYMENT_INCLUDE = {
  event: {
    include: {
      organizer: { select: { name: true } },
      admins: { select: { id: true } },
    },
  },
  participant: true,
  paymentMethod: true,
} as const;

async function loadPayment(paymentId: string) {
  return prisma.payment.findUnique({
    where: { id: paymentId },
    include: PAYMENT_INCLUDE,
  });
}

function canManage(
  payment: NonNullable<Awaited<ReturnType<typeof loadPayment>>>,
  userId: string
) {
  return (
    payment.event.organizerId === userId ||
    payment.event.admins.some((admin) => admin.id === userId)
  );
}

function isPayer(
  payment: NonNullable<Awaited<ReturnType<typeof loadPayment>>>,
  userId: string,
  email?: string | null
) {
  if (payment.userId === userId) return true;
  const participantEmail = payment.participant?.email?.toLowerCase();
  return Boolean(email && participantEmail && participantEmail === email.toLowerCase());
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ paymentId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { paymentId } = await context.params;
  try {
    const payment = await loadPayment(paymentId);
    if (!payment) {
      return NextResponse.json({ message: "Paiement introuvable." }, { status: 404 });
    }
    if (!canManage(payment, session.user.id) && !isPayer(payment, session.user.id, session.user.email)) {
      return NextResponse.json({ message: "Accès refusé." }, { status: 403 });
    }
    return NextResponse.json({ payment: serializePayment(payment) });
  } catch (error) {
    console.error("Error fetching payment:", error);
    return NextResponse.json(
      { message: "Impossible de charger le paiement." },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/payments/[paymentId]
 * - action "pay": record a (possibly partial) payment (payer or organizer)
 * - action "update" (default): organizer-only update of the payment settings
 */
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ paymentId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { paymentId } = await context.params;
  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Corps de requête invalide." }, { status: 400 });
  }

  try {
    const payment = await loadPayment(paymentId);
    if (!payment) {
      return NextResponse.json({ message: "Paiement introuvable." }, { status: 404 });
    }

    const manager = canManage(payment, session.user.id);
    const payer = isPayer(payment, session.user.id, session.user.email);
    if (!manager && !payer) {
      return NextResponse.json({ message: "Accès refusé." }, { status: 403 });
    }

    // Payment settlement by the participant.
    if (body.action === "pay") {
      if (["completed", "refunded"].includes(payment.status)) {
        return NextResponse.json(
          { message: "Ce paiement est déjà réglé." },
          { status: 409 }
        );
      }

      const remaining = Math.max(0, payment.amount - payment.paidAmount);
      const requestedAmount = Number(body.amount);
      const amountToApply = Number.isFinite(requestedAmount) && requestedAmount > 0
        ? Math.min(requestedAmount, remaining)
        : remaining;

      if (amountToApply <= 0) {
        return NextResponse.json(
          { message: "Le montant du paiement doit être supérieur à zéro." },
          { status: 400 }
        );
      }

      const newPaidAmount = Math.min(payment.amount, payment.paidAmount + amountToApply);
      const completed = newPaidAmount >= payment.amount - 0.001;
      const paidInstallments = completed
        ? payment.installments
        : payment.installments > 1
          ? Math.min(payment.installments - 1, payment.paidInstallments + 1)
          : payment.paidInstallments;

      const methodId = typeof body.paymentMethodId === "string" && body.paymentMethodId
        ? body.paymentMethodId
        : payment.paymentMethodId;

      const updated = await prisma.payment.update({
        where: { id: paymentId },
        data: {
          paidAmount: newPaidAmount,
          paidInstallments,
          status: completed ? "completed" : "partial",
          paymentDate: new Date(),
          transactionId: payment.transactionId ?? makeReference("TXN"),
          paymentMethodId: methodId,
        },
        include: PAYMENT_INCLUDE,
      });

      return NextResponse.json({ payment: serializePayment(updated) });
    }

    // Only organizers/admins can edit payment settings.
    if (!manager) {
      return NextResponse.json(
        { message: "Seul l'organisateur peut modifier ce paiement." },
        { status: 403 }
      );
    }

    const data: any = {};

    if (body.status !== undefined) {
      const status = String(body.status).toLowerCase();
      if (!PAYMENT_STATUSES.has(status)) {
        return NextResponse.json({ message: "Statut invalide." }, { status: 400 });
      }
      data.status = status;
      if (status === "completed") {
        data.paidAmount = payment.amount;
        data.paidInstallments = payment.installments;
      }
    }

    if (body.amount !== undefined) {
      const amount = Number(body.amount);
      if (!Number.isFinite(amount) || amount < 0) {
        return NextResponse.json({ message: "Montant invalide." }, { status: 400 });
      }
      data.amount = amount;
    }

    if (body.dueDate !== undefined) {
      const dueDate = body.dueDate ? new Date(body.dueDate) : null;
      if (dueDate && Number.isNaN(dueDate.getTime())) {
        return NextResponse.json({ message: "Date d'échéance invalide." }, { status: 400 });
      }
      data.dueDate = dueDate;
    }

    if (typeof body.description === "string") data.description = body.description;
    if (typeof body.type === "string") data.type = body.type;
    if (typeof body.paymentMethodId === "string" && body.paymentMethodId) {
      data.paymentMethodId = body.paymentMethodId;
    }
    if (body.installments !== undefined) {
      const installments = Math.round(Number(body.installments));
      if (!Number.isFinite(installments) || installments < 1) {
        return NextResponse.json({ message: "Nombre de versements invalide." }, { status: 400 });
      }
      data.installments = Math.min(installments, 60);
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ message: "Aucune modification fournie." }, { status: 400 });
    }

    const updated = await prisma.payment.update({
      where: { id: paymentId },
      data,
      include: PAYMENT_INCLUDE,
    });

    return NextResponse.json({ payment: serializePayment(updated) });
  } catch (error) {
    console.error("Error updating payment:", error);
    return NextResponse.json(
      { message: "Impossible de mettre à jour le paiement." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ paymentId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { paymentId } = await context.params;
  try {
    const payment = await loadPayment(paymentId);
    if (!payment) {
      return NextResponse.json({ message: "Paiement introuvable." }, { status: 404 });
    }
    if (!canManage(payment, session.user.id)) {
      return NextResponse.json(
        { message: "Seul l'organisateur peut supprimer ce paiement." },
        { status: 403 }
      );
    }
    await prisma.payment.delete({ where: { id: paymentId } });
    return NextResponse.json({ message: "Paiement supprimé." });
  } catch (error) {
    console.error("Error deleting payment:", error);
    return NextResponse.json(
      { message: "Impossible de supprimer le paiement." },
      { status: 500 }
    );
  }
}
