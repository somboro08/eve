import React from 'react';
import { Badge } from '@/components/ui/Badge';

interface PaymentStatusBadgeProps {
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
}

export const PaymentStatusBadge: React.FC<PaymentStatusBadgeProps> = ({ status }) => {
  const statusConfig = {
    PENDING: { label: 'En attente', variant: 'accent-orange' as const },
    COMPLETED: { label: 'Complété', variant: 'accent-cyan' as const },
    FAILED: { label: 'Échoué', variant: 'accent-pink' as const },
    REFUNDED: { label: 'Remboursé', variant: 'accent-purple' as const },
  };

  const { label, variant } = statusConfig[status] || { label: status, variant: 'secondary' as const };

  return <Badge variant={variant}>{label}</Badge>;
};

export default PaymentStatusBadge;
