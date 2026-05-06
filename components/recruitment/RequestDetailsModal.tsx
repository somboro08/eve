'use client';

import { useState } from 'react';
import { XMarkIcon, EnvelopeIcon, PhoneIcon, UserIcon, CalendarIcon } from '@heroicons/react/24/outline';
import RequestStatusBadge from './RequestStatusBadge';
import { RecruitmentRequestWithDetails } from '@/app/types';

interface RequestDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: RecruitmentRequestWithDetails;
  eventId: string;
}

export default function RequestDetailsModal({
  isOpen,
  onClose,
  request,
  eventId,
}: RequestDetailsModalProps) {
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const getTargetTypeLabel = () => {
    switch (request.targetType) {
      case 'STAFF': return 'Staff';
      case 'SPONSOR': return 'Sponsor';
      case 'PROVIDER': return 'Prestataire';
      default: return request.targetType;
    }
  };

  const handleUpdateStatus = async (newStatus: 'ACCEPTED' | 'REJECTED') => {
    setLoading(true);
    try {
      const res = await fetch(`/api/recruitment/requests/${request.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: newStatus,
          response,
        }),
      });

      if (res.ok) {
        onClose();
        window.location.reload();
      }
    } catch (error) {
      console.error('Error updating request:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onClose} />
      
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                Détails de la demande
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <RequestStatusBadge status={request.status} />
                <span className="text-sm text-gray-500">
                  • {getTargetTypeLabel()} • {new Date(request.createdAt).toLocaleDateString('fr-FR')}
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-500"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          {/* Contenu */}
          <div className="p-6 space-y-6">
            {/* Informations générales */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-2">
                  Destinataire
                </h4>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center">
                    <span className="font-semibold text-blue-600">
                      {request.targetDetails?.name?.charAt(0) || '?'}
                    </span>
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">
                      {request.targetDetails?.name || request.targetDetails?.company || 'Inconnu'}
                    </div>
                    <div className="text-sm text-gray-600">
                      {request.targetDetails?.role || 
                       (request.targetDetails?.serviceType?.[0]) ||
                       request.targetDetails?.company ||
                       'Non spécifié'}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-2">
                  Contact
                </h4>
                <div className="space-y-2">
                  {request.targetDetails?.email && (
                    <div className="flex items-center gap-2">
                      <EnvelopeIcon className="w-4 h-4 text-gray-400" />
                      <a
                        href={`mailto:${request.targetDetails.email}`}
                        className="text-sm text-blue-600 hover:text-blue-800"
                      >
                        {request.targetDetails.email}
                      </a>
                    </div>
                  )}
                  {request.targetDetails?.phone && (
                    <div className="flex items-center gap-2">
                      <PhoneIcon className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {request.targetDetails.phone}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Message de la demande */}
            <div>
              <h4 className="text-sm font-medium text-gray-500 mb-2">
                Message de la demande
              </h4>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-gray-700 whitespace-pre-wrap">
                  {request.message || 'Aucun message fourni.'}
                </p>
              </div>
            </div>

            {/* Réponse (si existe) */}
            {request.response && (
              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-2">
                  Votre réponse
                </h4>
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <p className="text-blue-700 whitespace-pre-wrap">
                    {request.response}
                  </p>
                </div>
              </div>
            )}

            {/* Formulaire de réponse (si en attente) */}
            {request.status === 'PENDING' && (
              <div>
                <h4 className="text-sm font-medium text-gray-500 mb-2">
                  Votre réponse
                </h4>
                <textarea
                  value={response}
                  onChange={(e) => setResponse(e.target.value)}
                  placeholder="Écrivez votre réponse ici..."
                  rows={4}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="mt-2 text-sm text-gray-500">
                  Cette réponse sera envoyée au destinataire.
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
              >
                Fermer
              </button>
              
              {request.status === 'PENDING' && (
                <>
                  <button
                    onClick={() => handleUpdateStatus('REJECTED')}
                    disabled={loading}
                    className="flex-1 px-4 py-3 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                  >
                    {loading ? 'Traitement...' : 'Refuser'}
                  </button>
                  <button
                    onClick={() => handleUpdateStatus('ACCEPTED')}
                    disabled={loading}
                    className="flex-1 px-4 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                  >
                    {loading ? 'Traitement...' : 'Accepter'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
