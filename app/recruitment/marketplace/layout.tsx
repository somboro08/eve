import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Marché de Recrutement Global - EventFlow Pro',
  description: 'Découvrez et recrutez des staffs, sponsors et prestataires pour tous vos événements.',
};

export default function MarketplaceLayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
