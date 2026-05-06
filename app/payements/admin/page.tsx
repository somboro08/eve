'use client';

import { useState } from 'react';
//import EventSidebar from '../../email-blast/components/EventSidebar';
import PaymentConfigurator from './components/PaymentConfigurator';
import PaymentParticipantList from './components/PaymentParticipantList';
import TransactionHistory from '../shared/components/TransactionHistory';
//import { mockEvents } from '../../email-blast/data/events';
//import { mockParticipants } from '../../email-blast/data/participants';
import { mockPaymentRequests, mockTransactions } from '../data/payments';
import { Event, PaymentRequest, Transaction } from '../types';
import { Settings, Download, Send, Bell } from 'lucide-react';

export default function PaymentAdminPage() {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(mockEvents[0]);
  const [paymentRequest, setPaymentRequest] = useState<PaymentRequest | null>(
    mockPaymentRequests[0]
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([]);
  const [globalAmount, setGlobalAmount] = useState<number>(100);
  const [globalPaymentMethod, setGlobalPaymentMethod] = useState<string>('mobile_money');
  const [globalOperator, setGlobalOperator] = useState<string>('MTN MOMO');

  const handleEventSelect = (event: Event) => {
    setSelectedEvent(event);
    const request = mockPaymentRequests.find(r => r.eventId === event.id);
    setPaymentRequest(request || null);
    setSelectedParticipants([]);
  };

  const handleParticipantToggle = (participantId: string) => {
    setSelectedParticipants(prev =>
      prev.includes(participantId)
        ? prev.filter(id => id !== participantId)
        : [...prev, participantId]
    );
  };

  const handleSelectAll = () => {
    const eventParticipants = mockParticipants.filter(p => p.eventId === selectedEvent?.id);
    setSelectedParticipants(eventParticipants.map(p => p.id));
  };

  const handleDeselectAll = () => {
    setSelectedParticipants([]);
  };

  const handleApplyGlobalAmount = () => {
    if (!paymentRequest) return;
    
    const updatedParticipants = paymentRequest.participants.map(p => ({
      ...p,
      amount: selectedParticipants.includes(p.participantId) ? globalAmount : p.amount
    }));

    setPaymentRequest({
      ...paymentRequest,
      participants: updatedParticipants
    });
  };

  const handleSendPaymentRequests = () => {
    if (!paymentRequest || selectedParticipants.length === 0) {
      alert('Veuillez sélectionner au moins un participant');
      return;
    }

    console.log('Envoi des demandes de paiement:', {
      paymentRequestId: paymentRequest.id,
      participants: selectedParticipants,
      globalAmount,
      globalPaymentMethod,
      globalOperator
    });

    // Simuler l'envoi
    alert(`${selectedParticipants.length} demande(s) de paiement envoyée(s)`);
  };

  const filteredTransactions = mockTransactions.filter(
    transaction => !selectedEvent || transaction.metadata?.eventId === selectedEvent.id
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex h-screen">
        {/* Sidebar Gauche - Liste des événements */}
        <div className="w-80 border-r border-gray-200 bg-white">
          <EventSidebar
            events={mockEvents}
            selectedEvent={selectedEvent}
            onEventSelect={handleEventSelect}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
          />
        </div>

        {/* Contenu Principal */}
        <div className="flex-1 flex flex-col">
          {/* Header avec actions */}
          <header className="bg-white border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">
                  {selectedEvent 
                    ? `Gestion des Paiements - ${selectedEvent.title}` 
                    : 'Sélectionnez un événement'}
                </h1>
                <p className="text-gray-600 mt-1">
                  Configurez et envoyez les demandes de paiement aux participants
                </p>
              </div>
              
              <div className="flex items-center space-x-3">
                <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
                  <Settings className="w-5 h-5 mr-2" />
                  Paramètres
                </button>
                <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
                  <Download className="w-5 h-5 mr-2" />
                  Exporter
                </button>
              </div>
            </div>

            {/* Stats rapides */}
            {selectedEvent && paymentRequest && (
              <div className="mt-4 grid grid-cols-4 gap-4">
                <div className="bg-blue-50 p-3 rounded-lg">
                  <div className="text-sm text-blue-600">Montant total</div>
                  <div className="text-xl font-bold text-gray-900">
                    {paymentRequest.totalAmount.toLocaleString()} {paymentRequest.currency}
                  </div>
                </div>
                <div className="bg-green-50 p-3 rounded-lg">
                  <div className="text-sm text-green-600">Participants</div>
                  <div className="text-xl font-bold text-gray-900">
                    {paymentRequest.participants.length}
                  </div>
                </div>
                <div className="bg-purple-50 p-3 rounded-lg">
                  <div className="text-sm text-purple-600">Payés</div>
                  <div className="text-xl font-bold text-gray-900">
                    {paymentRequest.participants.filter(p => p.status === 'completed').length}
                  </div>
                </div>
                <div className="bg-yellow-50 p-3 rounded-lg">
                  <div className="text-sm text-yellow-600">En attente</div>
                  <div className="text-xl font-bold text-gray-900">
                    {paymentRequest.participants.filter(p => p.status === 'pending').length}
                  </div>
                </div>
              </div>
            )}
          </header>

          {/* Contenu Scrollable */}
          <div className="flex-1 flex overflow-hidden">
            {/* Section Centrale */}
            <div className="flex-1 overflow-y-auto p-6">
              {selectedEvent ? (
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
                    participants={paymentRequest?.participants || []}
                    selectedParticipants={selectedParticipants}
                    onParticipantToggle={handleParticipantToggle}
                    onSelectAll={handleSelectAll}
                    onDeselectAll={handleDeselectAll}
                    onAmountChange={(participantId, amount) => {
                      if (!paymentRequest) return;
                      
                      const updatedParticipants = paymentRequest.participants.map(p =>
                        p.participantId === participantId 
                          ? { ...p, amount, netAmount: amount - p.fees.total }
                          : p
                      );

                      setPaymentRequest({
                        ...paymentRequest,
                        participants: updatedParticipants,
                        totalAmount: updatedParticipants.reduce((sum, p) => sum + p.amount, 0)
                      });
                    }}
                    onOperatorChange={(participantId, operator) => {
                      if (!paymentRequest) return;
                      
                      const updatedParticipants = paymentRequest.participants.map(p =>
                        p.participantId === participantId 
                          ? { ...p, operator }
                          : p
                      );

                      setPaymentRequest({
                        ...paymentRequest,
                        participants: updatedParticipants
                      });
                    }}
                  />

                  {/* Actions finales */}
                  <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">Prêt à envoyer</h3>
                        <p className="text-gray-600 mt-1">
                          {selectedParticipants.length} participant(s) sélectionné(s) • 
                          Total: {paymentRequest?.participants
                            .filter(p => selectedParticipants.includes(p.participantId))
                            .reduce((sum, p) => sum + p.amount, 0)
                            .toLocaleString()} {paymentRequest?.currency}
                        </p>
                      </div>
                      
                      <div className="flex space-x-3">
                        <button className="flex items-center px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
                          <Bell className="w-5 h-5 mr-2" />
                          Planifier
                        </button>
                        <button
                          onClick={handleSendPaymentRequests}
                          disabled={selectedParticipants.length === 0}
                          className="flex items-center px-5 py-2.5 bg-gradient-to-r from-green-600 to-teal-600 text-white rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Send className="w-5 h-5 mr-2" />
                          Envoyer les demandes
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <div className="text-gray-400 mb-4">
                      <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      Aucun événement sélectionné
                    </h3>
                    <p className="text-gray-600">
                      Sélectionnez un événement pour configurer les paiements
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar Droit - Historique des transactions */}
            <div className="w-96 border-l border-gray-200 bg-white overflow-y-auto">
              <TransactionHistory 
                transactions={filteredTransactions}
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
