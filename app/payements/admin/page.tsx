'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import EventSidebar from '../../email/components/EventSidebar';
import PaymentConfigurator from './components/PaymentConfigurator';
import PaymentParticipantList from './components/PaymentParticipantList';
import TransactionHistory from '../shared/components/TransactionHistory';
import type { Event as EmailEvent } from '../../email/types';
import type { PaymentDTO, PaymentMethodDTO } from '../lib/dto';
import { toTransaction, toUiPaymentMethod } from '../lib/ui-mapping';
import type { ParticipantPayment, PaymentRequest, PaymentStatus } from '../types';
import { Settings, Download, Send, Bell, Loader2, RefreshCcw } from 'lucide-react';

interface OrganizerEvent {
  id: string;
  name: string;
  date: string;
  location?: string | null;
  modality?: string | null;
  participants?: number;
}

interface EventParticipant {
  id: string;
  name: string;
  email: string;
  status?: string;
  registrationDate?: string;
  source?: string;
}

const STATUS_VALUES: PaymentStatus[] = [
  'pending',
  'processing',
  'completed',
  'failed',
  'refunded',
  'partial',
];

function deriveEventStatus(date: string): EmailEvent['status'] {
  const eventDate = new Date(date);
  const now = new Date();
  const dayMs = 24 * 60 * 60 * 1000;
  const diff = eventDate.getTime() - now.getTime();
  if (diff > dayMs) return 'upcoming';
  if (diff < -dayMs) return 'completed';
  return 'ongoing';
}

