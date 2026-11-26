'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import EventSidebar from './components/EventSidebar';
import EmailComposer, { type ComposerSeed, type EmailDraft } from './components/EmailComposer';
import ParticipantSection from './components/ParticipantSection';
import EmailHistory from './components/EmailHistory';
import { Event, Participant, Email } from './types';
import { Loader2, Mail, RefreshCcw } from 'lucide-react';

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

interface ApiEmail {
  id: string;
  eventId: string;
  subject: string;
  content: string;
  sender: string;
  recipients: string[];
  attachments: string[];
  links: string[];
  category?: string | null;
  status: string;
  error?: string | null;
  sentAt: string;
}

function deriveEventStatus(date: string): Event['status'] {
  const eventDate = new Date(date);
  const now = new Date();
  const dayMs = 24 * 60 * 60 * 1000;
  const diff = eventDate.getTime() - now.getTime();
  if (diff > dayMs) return 'upcoming';
  if (diff < -dayMs) return 'completed';
  return 'ongoing';
}

function avatarFor(name: string, email: string) {
  const seed = encodeURIComponent(name || email || 'Participant');
  return `https://api.dicebear.com/7.x/initials/svg?seed=${seed}`;
}

function toUiEvent(event: OrganizerEvent, organizer: string): Event {
  const formatted = new Date(event.date).toLocaleDateString('fr-FR');
  return {
    id: event.id,
    title: event.name,
    description: event.location || 'Événement',
    startDate: formatted,
    endDate: formatted,
    status: deriveEventStatus(event.date),
    organizer,
    location: event.location || '—',
    category: event.modality || 'Événement',
  };
}

function toUiParticipant(participant: EventParticipant, eventId: string): Participant {
  const isForm = participant.status === 'FORM_SUBMITTED';
  return {
    id: participant.id,
    name: participant.name || 'Participant',
    email: participant.email,
    title: isForm ? 'Inscription via formulaire' : participant.source || 'Participant',
    role: 'participant',
    avatar: avatarFor(participant.name, participant.email),
    eventId,
  };
}

function toUiEmail(email: ApiEmail): Email {
  const status = ['sent', 'draft', 'failed'].includes(email.status)
    ? (email.status as Email['status'])
    : 'sent';
  const category = ['notification', 'reminder', 'marketing'].includes(email.category || '')
    ? (email.category as Email['category'])
    : 'notification';

  return {
    id: email.id,
    eventId: email.eventId,
    subject: email.subject,
    content: email.content,
    sender: email.sender,
    recipients: email.recipients ?? [],
    attachments: email.attachments ?? [],
    links: email.links ?? [],
    sentAt: email.sentAt,
    status,
    category,
    error: email.error ?? null,
  };
}

