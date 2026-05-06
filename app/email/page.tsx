'use client';

import { useState } from 'react';
import EventSidebar from './components/EventSidebar';
import EmailComposer from './components/EmailComposer';
import ParticipantSection from './components/ParticipantSection';
import EmailHistory from './components/EmailHistory';
import { mockEvents } from './data/events';
import { mockParticipants } from './data/participants';
import { mockEmails } from './data/emails';
import { Event, Participant, Email } from './types';

export default function EmailBlastPage() {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(mockEvents[0]);
  const [selectedParticipants, setSelectedParticipants] = useState<Participant[]>([]);
  const [externalRecipients, setExternalRecipients] = useState<{ name: string; email: string }[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const handleEventSelect = (event: Event) => {
    setSelectedEvent(event);
    // Réinitialiser la sélection des participants
    setSelectedParticipants([]);
    setExternalRecipients([]);
  };

  const handleParticipantSelect = (participant: Participant) => {
    setSelectedParticipants(prev => {
      const isSelected = prev.some(p => p.id === participant.id);
      if (isSelected) {
        return prev.filter(p => p.id !== participant.id);
      } else {
        return [...prev, participant];
      }
    });
  };

  const handleSendEmail = (emailData: any) => {
    const allRecipients = [
      ...selectedParticipants.map(p => p.email),
      ...externalRecipients.map(r => r.email)
    ];

    console.log('Email à envoyer:', {
      ...emailData,
      recipients: allRecipients,
      eventId: selectedEvent?.id
    });
    // Logique d'envoi d'email
    alert(`Email envoyé à ${allRecipients.length} participants`);
  };

  const filteredEmails = mockEmails.filter(
    email => !selectedEvent || email.eventId === selectedEvent.id
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 font-nunito">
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
          {/* Header */}
          <header className="bg-white border-b border-gray-200 px-6 py-1">
            <h1 className="text-2xl font-roboto font-bold text-gray-900">
              {selectedEvent ? `Email - ${selectedEvent.title}` : 'Sélectionnez un événement'}
            </h1>
            <p className="text-gray-600 mt-1">
              Envoyer des emails aux participants de l'événement
            </p>
          </header>

          {/* Contenu Scrollable */}
          <div className="flex-1 flex overflow-hidden">
            {/* Section Centrale */}
            <div className="flex-1 overflow-y-auto p-6">
              {selectedEvent ? (
                <>
                  {/* Composer d'email */}
                  <div className="mb-8">
                    <EmailComposer
                      event={selectedEvent}
                      selectedParticipants={selectedParticipants}
                      externalRecipients={externalRecipients}
                      onSend={handleSendEmail}
                      onRemoveParticipant={(participantId) =>
                        setSelectedParticipants(prev => prev.filter(p => p.id !== participantId))
                      }
                      onRemoveExternalRecipient={(email) =>
                        setExternalRecipients(prev => prev.filter(r => r.email !== email))
                      }
                    />
                  </div>

                  {/* Section Participants */}
                  <ParticipantSection
                    participants={mockParticipants.filter(p => p.eventId === selectedEvent.id)}
                    selectedParticipants={selectedParticipants}
                    onParticipantSelect={handleParticipantSelect}
                    externalRecipients={externalRecipients}
                    onExternalRecipientsChange={setExternalRecipients}
                  />
                </>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <div className="text-gray-400 mb-4">
                      <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      Aucun événement sélectionné
                    </h3>
                    <p className="text-gray-600">
                      Sélectionnez un événement dans la barre latérale pour commencer
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar Droit - Historique */}
            <div className="w-96 border-l border-gray-200 bg-white overflow-y-auto">
              <EmailHistory emails={filteredEmails} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}