"use client";

import { Container } from "@/components/layout/Container";

export default function SharedPaymentsPage() {
  return (
    <Container className="py-20">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-4xl font-thin text-text-primary uppercase tracking-[0.2em] mb-6">
          Shared_Payments
        </h1>
        <p className="text-text-secondary uppercase tracking-widest text-sm">
          Payment processing module // v2.0
        </p>
      </div>
    </Container>
  );
}