function avatarFor(name: string) {
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name || 'Participant')}`;
}

function formatMoney(amount: number, currency = 'XOF') {
  return `${Number(amount || 0).toLocaleString('fr-FR')} ${currency}`;
}

export default function PaymentAdminPage() {
  const { data: session } = useSession();
  const [events, setEvents] = useState<OrganizerEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<EmailEvent | null>(null);
  const [participants, setParticipants] = useState<ParticipantPayment[]>([]);
  const [payments, setPayments] = useState<PaymentDTO[]>([]);
  const [methods, setMethods] = useState<PaymentMethodDTO[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([]);
  const [globalAmount, setGlobalAmount] = useState<number>(0);
  const [globalPaymentMethod, setGlobalPaymentMethod] = useState<string>('mobile_money');
  const [globalOperator, setGlobalOperator] = useState<string>('MTN MOMO');
  const [isLoadingEvents, setIsLoadingEvents] = useState(true);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currency = payments[0]?.currency || 'XOF';

  const loadEvents = useCallback(async () => {
    setIsLoadingEvents(true);
    setError(null);
    try {
      const response = await fetch('/api/user/events', { cache: 'no-store' });
      const data = await response.json().catch(() => []);
      if (!response.ok) {
        throw new Error(data.message || 'Impossible de charger vos événements.');
      }
      const list: OrganizerEvent[] = Array.isArray(data) ? data : [];
      setEvents(list);

      setSelectedEvent((current) => {
        if (current && list.some((event) => event.id === current.id)) return current;
        if (list.length === 0) return null;
        return {
          id: list[0].id,
          title: list[0].name,
          description: list[0].location || 'Événement',
          startDate: new Date(list[0].date).toLocaleDateString('fr-FR'),
          endDate: new Date(list[0].date).toLocaleDateString('fr-FR'),
          status: deriveEventStatus(list[0].date),
          organizer: session?.user?.name || 'Vous',
          location: list[0].location || '—',
          category: 'Événement',
        };
      });
    } catch (loadError: any) {
      setError(loadError?.message || 'Impossible de charger vos événements.');
    } finally {
      setIsLoadingEvents(false);
    }
  }, [session?.user?.name]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const loadEventDetails = useCallback(async (eventId: string) => {
    setIsLoadingDetails(true);
    setError(null);
    try {
      const [participantsRes, paymentsRes, methodsRes] = await Promise.all([
        fetch(`/api/events/${eventId}/edit/participants`, { cache: 'no-store' }),
        fetch(`/api/payments?scope=organizer&eventId=${eventId}`, { cache: 'no-store' }),
        fetch('/api/payment-methods', { cache: 'no-store' }),
      ]);

      if (!participantsRes.ok) {
        const data = await participantsRes.json().catch(() => ({}));
        throw new Error(data.message || 'Impossible de charger les participants.');
      }

      const participantsData: EventParticipant[] = await participantsRes.json().catch(() => []);
      const paymentsData = paymentsRes.ok ? await paymentsRes.json() : { payments: [] };
      const methodsData = methodsRes.ok ? await methodsRes.json() : { paymentMethods: [] };

      const loadedPayments: PaymentDTO[] = paymentsData.payments ?? [];
      const loadedMethods: PaymentMethodDTO[] = methodsData.paymentMethods ?? [];

      setPayments(loadedPayments);
      setMethods(loadedMethods);
      setSelectedParticipants([]);

      setParticipants(
        (Array.isArray(participantsData) ? participantsData : [])
          .filter((participant) => participant.status !== 'FORM_SUBMITTED')
          .map((participant) => {
          const payment = loadedPayments.find(
            (item) => item.participant?.id === participant.id
          );
          const method = payment ? toUiPaymentMethod(payment.paymentMethod) : undefined;
          const amount = payment ? payment.amount : 0;
          const status = STATUS_VALUES.includes(payment?.status as PaymentStatus)
            ? (payment?.status as PaymentStatus)
            : 'pending';

          return {
            participantId: participant.id,
            name: participant.name,
            email: participant.email,
            avatar: avatarFor(participant.name),
            role:
              participant.status === 'FORM_SUBMITTED'
                ? 'Formulaire'
                : participant.source
                  ? 'Participant'
                  : 'Participant',
            amount,
            currency: payment?.currency || 'XOF',
            paymentMethod: method,
            operator: (method?.provider as ParticipantPayment['operator']) || undefined,
            status,
            dueDate: payment?.dueDate || new Date().toISOString(),
            paidAt: status === 'completed' ? payment?.paymentDate : undefined,
            transactionId: payment?.transactionId || undefined,
            fees: { platform: 0, provider: 0, total: 0 },
            netAmount: amount,
          } as ParticipantPayment;
        })
      );
    } catch (loadError: any) {
      setParticipants([]);
      setPayments([]);
      setError(loadError?.message || 'Impossible de charger les participants.');
    } finally {
      setIsLoadingDetails(false);
    }
  }, []);

  useEffect(() => {
    if (selectedEvent?.id) {
      loadEventDetails(selectedEvent.id);
    }
  }, [selectedEvent?.id, loadEventDetails]);

  const emailEvents: EmailEvent[] = useMemo(
    () =>
      events.map((event) => ({
        id: event.id,
        title: event.name,
        description: event.location || 'Événement',
        startDate: new Date(event.date).toLocaleDateString('fr-FR'),
        endDate: new Date(event.date).toLocaleDateString('fr-FR'),
        status: deriveEventStatus(event.date),
        organizer: session?.user?.name || 'Vous',
        location: event.location || '—',
        category: 'Événement',
      })),
    [events, session?.user?.name]
  );

  const handleEventSelect = (event: EmailEvent) => {
    setSelectedEvent(event);
  };

  const handleParticipantToggle = (participantId: string) => {
    setSelectedParticipants((current) =>
      current.includes(participantId)
        ? current.filter((id) => id !== participantId)
        : [...current, participantId]
    );
  };

  const handleSelectAll = () => {
    setSelectedParticipants(participants.map((participant) => participant.participantId));
  };

  const handleDeselectAll = () => {
    setSelectedParticipants([]);
  };

  const updateParticipantAmount = (participantId: string, amount: number) => {
    setParticipants((current) =>
      current.map((participant) =>
        participant.participantId === participantId
          ? {
              ...participant,
              amount,
              netAmount: amount - participant.fees.total,
            }
          : participant
      )
    );
  };

  const handleApplyGlobalAmount = () => {
    if (selectedParticipants.length === 0) {
      toast.error('Sélectionnez au moins un participant.');
      return;
    }
    setParticipants((current) =>
      current.map((participant) =>
        selectedParticipants.includes(participant.participantId)
          ? {
              ...participant,
              amount: globalAmount,
              netAmount: globalAmount - participant.fees.total,
            }
          : participant
      )
    );
    toast.success(`Montant appliqué à ${selectedParticipants.length} participant(s).`);
  };

  const handleOperatorChange = (participantId: string, operator: string) => {
    setParticipants((current) =>
      current.map((participant) =>
        participant.participantId === participantId
          ? { ...participant, operator: (operator || undefined) as ParticipantPayment['operator'] }
          : participant
      )
    );
  };

  const paymentRequest: PaymentRequest | null = selectedEvent
    ? {
        id: `${selectedEvent.id}-payments`,
        eventId: selectedEvent.id,
        title: `Paiements — ${selectedEvent.title}`,
        description: 'Demandes de paiement pour les participants',
        totalAmount: participants.reduce((sum, participant) => sum + participant.amount, 0),
        currency,
        participants,
        paymentMethods: methods.map(toUiPaymentMethod),
        status: 'pending',
        createdAt: new Date().toISOString(),
        dueDate: '',
        organizerId: session?.user?.id || '',
        allowPartial: false,
        allowMultipleMethods: true,
        notificationsSent: false,
      }
    : null;

  const transactions = useMemo(
    () =>
      payments
        .filter((payment) => ['completed', 'failed', 'refunded', 'partial'].includes(payment.status))
        .map(toTransaction),
    [payments]
  );

  const handleSendPaymentRequests = async () => {
    if (!selectedEvent) return;
    if (selectedParticipants.length === 0) {
      toast.error('Sélectionnez au moins un participant.');
      return;
    }

    const alreadyCovered = new Set(
      payments
        .filter((payment) => payment.participant && payment.status !== 'failed')
        .map((payment) => payment.participant!.id)
    );

    const participantsToBill = participants.filter(
      (participant) =>
        selectedParticipants.includes(participant.participantId) &&
        !alreadyCovered.has(participant.participantId)
    );

    if (participantsToBill.length === 0) {
      toast.error('Les participants sélectionnés ont déjà une demande de paiement.');
      return;
    }

    const amounts = Object.fromEntries(
      participantsToBill.map((participant) => [participant.participantId, participant.amount])
    );

    if (participantsToBill.every((participant) => participant.amount <= 0)) {
      toast.error('Définissez un montant supérieur à zéro.');
      return;
    }

    setIsSending(true);
    try {
      const response = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: selectedEvent.id,
          participantIds: participantsToBill.map((participant) => participant.participantId),
          amounts,
          currency,
          methodType: globalPaymentMethod,
          methodName:
            globalPaymentMethod === 'mobile_money' ? globalOperator : undefined,
          description: `Paiement pour ${selectedEvent.title}`,
          type: 'event',
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || "Impossible d'envoyer les demandes.");
      }

      const created: PaymentDTO[] = data.payments ?? [];
      toast.success(
        `${created.length} demande(s) de paiement créée(s)` +
          (selectedParticipants.length > created.length
            ? ` (${selectedParticipants.length - created.length} ignorée(s))`
            : '')
      );
      await loadEventDetails(selectedEvent.id);
    } catch (sendError: any) {
      toast.error(sendError?.message || "Impossible d'envoyer les demandes.");
    } finally {
      setIsSending(false);
    }
  };

  const exportPayments = () => {
    if (!selectedEvent) return;
    const rows = [
      ['Participant', 'Email', 'Montant', 'Devise', 'Statut', 'Référence'],
      ...participants.map((participant) => {
        const payment = payments.find(
          (item) => item.participant?.id === participant.participantId
        );
        return [
          participant.name,
          participant.email,
          String(participant.amount),
          participant.currency,
          participant.status,
          payment?.reference || '',
        ];
      }),
    ];
    const csv = rows
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `paiements-${selectedEvent.id}-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const paidCount = payments.filter((payment) => payment.status === 'completed').length;
  const pendingCount = payments.filter((payment) =>
    ['pending', 'partial', 'processing'].includes(payment.status)
  ).length;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex flex-col lg:flex-row lg:h-[calc(100vh-64px)]">
        {/* Sidebar Gauche - Liste des événements */}
        <div className="w-full lg:w-80 shrink-0 border-b lg:border-b-0 lg:border-r border-gray-200 bg-white lg:overflow-y-auto max-h-[420px] lg:max-h-none">
          {isLoadingEvents ? (
            <div className="flex items-center justify-center gap-3 py-16 text-gray-500">
              <Loader2 className="w-5 h-5 animate-spin" /> Chargement...
            </div>
          ) : (
            <EventSidebar
              events={emailEvents}
              selectedEvent={selectedEvent}
              onEventSelect={handleEventSelect}
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
            />
          )}
        </div>

        {/* Contenu Principal */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header avec actions */}
          <header className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-bold text-gray-800 truncate">
                  {selectedEvent
                    ? `Gestion des Paiements — ${selectedEvent.title}`
                    : 'Sélectionnez un événement'}
                </h1>
                <p className="text-gray-600 mt-1 text-sm">
                  Configurez et envoyez les demandes de paiement aux participants
                </p>
              </div>

              <div className="flex items-center space-x-3">
                <button
                  onClick={() => (selectedEvent ? loadEventDetails(selectedEvent.id) : loadEvents())}
                  className="flex items-center px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  title="Actualiser"
                >
                  <RefreshCcw className={`w-5 h-5 ${isLoadingDetails ? 'animate-spin' : ''}`} />
                </button>
                {selectedEvent && (
                  <>
                    <Link
                      href={`/events/${selectedEvent.id}/edit/payment-methods`}
                      className="flex items-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                    >
                      <Settings className="w-5 h-5 mr-2" />
                      Paramètres
                    </Link>
                    <button
                      onClick={exportPayments}
                      disabled={participants.length === 0}
                      className="flex items-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                    >
                      <Download className="w-5 h-5 mr-2" />
                      Exporter
                    </button>
                  </>
                )}
              </div>
            </div>

            {error && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800">
                {error}
              </div>
            )}

            {/* Stats rapides */}
            {selectedEvent && (
              <div className="mt-4 grid grid-cols-2 xl:grid-cols-4 gap-3">
                <div className="bg-blue-50 p-3 rounded-lg">
                  <div className="text-sm text-blue-600">Montant total</div>
                  <div className="text-lg sm:text-xl font-bold text-gray-900">
                    {formatMoney(paymentRequest?.totalAmount || 0, currency)}
                  </div>
                </div>
                <div className="bg-green-50 p-3 rounded-lg">
                  <div className="text-sm text-green-600">Participants</div>
                  <div className="text-lg sm:text-xl font-bold text-gray-900">
                    {participants.length}
                  </div>
                </div>
                <div className="bg-purple-50 p-3 rounded-lg">
                  <div className="text-sm text-purple-600">Payés</div>
                  <div className="text-lg sm:text-xl font-bold text-gray-900">{paidCount}</div>
                </div>
                <div className="bg-yellow-50 p-3 rounded-lg">
                  <div className="text-sm text-yellow-600">En attente</div>
                  <div className="text-lg sm:text-xl font-bold text-gray-900">{pendingCount}</div>
                </div>
              </div>
            )}
          </header>

          {/* Contenu Scrollable */}
          <div className="flex-1 flex flex-col xl:flex-row overflow-hidden">
            {/* Section Centrale */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 min-w-0">
              {isLoadingDetails ? (
                <div className="flex items-center justify-center gap-3 py-24 text-gray-500">
                  <Loader2 className="w-5 h-5 animate-spin" /> Chargement des participants...
                </div>
              ) : selectedEvent ? (
                <div className="space-y-6">
                  {/* Configuration des paiements */}
                  <PaymentConfigurator
                    paymentRequest={paymentRequest}
                    globalAmount={globalAmount}
                    setGlobalAmount={setGlobalAmount}
                    globalPaymentMethod={globalPaymentMethod}
                    setGlobalPaymentMethod={setGlobalPaymentMethod}
                    globalOperator={globalOperator}
                    setGlobalOperator={setGlobalOperator}
                    onApplyGlobalAmount={handleApplyGlobalAmount}
                    selectedCount={selectedParticipants.length}
                  />

                  {/* Liste des participants avec montants */}
                  <PaymentParticipantList
                    participants={participants}
                    selectedParticipants={selectedParticipants}
                    onParticipantToggle={handleParticipantToggle}
                    onSelectAll={handleSelectAll}
                    onDeselectAll={handleDeselectAll}
                    onAmountChange={updateParticipantAmount}
                    onOperatorChange={handleOperatorChange}
                  />

                  {/* Actions finales */}
                  <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">Prêt à envoyer</h3>
                        <p className="text-gray-600 mt-1 text-sm">
                          {selectedParticipants.length} participant(s) sélectionné(s) • Total:{' '}
                          {formatMoney(
                            participants
                              .filter((participant) =>
                                selectedParticipants.includes(participant.participantId)
                              )
                              .reduce((sum, participant) => sum + participant.amount, 0),
                            currency
                          )}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <button
                          onClick={() =>
                            toast('La planification sera disponible avec l’envoi d’emails.', {
                              icon: 'ℹ️',
                            })
                          }
                          className="flex items-center px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                        >
                          <Bell className="w-5 h-5 mr-2" />
                          Planifier
                        </button>
                        <button
                          onClick={handleSendPaymentRequests}
                          disabled={selectedParticipants.length === 0 || isSending}
                          className="flex items-center px-5 py-2.5 bg-gradient-to-r from-green-600 to-teal-600 text-white rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isSending ? (
                            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          ) : (
                            <Send className="w-5 h-5 mr-2" />
                          )}
                          {isSending ? 'Envoi...' : 'Envoyer les demandes'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full py-24">
                  <div className="text-center">
                    <div className="text-gray-400 mb-4">
                      <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      Aucun événement sélectionné
                    </h3>
                    <p className="text-gray-600 mb-4">
                      Sélectionnez un événement pour configurer les paiements.
                    </p>
                    <Link
                      href="/events/new"
                      className="inline-flex px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      Créer un événement
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar Droit - Historique des transactions */}
            <div className="w-full xl:w-96 shrink-0 border-t xl:border-t-0 xl:border-l border-gray-200 bg-white xl:overflow-y-auto">
              <TransactionHistory
                transactions={transactions}
                title="Historique des Transactions"
                showFilters={true}
                showStats={true}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
