export const formatCurrency = (amount: number, currency: string = 'EUR') => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency,
  }).format(amount);
};

export const calculateTotal = (amounts: number[]) => {
  return amounts.reduce((acc, curr) => acc + curr, 0);
};
