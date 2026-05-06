interface RequestStatusBadgeProps {
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
}

export default function RequestStatusBadge({ status }: RequestStatusBadgeProps) {
  const getStatusConfig = () => {
    switch (status) {
      case 'PENDING':
        return {
          label: 'En attente',
          bgColor: 'bg-yellow-100',
          textColor: 'text-yellow-800',
          dotColor: 'bg-yellow-400',
        };
      case 'ACCEPTED':
        return {
          label: 'Acceptée',
          bgColor: 'bg-green-100',
          textColor: 'text-green-800',
          dotColor: 'bg-green-400',
        };
      case 'REJECTED':
        return {
          label: 'Refusée',
          bgColor: 'bg-red-100',
          textColor: 'text-red-800',
          dotColor: 'bg-red-400',
        };
      default:
        return {
          label: 'Inconnu',
          bgColor: 'bg-gray-100',
          textColor: 'text-gray-800',
          dotColor: 'bg-gray-400',
        };
    }
  };

  const config = getStatusConfig();

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${config.bgColor} ${config.textColor}`}>
      <span className={`w-2 h-2 rounded-full ${config.dotColor}`}></span>
      {config.label}
    </span>
  );
}
