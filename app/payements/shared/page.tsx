"use client";

import Link from "next/link";
import { ArrowRight, CreditCard, History, Settings2 } from "lucide-react";
import { Container } from "@/components/layout/Container";

export default function SharedPaymentsPage() {
  return (
    <Container className="py-12">
      <div className="max-w-5xl mx-auto">
        <div className="mb-10">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-text-info mb-3">EventFlow Pro / Paiements</p>
          <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-text-primary mb-3">Centre de paiements</h1>
          <p className="text-text-secondary max-w-2xl">Accédez rapidement à vos paiements, à l’historique des transactions et à la configuration des encaissements.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { href: "/payements/user", icon: CreditCard, title: "Mes paiements", text: "Consultez et réglez vos participations." },
            { href: "/payements/user", icon: History, title: "Historique", text: "Retrouvez vos transactions et reçus." },
            { href: "/payements/admin", icon: Settings2, title: "Administration", text: "Configurez les paiements de vos participants." },
          ].map(({ href, icon: Icon, title, text }) => (
            <Link key={href + title} href={href} className="group rounded-xl border border-border-tertiary bg-background-primary p-6 transition hover:-translate-y-0.5 hover:border-border-secondary hover:shadow-sm">
              <Icon className="w-6 h-6 text-text-info mb-5" />
              <h2 className="text-base font-medium text-text-primary mb-2">{title}</h2>
              <p className="text-sm text-text-secondary leading-relaxed mb-6">{text}</p>
              <span className="inline-flex items-center gap-2 text-xs font-medium text-text-info">Ouvrir <ArrowRight className="w-3.5 h-3.5 transition group-hover:translate-x-1" /></span>
            </Link>
          ))}
        </div>
      </div>
    </Container>
  );
}
