'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  EnvelopeIcon,
  PhoneIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import RequestStatusBadge from './RequestStatusBadge';
import RequestDetailsModal from './RequestDetailsModal';
import { RecruitmentRequestWithDetails } from '@/app/types';

interface RequestsDashboardProps {
  requests: RecruitmentRequestWithDetails[];
  eventId: string;
  totalCount: number;
  currentPage: number;
  pageSize: number;
  searchParams: { [key: string]: string | string[] | undefined };
}

export default function RequestsDashboard({
  requests,
  eventId,
  totalCount,
  currentPage,
  pageSize,
  searchParams,
}: RequestsDashboardProps) {
  const [selectedRequest, setSelectedRequest] = useState<RecruitmentRequestWithDetails | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  const totalPages = Math.ceil(totalCount / pageSize);

  const getTargetTypeLabel = (type: string) => {
    switch (type) {
      case 'STAFF': return 'Staff';
      case 'SPONSOR': return 'Sponsor';
      case 'PROVIDER': return 'Prestataire';
      default: return type;
    }
  };

  const getTargetName = (request: RecruitmentRequestWithDetails) => {
    if (!request.targetDetails) return 'Inconnu';
    return request.targetDetails.name || request.targetDetails.company || 'Sans nom';
  };

  const handleViewDetails = (request: RecruitmentRequestWithDetails) => {
    setSelectedRequest(request);
    setShowDetailsModal(true);
  };

  const getActionIcon = (status: string) => {
    switch (status) {
      case 'ACCEPTED':
        return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
      case 'REJECTED':
        return <XCircleIcon className="w-5 h-5 text-red-500" />;
      case 'PENDING':
      default:
        return <ClockIcon className="w-5 h-5 text-yellow-500" />;
    }
  };

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        {/* En-tête */}
        <div className="px-6 py-4 border-b bg-gray-50">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                {totalCount} demandes
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm text-gray-500">
                Page {currentPage} sur {totalPages}
              </div>
            </div>
          </div>
        </div>

        {/* Tableau */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Destinataire
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Message
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {requests.map((request) => (
                <tr key={request.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {new Date(request.createdAt).toLocaleDateString('fr-FR')}
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Date(request.createdAt).toLocaleTimeString('fr-FR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                      request.targetType === 'STAFF'
                        ? 'bg-purple-100 text-purple-800'
                        : request.targetType === 'SPONSOR'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-orange-100 text-orange-800'
                    }`}>
                      {getTargetTypeLabel(request.targetType)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center">
                        <span className="font-semibold text-blue-600">
                          {getTargetName(request).charAt(0)}
                        </span>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {getTargetName(request)}
                        </div>
                        <div className="text-sm text-gray-500">
                          {request.targetDetails?.role || 
                           (request.targetDetails?.serviceType?.[0]) ||
                           request.targetDetails?.company ||
                           'Non spécifié'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 line-clamp-2 max-w-xs">
                      {request.message || 'Pas de message'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <RequestStatusBadge status={request.status} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleViewDetails(request)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Voir
                      </button>
                      {request.status === 'PENDING' && (
                        <>
                          <button className="text-green-600 hover:text-green-900">
                            Accepter
                          </button>
                          <button className="text-red-600 hover:text-red-900">
                            Refuser
                          </button>
                        </>
                      )}
                      {request.targetDetails?.email && (
                        <a
                          href={`mailto:${request.targetDetails.email}`}
                          className="text-gray-600 hover:text-gray-900"
                          title="Envoyer un email"
                        >
                          <EnvelopeIcon className="w-5 h-5" />
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t bg-gray-50">
            <nav className="flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Affichage de <span className="font-medium">{(currentPage - 1) * pageSize + 1}</span> à{' '}
                <span className="font-medium">
                  {Math.min(currentPage * pageSize, totalCount)}
                </span>{' '}
                sur <span className="font-medium">{totalCount}</span> résultats
              </div>
              <div className="flex gap-2">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum = i + 1;
                  if (totalPages > 5) {
                    if (currentPage > 3) {
                      pageNum = currentPage - 2 + i;
                    }
                    if (pageNum > totalPages) pageNum = totalPages - 4 + i;
                  }
                  if (pageNum < 1 || pageNum > totalPages) return null;

                  const newSearchParams = new URLSearchParams(
                    searchParams as Record<string, string>
                  );
                  newSearchParams.set('page', pageNum.toString());

                  return (
                    <Link
                      key={pageNum}
                      href={`/events/${eventId}/recruitment/requests?${newSearchParams.toString()}`}
                      className={`px-3 py-1 text-sm rounded ${
                        currentPage === pageNum
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      {pageNum}
                    </Link>
                  );
                })}
              </div>
            </nav>
          </div>
        )}

        {/* Message si aucune demande */}
        {requests.length === 0 && (
          <div className="text-center py-12">
            <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              📨
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Aucune demande pour le moment
            </h3>
            <p className="text-gray-600 max-w-md mx-auto">
              Commencez à envoyer des demandes de recrutement depuis les sections Staff, Sponsors ou Prestataires.
            </p>
          </div>
        )}
      </div>

      {/* Modal de détails */}
      {showDetailsModal && selectedRequest && (
        <RequestDetailsModal
          isOpen={showDetailsModal}
          onClose={() => setShowDetailsModal(false)}
          request={selectedRequest}
          eventId={eventId}
        />
      )}
    </>
  );
}
