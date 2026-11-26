import type {
  PaymentMethod as UiPaymentMethod,
  PaymentMethodType,
  PaymentStatus,
  Transaction,
  UserPaymentItem,
} from "../types";
import type { PaymentDTO, PaymentMethodDTO } from "./dto";

const STATUS_MAP: Record<string, PaymentStatus> = {
  pending: "pending",
  processing: "processing",
  completed: "completed",
  failed: "failed",
  refunded: "refunded",
  partial: "partial",
  partially_paid: "partially_paid",
};

const METHOD_TYPES: PaymentMethodType[] = [
  "bank_transfer",
  "mobile_money",
  "credit_card",
  "debit_card",
  "cash",
  "crypto",
];

function asMethodType(value: string): PaymentMethodType {
  return METHOD_TYPES.includes(value as PaymentMethodType)
    ? (value as PaymentMethodType)
    : "mobile_money";
}

export function toUiPaymentMethod(method: PaymentMethodDTO): UiPaymentMethod {
  return {
    id: method.id,
    type: asMethodType(method.type),
    provider: method.provider || method.name,
    accountName: method.accountName || "",
    accountNumber: method.accountNumber || "",
    isDefault: method.isDefault,
    isActive: method.isEnabled,
    currency: method.currency || "XOF",
  };
}

export function availableMethodTypes(methods: PaymentMethodDTO[]): PaymentMethodType[] {
  const enabled = methods.filter((method) => method.isEnabled);
  const types = enabled.map((method) => asMethodType(method.type));
  const unique = Array.from(new Set(types));
  return unique.length > 0 ? unique : ["mobile_money", "bank_transfer", "credit_card"];
}

export function toUserPaymentItem(
  payment: PaymentDTO,
  userId: string,
  methods: PaymentMethodDTO[] = []
): UserPaymentItem {
  const paid = Math.max(0, payment.paidAmount || 0);
  const remaining = Math.max(0, payment.amount - paid);

  return {
    id: payment.id,
    userId: payment.userId || userId,
    type: (payment.type as UserPaymentItem["type"]) || "event",
    itemId: payment.event.id,
    itemName: payment.event.name,
    description: payment.description || `Paiement pour ${payment.event.name}`,
    amount: remaining > 0 ? remaining : payment.amount,
    currency: payment.currency || "XOF",
    originalAmount: payment.amount,
    frequency: "one_time",
    installments: Math.max(1, payment.installments || 1),
    paidInstallments: payment.paidInstallments || 0,
    nextDueDate: payment.dueDate || payment.event.date,
    status: STATUS_MAP[payment.status] || "pending",
    allowedMethods: availableMethodTypes(methods),
    eventDate: payment.event.date,
    location: payment.event.location || undefined,
    organizer: payment.event.organizerName || "Organisateur",
    category: payment.event.category || "Événement",
    tags: [],
    metadata: {
      paidAmount: paid,
      totalAmount: payment.amount,
      reference: payment.reference,
      paymentMethod: payment.paymentMethod,
    },
  };
}

export function toTransaction(payment: PaymentDTO): Transaction {
  const method = toUiPaymentMethod(payment.paymentMethod);
  const amount = payment.paidAmount > 0 ? payment.paidAmount : payment.amount;

  return {
    id: payment.id,
    userId: payment.userId || "",
    amount,
    currency: payment.currency || "XOF",
    netAmount: amount,
    fees: { platform: 0, provider: 0, tax: 0 },
    paymentMethod: method,
    status: STATUS_MAP[payment.status] || "pending",
    transactionDate: payment.paymentDate,
    reference: payment.reference || payment.transactionId || payment.id,
    description: payment.description || `Paiement ${payment.event.name}`,
    metadata: {
      eventId: payment.event.id,
      participantId: payment.participant?.id,
      participantName: payment.participant?.name,
    },
  };
}
