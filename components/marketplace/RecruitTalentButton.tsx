'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { UserPlus, X, Loader2, CalendarDays, CheckCircle2 } from 'lucide-react';

interface UserEvent {
  id: string;
  name: string;
  date: string;
  location?: string | null;
}

interface RecruitTalentButtonProps {
  staffId: string;
  talentName: string;
  label?: string;
  className?: string;
}

const defaultClassName =
  'flex-1 py-3 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2';

export default function RecruitTalentButton({
  staffId,
  talentName,
  label = 'Recruter',
  className = defaultClassName,
}: RecruitTalentButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [events, setEvents] = useState<UserEvent[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [eventsError, setEventsError] = useState('');
  const [requiresAuth, setRequiresAuth] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!isOpen || success) return;

    let cancelled = false;
    async function loadEvents() {
      setLoadingEvents(true);
      setEventsError('');
      setRequiresAuth(false);
      try {
        const res = await fetch('/api/user/events', { cache: 'no-store' });
        if (res.status === 401) {
          if (!cancelled) setRequiresAuth(true);
          return;
        }
        if (!res.ok) {
          throw new Error('Impossible de charger vos événements.');
        }
        const data = (await res.json()) as UserEvent[];
        if (!cancelled) {
          setEvents(Array.isArray(data) ? data : []);
          setSelectedEventId((current) => current || data?.[0]?.id || '');
        }
      } catch (error) {
        if (!cancelled) {
          setEventsError(
            error instanceof Error ? error.message : 'Impossible de charger vos événements.'
          );
        }
      } finally {
        if (!cancelled) setLoadingEvents(false);
      }
    }

    loadEvents();
    return () => {
      cancelled = true;
    };
  }, [isOpen, success]);

  const closeModal = () => {
    if (submitting) return;
    setIsOpen(false);
  };

  const resetAndClose = () => {
    setIsOpen(false);
    setSuccess(false);
    setMessage('');
    setSubmitError('');
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitError('');

    if (!selectedEventId) {
      setSubmitError('Sélectionnez un événement.');
      return;
    }
    if (!message.trim()) {
      setSubmitError('Rédigez un message pour accompagner votre demande.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/recruitment/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: selectedEventId,
          targetType: 'STAFF',
          targetId: staffId,
          message,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data?.error || "L'envoi de la demande a échoué.");
      }

      setSuccess(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "L'envoi de la demande a échoué."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)} className={className}>
        <UserPlus size={14} /> {label}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-black/50" onClick={closeModal} />

          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative w-full max-w-md rounded-2xl bg-white shadow-xl">
              <div className="flex items-center justify-between border-b p-6">
                <h3 className="text-lg font-semibold text-gray-900">
                  Recruter {talentName}
                </h3>
                <button
                  type="button"
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-600"
                  aria-label="Fermer"
                >
                  <X size={22} />
                </button>
              </div>

              {success ? (
                <div className="p-8 text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                    <CheckCircle2 className="h-8 w-8 text-green-600" />
                  </div>
                  <h4 className="mb-2 text-xl font-semibold text-gray-900">
                    Demande envoyée !
                  </h4>
                  <p className="mb-6 text-gray-600">
                    {talentName} recevra votre message et pourra y répondre depuis son
                    tableau de bord.
                  </p>
                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="w-full rounded-lg bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-700"
                  >
                    Fermer
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5 p-6">
                  {loadingEvents && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Loader2 size={16} className="animate-spin" />
                      Chargement de vos événements…
                    </div>
                  )}

                  {requiresAuth && (
                    <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
                      Connectez-vous pour envoyer une demande de recrutement depuis vos
                      événements.{' '}
                      <Link href="/auth/signin" className="font-semibold underline">
                        Se connecter
                      </Link>
                    </div>
                  )}

                  {eventsError && (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                      {eventsError}
                    </div>
                  )}

                  {!loadingEvents && !eventsError && !requiresAuth && events.length === 0 && (
                    <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700">
                      Vous n&apos;avez encore aucun événement. Créez-en un pour recruter du
                      staff.{' '}
                      <Link href="/events/new" className="font-semibold text-blue-600 underline">
                        Créer un événement
                      </Link>
                    </div>
                  )}

                  {!requiresAuth && events.length > 0 && (
                    <>
                      <div>
                        <label
                          htmlFor="recruit-event"
                          className="mb-2 block text-sm font-medium text-gray-700"
                        >
                          Événement concerné
                        </label>
                        <div className="relative">
                          <CalendarDays
                            size={16}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                          />
                          <select
                            id="recruit-event"
                            value={selectedEventId}
                            onChange={(event) => setSelectedEventId(event.target.value)}
                            className="w-full rounded-lg border py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                            required
                          >
                            <option value="">Sélectionner un événement…</option>
                            {events.map((event) => (
                              <option key={event.id} value={event.id}>
                                {event.name}
                                {event.date
                                  ? ` — ${new Date(event.date).toLocaleDateString('fr-FR')}`
                                  : ''}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="recruit-message"
                          className="mb-2 block text-sm font-medium text-gray-700"
                        >
                          Votre message
                        </label>
                        <textarea
                          id="recruit-message"
                          value={message}
                          onChange={(event) => setMessage(event.target.value)}
                          rows={5}
                          required
                          placeholder={`Bonjour ${talentName}, nous recherchons un profil comme le vôtre pour notre événement. Pouvez-vous nous indiquer votre disponibilité et vos tarifs ?`}
                          className="w-full resize-none rounded-lg border px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                        />
                        <p className="mt-2 text-xs text-gray-500">
                          Présentez votre événement et ce que vous attendez de cette
                          collaboration.
                        </p>
                      </div>
                    </>
                  )}

                  {submitError && (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                      {submitError}
                    </div>
                  )}

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={closeModal}
                      disabled={submitting}
                      className="flex-1 rounded-lg border border-gray-300 px-4 py-3 font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      disabled={
                        submitting ||
                        loadingEvents ||
                        requiresAuth ||
                        events.length === 0 ||
                        !selectedEventId ||
                        !message.trim()
                      }
                      className="flex-1 rounded-lg bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {submitting ? 'Envoi…' : 'Envoyer la demande'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
