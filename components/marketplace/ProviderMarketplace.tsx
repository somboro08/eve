'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ProviderWithDetails } from '@/app/types';
import { WrenchScrewdriverIcon, StarIcon, CurrencyEuroIcon, CheckBadgeIcon, EnvelopeIcon } from '@heroicons/react/24/outline';
import { useRouter, useSearchParams } from 'next/navigation';
import ProviderMarketplaceFilters from './ProviderMarketplaceFilters';

interface ProviderMarketplaceProps {
  // No eventId here, as it's a global marketplace
}

export default function ProviderMarketplace({}: ProviderMarketplaceProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [providers, setProviders] = useState<ProviderWithDetails[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [popularServiceTypes, setPopularServiceTypes] = useState<Array<{ service: string; count: number }>>([]);
  const [popularCertifications, setPopularCertifications] = useState<Array<{ certification: string; count: number }>>([]);

  const pageSize = 12;

  // Get search params from the hook
  const q = searchParams?.get('q') || '';
  const serviceType = searchParams?.get('serviceType') || '';
  const pricing = searchParams?.get('pricing') || '';
  const minBudget = searchParams?.get('minBudget') || '';
  const maxBudget = searchParams?.get('maxBudget') || '';
  const certifications = searchParams?.get('certifications') || '';
  const pageParam = searchParams?.get('page') || '1';

  useEffect(() => {
    // Update current page from URL param
    const pageNum = parseInt(pageParam, 10);
    if (!isNaN(pageNum) && pageNum >= 1) {
      setCurrentPage(pageNum);
    }
  }, [pageParam]);

  useEffect(() => {
    async function fetchProviders() {
      setLoading(true);
      try {
        const query = new URLSearchParams({
          q, serviceType, pricing, minBudget, maxBudget, certifications,
          page: currentPage.toString(),
        }).toString();
        const response = await fetch(`/api/marketplace/providers?${query}`);
        const data = await response.json();
        setProviders(Array.isArray(data.providers) ? data.providers : []); // Safely set providers
        setTotalCount(typeof data.totalCount === 'number' ? data.totalCount : 0); // Safely set totalCount
        setPopularServiceTypes(Array.isArray(data.popularServiceTypes) ? data.popularServiceTypes : []);
        setPopularCertifications(Array.isArray(data.popularCertifications) ? data.popularCertifications : []);
      } catch (error) {
        console.error('Error fetching global provider marketplace:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchProviders();
  }, [currentPage, q, serviceType, pricing, minBudget, maxBudget, certifications]);

  const totalPages = Math.ceil(totalCount / pageSize);

  // Helper function to create pagination URLs
  const createPageUrl = (page: number) => {
    if (!searchParams) return `/recruitment/marketplace?tab=providers&page=${page}`;
    
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', page.toString());
    return `/recruitment/marketplace?tab=providers&${params.toString()}`;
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
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Filters Column */}
      <div className="lg:col-span-1">
        <ProviderMarketplaceFilters
          popularServiceTypes={popularServiceTypes}
          popularCertifications={popularCertifications}
        />
      </div>

      {/* Main Content Column */}
      <div className="lg:col-span-3">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {[...Array(pageSize)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl shadow-sm border p-6 h-64">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                <div className="mt-6 space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-full"></div>
                  <div className="h-3 bg-gray-200 rounded w-full"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* En-tête avec stats */}
            <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    {totalCount} prestataires disponibles
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">
                    Professionnels qualifiés pour votre événement.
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
                          {provider.rating && (
                            <div className="flex items-center gap-1 mt-1">
                              <StarIcon className="w-4 h-4 text-yellow-400 fill-current" />
                              <span className="text-sm font-medium">{provider.rating.toFixed(1)}</span>
                              <span className="text-xs text-gray-500">
                                ({provider.reviewsCount || 0} avis)
                              </span>
                            </div>
                          )}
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
                  </div>

                  {/* Actions */}
                  <div className="bg-gray-50 px-6 py-4 border-t flex justify-end items-center">
                    {provider.user?.email || provider.email ? (
                      <a
                        href={`mailto:${provider.user?.email || provider.email}?subject=${encodeURIComponent(
                          `Demande de devis — ${provider.name}`
                        )}`}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-orange-600 text-white text-sm font-medium rounded-lg hover:bg-orange-700 transition-colors"
                      >
                        <EnvelopeIcon className="w-4 h-4" />
                        Contacter par e-mail
                      </a>
                    ) : (
                      <span className="text-xs text-gray-400">Coordonnées non renseignées</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center mt-8">
                <nav className="flex items-center gap-2">
                  {[...(Array(totalPages).keys() || [])].map((page) => (
                    <Link
                      key={page + 1}
                      href={createPageUrl(page + 1)}
                      className={`px-3 py-2 text-sm font-medium rounded-lg ${ 
                        currentPage === page + 1
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      {page + 1}
                    </Link>
                  ))}
                </nav>
              </div>
            )}

            {/* Message si aucun résultat */}
            {providers.length === 0 && (
              <div className="text-center py-12">
                <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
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
          </>
        )}
      </div>
    </div>
  );
}