export default function EmailBlastPage() {
  const { data: session } = useSession();
  const [events, setEvents] = useState<OrganizerEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [emails, setEmails] = useState<Email[]>([]);
  const [selectedParticipants, setSelectedParticipants] = useState<Participant[]>([]);
  const [externalRecipients, setExternalRecipients] = useState<{ name: string; email: string }[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoadingEvents, setIsLoadingEvents] = useState(true);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [isMobileListOpen, setIsMobileListOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [composerSeed, setComposerSeed] = useState<ComposerSeed | null>(null);
  const seedCounter = useRef(0);

  const loadEvents = useCallback(async () => {
    setIsLoadingEvents(true);
    setError(null);
    try {
      const response = await fetch('/api/user/events', { cache: 'no-store' });
      const data = await response.json().catch(() => []);
      if (!response.ok) {
        throw new Error((data as any)?.message || 'Impossible de charger vos événements.');
      }
      const list: OrganizerEvent[] = Array.isArray(data) ? data : [];
      setEvents(list);

      setSelectedEvent((current) => {
        if (current && list.some((event) => event.id === current.id)) return current;
        if (list.length === 0) return null;
        return toUiEvent(list[0], session?.user?.name || 'Vous');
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
      const [participantsRes, emailsRes] = await Promise.all([
        fetch(`/api/events/${eventId}/edit/participants`, { cache: 'no-store' }),
        fetch(`/api/emails?eventId=${eventId}`, { cache: 'no-store' }),
      ]);

      const participantsData = await participantsRes.json().catch(() => []);
      if (!participantsRes.ok) {
        throw new Error(
          (participantsData as any)?.message || 'Impossible de charger les participants.'
        );
      }

      const emailsData = await emailsRes.json().catch(() => ({}));
      if (!emailsRes.ok) {
        throw new Error((emailsData as any)?.message || "Impossible de charger l'historique.");
      }

      setParticipants(
        (Array.isArray(participantsData) ? participantsData : []).map((participant) =>
          toUiParticipant(participant as EventParticipant, eventId)
        )
      );
      setEmails(
        Array.isArray((emailsData as any).emails)
          ? ((emailsData as any).emails as ApiEmail[]).map(toUiEmail)
          : []
      );
      setSelectedParticipants([]);
      setExternalRecipients([]);
    } catch (loadError: any) {
      setParticipants([]);
      setEmails([]);
      setError(loadError?.message || 'Impossible de charger les détails de l’événement.');
    } finally {
      setIsLoadingDetails(false);
    }
  }, []);

  useEffect(() => {
    if (selectedEvent?.id) {
      loadEventDetails(selectedEvent.id);
    }
  }, [selectedEvent?.id, loadEventDetails]);

  const uiEvents: Event[] = useMemo(
    () => events.map((event) => toUiEvent(event, session?.user?.name || 'Vous')),
    [events, session?.user?.name]
  );

  const handleEventSelect = (event: Event) => {
    setSelectedEvent(event);
    setIsMobileListOpen(false);
    setSelectedParticipants([]);
    setExternalRecipients([]);
    setComposerSeed(null);
  };

  const handleParticipantSelect = (participant: Participant) => {
    setSelectedParticipants((prev) => {
      const isSelected = prev.some((p) => p.id === participant.id);
      return isSelected ? prev.filter((p) => p.id !== participant.id) : [...prev, participant];
    });
  };

  const allRecipients = useMemo(
    () => [
      ...selectedParticipants.map((participant) => ({
        email: participant.email,
        name: participant.name,
      })),
      ...externalRecipients,
    ],
    [selectedParticipants, externalRecipients]
  );

  const submitEmail = useCallback(
    async (emailData: EmailDraft, draft: boolean): Promise<{ ok: boolean; message?: string }> => {
      if (!selectedEvent) {
        const message = 'Sélectionnez un événement.';
        toast.error(message);
        return { ok: false, message };
      }

      try {
        const response = await fetch('/api/emails', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            eventId: selectedEvent.id,
            subject: emailData.subject,
            content: emailData.content,
            recipients: allRecipients,
            attachments: emailData.attachments,
            links: emailData.links,
            category: emailData.category,
            draft,
          }),
        });

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error((data as any)?.message || "L'opération a échoué.");
        }

        if ((data as any).email) {
          setEmails((current) => [toUiEmail((data as any).email as ApiEmail), ...current]);
        }

        if (draft) {
          toast.success('Brouillon enregistré.');
          return { ok: true };
        }

        if ((data as any).delivery?.ok === false) {
          const message =
            (data as any).delivery?.error ||
            "L'email a été enregistré mais l'envoi a échoué.";
          toast.error(message);
          return { ok: false, message };
        }

        toast.success(`Email envoyé à ${allRecipients.length} destinataire(s).`);
        return { ok: true };
      } catch (sendError: any) {
        const message = sendError?.message || "L'opération a échoué.";
        toast.error(message);
        return { ok: false, message };
      }
    },
    [selectedEvent, allRecipients]
  );

  const handleSendEmail = useCallback(
    (emailData: EmailDraft) => submitEmail(emailData, false),
    [submitEmail]
  );

  const handleSaveDraft = useCallback(
    (emailData: EmailDraft) => submitEmail(emailData, true),
    [submitEmail]
  );

  const handleReuse = (email: Email) => {
    seedCounter.current += 1;
    setComposerSeed({
      key: `${email.id}-${seedCounter.current}`,
      subject: email.subject,
      content: email.content,
      links: email.links ?? [],
      attachments: email.attachments ?? [],
      category: email.category,
    });
    toast.success('Email chargé dans l’éditeur.');
  };

  const handleDelete = async (emailId: string) => {
    try {
      const response = await fetch(`/api/emails/${emailId}`, { method: 'DELETE' });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error((data as any)?.message || 'Suppression impossible.');
      }
      setEmails((current) => current.filter((email) => email.id !== emailId));
      toast.success('Email supprimé.');
    } catch (deleteError: any) {
      toast.error(deleteError?.message || 'Suppression impossible.');
    }
  };

  const refresh = () => {
    if (selectedEvent) {
      loadEventDetails(selectedEvent.id);
    } else {
      loadEvents();
    }
  };

  return (
    <div className="module-page min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 font-nunito">
      <div className="flex flex-col lg:flex-row lg:h-screen">
        {/* Mobile events toggle */}
        <div className="lg:hidden border-b border-gray-200 bg-white px-4 py-3">
          <button
            onClick={() => setIsMobileListOpen((open) => !open)}
            className="flex w-full items-center justify-between gap-3 rounded-lg border border-gray-300 px-4 py-2 text-left text-sm text-gray-700"
          >
            <span className="min-w-0 truncate">
              {selectedEvent ? selectedEvent.title : 'Sélectionner un événement'}
            </span>
            <span className="shrink-0 text-xs text-blue-600">
              {isMobileListOpen ? 'Fermer' : 'Changer'}
            </span>
          </button>
        </div>

        {/* Sidebar Gauche - Liste des événements */}
        <div
          className={`${
            isMobileListOpen ? 'block' : 'hidden'
          } lg:block w-full lg:w-80 shrink-0 border-b lg:border-b-0 lg:border-r border-gray-200 bg-white lg:overflow-y-auto max-h-[420px] lg:max-h-none`}
        >
          {isLoadingEvents ? (
            <div className="flex items-center justify-center gap-3 py-16 text-gray-500">
              <Loader2 className="w-5 h-5 animate-spin" /> Chargement...
            </div>
          ) : (
            <EventSidebar
              events={uiEvents}
              selectedEvent={selectedEvent}
              onEventSelect={handleEventSelect}
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
            />
          )}
        </div>

        {/* Contenu Principal */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <header className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-roboto font-bold text-gray-900 truncate">
                  {selectedEvent ? `Email — ${selectedEvent.title}` : 'Sélectionnez un événement'}
                </h1>
                <p className="text-gray-600 mt-1 text-sm">
                  Envoyez des emails aux participants de l&apos;événement
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={refresh}
                  className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  title="Actualiser"
                >
                  <RefreshCcw
                    className={`w-4 h-4 ${isLoadingDetails || isLoadingEvents ? 'animate-spin' : ''}`}
                  />
                  <span className="hidden sm:inline">Actualiser</span>
                </button>
              </div>
            </div>

            {error && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800">
                <span>{error}</span>
                <button onClick={refresh} className="font-medium underline">
                  Réessayer
                </button>
              </div>
            )}
          </header>

          {/* Contenu Scrollable */}
          <div className="flex-1 flex flex-col xl:flex-row xl:overflow-hidden">
            {/* Section Centrale */}
            <div className="flex-1 xl:overflow-y-auto p-4 sm:p-6 min-w-0">
              {isLoadingDetails ? (
                <div className="flex items-center justify-center gap-3 py-24 text-gray-500">
                  <Loader2 className="w-5 h-5 animate-spin" /> Chargement de l&apos;événement...
                </div>
              ) : selectedEvent ? (
                <>
                  <div className="mb-8">
                    <EmailComposer
                      event={selectedEvent}
                      selectedParticipants={selectedParticipants}
                      externalRecipients={externalRecipients}
                      onSend={handleSendEmail}
                      onSaveDraft={handleSaveDraft}
                      onRemoveParticipant={(participantId) =>
                        setSelectedParticipants((prev) =>
                          prev.filter((p) => p.id !== participantId)
                        )
                      }
                      onRemoveExternalRecipient={(email) =>
                        setExternalRecipients((prev) => prev.filter((r) => r.email !== email))
                      }
                      seed={composerSeed}
                    />
                  </div>

                  <ParticipantSection
                    participants={participants}
                    selectedParticipants={selectedParticipants}
                    onParticipantSelect={handleParticipantSelect}
                    externalRecipients={externalRecipients}
                    onExternalRecipientsChange={setExternalRecipients}
                  />
                </>
              ) : (
                <div className="flex items-center justify-center h-full py-24">
                  <div className="text-center max-w-md">
                    <div className="text-gray-400 mb-4">
                      <Mail className="w-16 h-16 mx-auto" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      Aucun événement sélectionné
                    </h3>
                    <p className="text-gray-600 mb-5">
                      {events.length === 0
                        ? 'Vous n’avez pas encore créé d’événement. Créez-en un pour commencer à communiquer.'
                        : 'Sélectionnez un événement dans la barre latérale pour commencer.'}
                    </p>
                    <Link
                      href="/events/new"
                      className="inline-flex rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                    >
                      Créer un événement
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar Droit - Historique */}
            <div className="w-full xl:w-96 shrink-0 border-t xl:border-t-0 xl:border-l border-gray-200 bg-white xl:overflow-y-auto">
              <EmailHistory
                emails={emails}
                onReuse={handleReuse}
                onDelete={handleDelete}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
