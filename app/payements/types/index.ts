export type EventStatus = 'upcoming' | 'ongoing' | 'completed';
export type PaymentStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'refunded' | 'partially_paid' | 'partial';
export type PaymentType = 'event' | 'training' | 'workshop' | 'subscription' | 'donation' | 'other';
export type PaymentFrequency = 'one_time' | 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
export type PaymentMethodType = 'bank_transfer' | 'mobile_money' | 'credit_card' | 'debit_card' | 'cash' | 'crypto';

export interface MobileMoneyOperator {
  id: string;
  name: 'MTN MOMO' | 'MOOV Money' | 'Celtis Cash' | 'Orange Money' | 'Wave';
  logo: string;
  countries: string[];
  currency: string;
  fees: {
    percentage: number;
    fixed: number;
  };
}

export interface BankDetails {
  bankName: string;
  accountName: string;
  accountNumber: string;
  iban?: string;
  swiftCode?: string;
  branchCode?: string;
}

export interface PaymentMethod {
  id: string;
  type: PaymentMethodType;
  provider: string;
  operator?: MobileMoneyOperator['name'];
  accountName: string;
  accountNumber: string;
  bankDetails?: BankDetails;
  isDefault: boolean;
  isActive: boolean;
  currency: string;
  dailyLimit?: number;
  transactionLimit?: number;
}

export interface ParticipantPayment {
  participantId: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
  amount: number;
  currency: string;
  paymentMethod?: PaymentMethod;
  operator?: MobileMoneyOperator['name'];
  phoneNumber?: string;
  status: PaymentStatus;
  dueDate: string;
  paidAt?: string;
  transactionId?: string;
  fees: {
    platform: number;
    provider: number;
    total: number;
  };
  netAmount: number;
}

export interface PaymentRequest {
  id: string;
  eventId: string;
  title: string;
  description: string;
  totalAmount: number;
  currency: string;
  participants: ParticipantPayment[];
  paymentMethods: PaymentMethod[];
  defaultMethod?: PaymentMethod;
  status: PaymentStatus;
  createdAt: string;
  dueDate: string;
  organizerId: string;
  allowPartial: boolean;
  allowMultipleMethods: boolean;
  notificationsSent: boolean;
}

export interface UserPaymentItem {
  id: string;
  userId: string;
  type: PaymentType;
  itemId: string;
  itemName: string;
  description: string;
  amount: number;
  currency: string;
  originalAmount?: number;
  discount?: number;
  frequency: PaymentFrequency;
  installments: number;
  paidInstallments: number;
  nextDueDate: string;
  status: PaymentStatus;
  allowedMethods: PaymentMethodType[];
  eventDate?: string;
  location?: string;
  organizer: string;
  category: string;
  tags: string[];
  metadata?: Record<string, any>;
}

export interface Participant {
  id: string;
  name: string;
  email: string;
  title: string;
  role: string;
  avatar: string;
  company?: string;
  phone?: string;
  eventId: string;
}

export interface Transaction {
  id: string;
  paymentRequestId?: string;
  userId: string;
  beneficiaryId?: string;
  amount: number;
  currency: string;
  netAmount: number;
  fees: {
    platform: number;
    provider: number;
    tax: number;
  };
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  transactionDate: string;
  reference: string;
  description: string;
  receiptUrl?: string;
  invoiceNumber?: string;
  metadata?: Record<string, any>;
}

export interface Beneficiary {
  id: string;
  userId: string;
  name: string;
  email: string;
  phoneNumber: string;
  paymentMethod: PaymentMethodType;
  operator?: MobileMoneyOperator['name'];
  accountNumber: string;
  bankDetails?: BankDetails;
  isVerified: boolean;
  relationship?: string;
  lastUsed: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  status: EventStatus;
  organizer: string;
  location: string;
  category: string;
  paymentEnabled: boolean;
  paymentDeadline?: string;
  price?: number;
  currency?: string;
}
