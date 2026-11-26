"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { 
  Ticket, CreditCard, Plus, Trash2, 
  Edit2, CheckCircle, XCircle, 
  DollarSign, Tag, Info, AlertTriangle, Loader2, ChevronRight
} from "lucide-react";

export default function TicketsPaymentsPage() {
  const { id } = useParams();
  const [ticketTypes, setTicketTypes] = useState<any[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshPaymentMethods = async () => {
    const response = await fetch(`/api/events/${id}/edit/payment-methods`);
    if (response.ok) setPaymentMethods(await response.json());
  };

  const togglePaymentMethod = async (method: any) => {
    const nextEnabled = !method.isEnabled;
    setPaymentMethods((current) => current.map((item) =>
      item.id === method.id ? { ...item, isEnabled: nextEnabled } : item
    ));
    const response = await fetch(`/api/payment-methods/${method.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: method.name, isEnabled: nextEnabled }),
    });
    if (!response.ok) await refreshPaymentMethods();
  };

  useEffect(() => {
    const fetchData = async () => {
       try {
          const [ticketsRes, paymentsRes] = await Promise.all([
             fetch(`/api/events/${id}/edit/ticket-types`),
             fetch(`/api/events/${id}/edit/payment-methods`)
          ]);
          if (ticketsRes.ok && paymentsRes.ok) {
            const tickets = await ticketsRes.json();
            const payments = await paymentsRes.json();
            setTicketTypes(tickets);
            setPaymentMethods(payments);
          }
       } catch (err) {
          console.error("Failed to fetch config data", err);
       } finally {
          setLoading(false);
       }
    };
    fetchData();
  }, [id]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-32 bg-background-tertiary">
      <Loader2 className="w-10 h-10 text-c-purple-600 mb-4 animate-spin" />
      <span className="text-sm font-medium text-text-secondary">Chargement de la billetterie...</span>
    </div>
  );

  return (
    <div className="space-y-12 max-w-5xl font-sans text-text-primary">
      <div className="flex justify-between items-end pb-6 border-b-px-05 border-b-border-tertiary">
        <div>
          <h2 className="text-2xl font-medium tracking-tight">Billetterie & Paiements</h2>
          <p className="text-sm text-text-secondary mt-1">Gérez vos types de billets et vos méthodes d'encaissement.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Tickets Section */}
        <div className="lg:col-span-2 space-y-6">
           <div className="flex justify-between items-center px-1">
              <h3 className="text-sm font-medium uppercase tracking-wider text-text-tertiary flex items-center">
                 <Ticket className="h-4 w-4 mr-2" />
                 Types de billets
              </h3>
              <Link href={`/events/${id}/edit/ticket-types`} className="text-text-info text-xs font-medium flex items-center hover:bg-background-secondary px-3 py-1.5 rounded-md transition-colors border-px-05 border-transparent hover:border-border-tertiary">
                 <Plus className="h-3.5 w-3.5 mr-1.5" /> Nouveau billet
              </Link>
           </div>
           
           <div className="grid gap-4">
              {ticketTypes.length === 0 ? (
                <div className="p-12 bg-background-secondary rounded-lg border-px-05 border-dashed border-border-tertiary text-center">
                   <p className="text-text-tertiary text-sm">Aucun type de billet créé.</p>
                </div>
              ) : (
                ticketTypes.map((ticket) => (
                  <div key={ticket.id} className="bg-background-primary border-px-05 border-border-tertiary rounded-lg p-5 flex justify-between items-center group hover:border-border-secondary transition-colors">
                     <div className="flex items-center space-x-4">
                        <div className="p-3 bg-background-secondary text-text-info rounded-md border-px-05 border-border-tertiary">
                           <Tag className="h-5 w-5" strokeWidth={1.5} />
                        </div>
                        <div>
                           <h4 className="text-base font-medium">{ticket.name}</h4>
                           <div className="flex items-center space-x-3 mt-1 text-xs">
                              <span className="font-medium text-text-info">{ticket.price} €</span>
                              <span className="text-border-tertiary">|</span>
                              <span className="text-text-secondary">{ticket.quantity || 'Illimité'} dispos</span>
                           </div>
                        </div>
                     </div>
                     <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Link href={`/events/${id}/edit/ticket-types`} className="p-2 text-text-tertiary hover:text-text-info hover:bg-background-secondary rounded-md transition-colors">
                           <Edit2 className="h-4 w-4" />
                        </Link>
                        <Link href={`/events/${id}/edit/ticket-types`} className="p-2 text-text-tertiary hover:text-text-danger hover:bg-background-danger/10 rounded-md transition-colors">
                           <Trash2 className="h-4 w-4" />
                        </Link>
                     </div>
                  </div>
                ))
              )}
           </div>
        </div>

        {/* Payments Section */}
        <div className="space-y-6">
           <h3 className="text-sm font-medium uppercase tracking-wider text-text-tertiary flex items-center px-1">
              <CreditCard className="h-4 w-4 mr-2" />
              Méthodes de paiement
           </h3>
           
           <div className="bg-background-primary border-px-05 border-border-tertiary rounded-lg overflow-hidden">
              <div className="divide-y divide-border-tertiary">
                 {paymentMethods.length > 0 ? paymentMethods.map((method) => (
                   <div key={method.id} className="p-4 flex items-center justify-between hover:bg-background-secondary/50 transition-colors">
                      <div className="flex items-center space-x-3">
                         {method.isEnabled ? <CheckCircle className="h-4 w-4 text-text-success" /> : <XCircle className="h-4 w-4 text-text-tertiary" />}
                         <span className={`text-sm font-medium ${method.isEnabled ? 'text-text-primary' : 'text-text-tertiary'}`}>{method.name}</span>
                      </div>
                      <button 
                        onClick={() => togglePaymentMethod(method)}
                        className={`w-9 h-5 rounded-full transition-all relative ${method.isEnabled ? 'bg-text-success' : 'bg-border-tertiary'}`}
                      >
                        <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all ${method.isEnabled ? 'left-5' : 'left-1'}`}></div>
                      </button>
                   </div>
                 )) : (
                    <div className="p-4 text-xs text-text-tertiary italic text-center">Aucune méthode configurée</div>
                 )}
              </div>
              <div className="p-3 bg-background-secondary border-t-px-05 border-t-border-tertiary">
                 <Link href={`/events/${id}/edit/payment-methods`} className="w-full py-2 text-xs font-medium text-text-secondary hover:text-text-info flex items-center justify-center transition-colors">
                    <Plus className="h-3.5 w-3.5 mr-1.5" /> Ajouter une méthode
                 </Link>
              </div>
           </div>
           
           {/* Info Card */}
           <div className="bg-background-info border-px-05 border-border-info/30 rounded-lg p-5 space-y-3">
              <div className="flex items-center space-x-2 text-text-info">
                 <Info className="h-4 w-4" />
                 <span className="text-[10px] font-medium uppercase tracking-wider">Note technique</span>
              </div>
              <p className="text-xs text-text-info/80 leading-relaxed font-normal">
                 Les paiements via Stripe sont recommandés pour une gestion automatique des confirmations et des remboursements.
              </p>
           </div>
        </div>
      </div>
    </div>
  );
}
