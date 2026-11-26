// Shared payment DTOs between the API routes and the payment UI.

export interface PaymentMethodDTO {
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

export interface PaymentParticipantDTO {
  id: string;
  name: string;
  email: string;
  status: string;
}

export interface PaymentEventDTO {
  id: string;
  name: string;
  date: string;
  endDate: string | null;
  location: string | null;
  category: string | null;
  organizerId: string;
  organizerName: string | null;
}

export interface PaymentDTO {
  id: string;
  amount: number;
  paidAmount: number;
  currency: string;
  status: string;
  type: string;
  description: string | null;
  paymentDate: string;
  dueDate: string | null;
  installments: number;
  paidInstallments: number;
  reference: string | null;
  transactionId: string | null;
  userId: string | null;
  participant: PaymentParticipantDTO | null;
  event: PaymentEventDTO;
  paymentMethod: PaymentMethodDTO;
  createdAt: string;
}

export interface PaymentListResponse {
  payments: PaymentDTO[];
}

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  mobile_money: "Mobile Money",
  bank_transfer: "Virement bancaire",
  credit_card: "Carte de crédit",
  debit_card: "Carte de débit",
  cash: "Espèces",
  crypto: "Cryptomonnaie",
};

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  pending: "En attente",
  processing: "En traitement",
  completed: "Payé",
  failed: "Échoué",
  refunded: "Remboursé",
  partial: "Partiel",
  partially_paid: "Partiellement payé",
};
