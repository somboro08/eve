import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "S'inscrire - EventFlow Pro",
  description: "Créez votre compte EventFlow Pro pour commencer à organiser des événements incroyables.",
};

export default function SignupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
