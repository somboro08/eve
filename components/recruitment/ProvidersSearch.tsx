'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ProviderWithDetails } from '@/app/types';
import { WrenchScrewdriverIcon, StarIcon, CurrencyEuroIcon, CheckBadgeIcon } from '@heroicons/react/24/outline';
import SendRecruitmentRequest from './SendRecruitmentRequest';

interface ProvidersSearchProps {
  providers: ProviderWithDetails[];
  eventId: string;
  totalCount: number;
  currentPage: number;
  pageSize: number;
  searchParams: { [key: string]: string | string[] | undefined };
}

export default function ProvidersSearch({
  providers,
  eventId,
  totalCount,
  currentPage,
  pageSize,
  searchParams,
}: ProvidersSearchProps) {
  const [selectedProvider, setSelectedProvider] = useState<ProviderWithDetails | null>(null);
  const [showRequestModal, setShowRequestModal] = useState(false);

  const totalPages = Math.ceil(totalCount / pageSize);

  const handleSendRequest = (provider: ProviderWithDetails) => {
    setSelectedProvider(provider);
    setShowRequestModal(true);
  };

  const getPricingLabel = (pricing?: string) => {
    switch (pricing) {
      case 'HOURLY': return 'À l\'heure';
      case 'DAILY': return 'À la journée';
      case 'PROJECT': return 'Au projet';
      default: return 'Tarification flexible';
    }
  };

  return (
    <>
      <div className="space-y-6">
        {/* En-tête avec stats */}
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                {totalCount} prestataires disponibles
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Professionnels qualifiés pour votre événement
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm text-gray-500">
                Page {currentPage} sur {totalPages}
              </div>
            </div>
          </div>
        </div>

        {/* Liste des prestataires */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {providers.map((provider) => (
            <div
              key={provider.id}
              className="bg-white rounded-xl shadow-sm border hover:shadow-md transition-shadow overflow-hidden"
            >
              {/* En-tête */}
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className="relative w-16 h-16">
                      <div className="w-16 h-16 bg-gradient-to-br from-orange-100 to-amber-100 rounded-lg flex items-center justify-center">
                        <span className="text-2xl font-semibold text-orange-600">
                          {provider.name.charAt(0)}
                        </span>
                      </div>
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{provider.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        {provider.rating && (
                          <>
                            <StarIcon className="w-4 h-4 text-yellow-400 fill-current" />
                            <span className="text-sm font-medium">{provider.rating.toFixed(1)}</span>
                            <span className="text-xs text-gray-500">
                              ({provider.reviewsCount || 0} avis)
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Description */}
                {provider.description && (
                  <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                    {provider.description}
                  </p>
                )}

                {/* Infos */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <WrenchScrewdriverIcon className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">
                      {provider.serviceType?.slice(0, 2).join(', ')}
                      {provider.serviceType && provider.serviceType.length > 2 && '...'}
                    </span>
                  </div>

                  {provider.pricing && (
                    <div className="flex items-center gap-2 text-sm">
                      <CurrencyEuroIcon className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600">{getPricingLabel(provider.pricing)}</span>
                    </div>
                  )}

                  {(provider.minBudget || provider.maxBudget) && (
                    <div className="text-sm text-gray-600">
                      Budget: {provider.minBudget ? `${parseFloat(provider.minBudget.toString())}€` : ''}
                      {provider.minBudget && provider.maxBudget && ' - '}
                      {provider.maxBudget ? `${parseFloat(provider.maxBudget.toString())}€` : ''}
                    </div>
                  )}

                  {provider.certifications && provider.certifications.length > 0 && (
                    <div className="flex items-center gap-2 text-sm">
                      <CheckBadgeIcon className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600">
                        {provider.certifications.length} certification(s)
                      </span>
                    </div>
                  )}
                </div>

                {/* Types de service */}
                {provider.serviceType && provider.serviceType.length > 0 && (
                  <div className="mt-4">
                    <div className="flex flex-wrap gap-2">
                      {provider.serviceType.slice(0, 3).map((service, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 text-xs bg-orange-50 text-orange-700 rounded-full"
                        >
                          {service}
                        </span>
                      ))}
                      {provider.serviceType.length > 3 && (
                        <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
                          +{provider.serviceType.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Références */}
                {provider.event && (
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-xs text-gray-500">
                      A déjà travaillé sur :{' '}
                      <span className="font-medium text-gray-700">
                        {provider.event.name}
                      </span>
                    </p>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="bg-gray-50 px-6 py-4 border-t flex justify-between items-center">
                <Link
                  href={`/events/${eventId}/recruitment/providers/${provider.id}`}
                  className="text-sm font-medium text-blue-600 hover:text-blue-800"
                >
                  Voir profil complet →
                </Link>
                <button
                  onClick={() => handleSendRequest(provider)}
                  className="px-4 py-2 bg-orange-600 text-white text-sm font-medium rounded-lg hover:bg-orange-700 transition-colors"
                >
                  Demander un devis
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center mt-8">
            <nav className="flex items-center gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                const newSearchParams = new URLSearchParams(
                  searchParams as Record<string, string>
                );
                newSearchParams.set('page', page.toString());

                return (
                  <Link
                    key={page}
                    href={`/events/${eventId}/recruitment/providers?${newSearchParams.toString()}`}
                    className={`px-3 py-2 text-sm font-medium rounded-lg ${ 
                      currentPage === page
                        ? 'bg-orange-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {page}
                  </Link>
                );
              })}
            </nav>
          </div>
        )}

        {/* Message si aucun résultat */}
        {providers.length === 0 && (
          <div className="text-center py-12">
            <div className="w-24 h-24 mx-auto mb-4 bg-orange-100 rounded-full flex items-center justify-center">
              🛠️
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Aucun prestataire trouvé
            </h3>
            <p className="text-gray-600 max-w-md mx-auto">
              Essayez de modifier vos filtres ou élargissez votre recherche.
            </p>
          </div>
        )}
      </div>

      {/* Modal d'envoi de demande */}
      {showRequestModal && selectedProvider && (
        <SendRecruitmentRequest
          isOpen={showRequestModal}
          onClose={() => setShowRequestModal(false)}
          targetType="PROVIDER"
          targetId={selectedProvider.id}
          targetName={selectedProvider.name}
          eventId={eventId}
        />
      )}
    </>
  );
}