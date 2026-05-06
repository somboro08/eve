import { PaymentMethod } from '../types';

export const calculateFees = (
  amount: number,
  paymentMethod: PaymentMethod,
  isInternational: boolean = false
): {
  platform: number;
  provider: number;
  tax: number;
  total: number;
} => {
  let platformFee = 0;
  let providerFee = 0;
  let tax = 0;

  // Frais de plateforme (1.5% minimum 100 FCFA)
  platformFee = Math.max(amount * 0.015, 100);

  // Frais selon la méthode de paiement
  switch (paymentMethod.type) {
    case 'mobile_money':
      switch (paymentMethod.operator) {
        case 'MTN MOMO':
          providerFee = amount * 0.02; // 2%
          break;
        case 'MOOV Money':
          providerFee = amount * 0.018; // 1.8%
          break;
        case 'Orange Money':
          providerFee = amount * 0.017; // 1.7%
          break;
        default:
          providerFee = amount * 0.02; // 2% par défaut
      }
      break;

    case 'bank_transfer':
      providerFee = isInternational ? amount * 0.03 : amount * 0.01; // 3% international, 1% local
      break;

    case 'credit_card':
    case 'debit_card':
      providerFee = amount * 0.025; // 2.5%
      break;

    case 'crypto':
      providerFee = amount * 0.01; // 1%
      break;

    default:
      providerFee = amount * 0.02; // 2% par défaut
  }

  // TVA 18% sur les frais de plateforme
  tax = platformFee * 0.18;

  return {
    platform: Math.round(platformFee),
    provider: Math.round(providerFee),
    tax: Math.round(tax),
    total: Math.round(platformFee + providerFee + tax),
  };
};

export const calculateNetAmount = (
  amount: number,
  paymentMethod: PaymentMethod,
  isInternational: boolean = false
): number => {
  const fees = calculateFees(amount, paymentMethod, isInternational);
  return amount - fees.total;
};

export const formatCurrency = (
  amount: number,
  currency: string = 'XOF',
  locale: string = 'fr-CI'
): string => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const validatePaymentMethod = (
  paymentMethod: PaymentMethod,
  amount: number
): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!paymentMethod.isActive) {
    errors.push('Ce moyen de paiement est désactivé');
  }

  if (paymentMethod.dailyLimit && amount > paymentMethod.dailyLimit) {
    errors.push(`Le montant dépasse la limite quotidienne de ${paymentMethod.dailyLimit.toLocaleString()} ${paymentMethod.currency}`);
  }

  if (paymentMethod.transactionLimit && amount > paymentMethod.transactionLimit) {
    errors.push(`Le montant dépasse la limite par transaction de ${paymentMethod.transactionLimit.toLocaleString()} ${paymentMethod.currency}`);
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const generatePaymentReference = (prefix: string = 'PAY'): string => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
};
