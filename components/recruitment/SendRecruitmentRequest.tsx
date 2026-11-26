'use client';

import { useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';

interface SendRecruitmentRequestProps {
  isOpen: boolean;
  onClose: () => void;
  targetType: 'STAFF' | 'SPONSOR' | 'PROVIDER';
  targetId: string;
  targetName: string;
  eventId: string;
  children?: React.ReactNode;
}

export default function SendRecruitmentRequest({
  isOpen,
  onClose,
  targetType,
  targetId,
  targetName,
  eventId,
}: SendRecruitmentRequestProps) {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/recruitment/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId,
          targetType,
          targetId,
          message,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de l\'envoi de la demande');
      }

      setSuccess(true);
      setTimeout(() => {
        onClose();
        setSuccess(false);
        setMessage('');
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  const getTitle = () => {
    switch (targetType) {
      case 'STAFF':
        return `Recruter ${targetName}`;
      case 'SPONSOR':
        return `Demander un partenariat avec ${targetName}`;
      case 'PROVIDER':
        return `Engager ${targetName}`;
      default:
        return 'Envoyer une demande';
    }
  };

  const getPlaceholder = () => {
    switch (targetType) {
      case 'STAFF':
        return `Bonjour, je suis intéressé par votre profil pour notre événement. Pouvez-vous me donner plus d\'informations sur votre disponibilité et vos tarifs ?`;
      case 'SPONSOR':
        return `Bonjour, nous aimerions vous proposer un partenariat pour notre événement. Pouvez-vous nous contacter pour discuter des modalités ?`;
      case 'PROVIDER':
        return `Bonjour, nous recherchons un prestataire pour notre événement. Pouvez-vous nous envoyer un devis détaillé ?`;
      default:
        return 'Votre message...';
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Overlay */}
      <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onClose} />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b">
            <h3 className="text-lg font-semibold text-gray-900">
              {getTitle()}
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-500"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          {/* Contenu */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {success ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h4 className="text-xl font-semibold text-gray-900 mb-2">
                  Demande envoyée !
                </h4>
                <p className="text-gray-600">
                  Votre demande a été envoyée avec succès. Vous serez notifié de la réponse.
                </p>
              </div>
            ) : (
              <>
                {/* Informations */}
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="text-sm text-blue-800">
                    Vous allez envoyer une demande à{' '}
                    <span className="font-semibold">{targetName}</span>.
                    Ils recevront votre message et pourront y répondre.
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Votre message
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={getPlaceholder()}
                    rows={6}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                    required
                  />
                  <p className="mt-2 text-sm text-gray-500">
                    Présentez votre événement et expliquez pourquoi vous souhaitez collaborer.
                  </p>
                </div>

                {/* Erreur */}
                {error && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-600">{error}</p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
                    disabled={loading}
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={loading || !message.trim()}
                    className="flex-1 px-4 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Envoi en cours...' : 'Envoyer la demande'}
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
