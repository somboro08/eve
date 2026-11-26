import type { Prisma } from "@prisma/client";
import type { PaymentDTO, PaymentMethodDTO } from "./dto";

export type PaymentWithRelations = Prisma.PaymentGetPayload<{
  include: {
    event: { include: { organizer: { select: { name: true } } } };
    participant: true;
    paymentMethod: true;
  };
}>;

export function serializePayment(payment: PaymentWithRelations): PaymentDTO {
  return {
    id: payment.id,
    amount: payment.amount,
    paidAmount: payment.paidAmount,
    currency: payment.currency,
    status: payment.status,
    type: payment.type,
    description: payment.description,
    paymentDate: payment.paymentDate.toISOString(),
    dueDate: payment.dueDate ? payment.dueDate.toISOString() : null,
    installments: payment.installments,
    paidInstallments: payment.paidInstallments,
    reference: payment.reference,
    transactionId: payment.transactionId,
    userId: payment.userId,
    participant: payment.participant
      ? {
          id: payment.participant.id,
          name: payment.participant.name,
          email: payment.participant.email,
          status: payment.participant.status,
        }
      : null,
    event: {
      id: payment.event.id,
      name: payment.event.name,
      date: payment.event.date.toISOString(),
      endDate: payment.event.endDate ? payment.event.endDate.toISOString() : null,
      location: payment.event.location,
      category: payment.event.category,
      organizerId: payment.event.organizerId,
      organizerName: payment.event.organizer?.name ?? null,
    },
    paymentMethod: serializePaymentMethod(payment.paymentMethod),
    createdAt: payment.createdAt.toISOString(),
  };
}

export function serializePaymentMethod(
  method: {
    id: string;
    name: string;
    type: string;
    provider: string | null;
    accountName: string | null;
    accountNumber: string | null;
    currency: string;
    isDefault: boolean;
    isEnabled: boolean;
  }
): PaymentMethodDTO {
  return {
    id: method.id,
    name: method.name,
    type: method.type,
    provider: method.provider,
    accountName: method.accountName,
    accountNumber: method.accountNumber,
    currency: method.currency,
    isDefault: method.isDefault,
    isEnabled: method.isEnabled,
  };
}

export const PAYMENT_INCLUDE = {
  event: { include: { organizer: { select: { name: true } } } },
  participant: true,
  paymentMethod: true,
} as const;

export function makeReference(prefix = "PAY") {
  const stamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${prefix}-${stamp}-${random}`;
}
