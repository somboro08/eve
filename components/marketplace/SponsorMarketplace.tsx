'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { SponsorWithDetails } from '@/app/types';
import { BuildingOfficeIcon, CurrencyEuroIcon, LinkIcon, EnvelopeIcon } from '@heroicons/react/24/outline';
import { useRouter } from 'next/navigation';
import SponsorMarketplaceFilters from './SponsorMarketplaceFilters'; // Import the filters component

interface SponsorMarketplaceProps {
  // No eventId here, as it's a global marketplace
}

export default function SponsorMarketplace({}: SponsorMarketplaceProps) {
  const router = useRouter();
  const [sponsors, setSponsors] = useState<SponsorWithDetails[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [popularIndustries, setPopularIndustries] = useState<Array<{ industry: string; count: number }>>([]);

  const pageSize = 12;

  const searchParams = new URLSearchParams(window.location.search);
  const q = searchParams.get('q') || '';
  const industry = searchParams.get('industry') || '';
  const companySize = searchParams.get('companySize') || '';
  const budgetRange = searchParams.get('budgetRange') || '';
  
  useEffect(() => {
    async function fetchSponsors() {
      setLoading(true);
      try {
        const query = new URLSearchParams({
          q, industry, companySize, budgetRange,
          page: currentPage.toString(),
        }).toString();
        const response = await fetch(`/api/marketplace/sponsors?${query}`);
        const data = await response.json();
        setSponsors(data.sponsors);
        setTotalCount(data.totalCount);
        setPopularIndustries(data.popularIndustries);
      } catch (error) {
        console.error('Error fetching global sponsor marketplace:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchSponsors();
  }, [currentPage, q, industry, companySize, budgetRange]);

  const totalPages = Math.ceil(totalCount / pageSize);

  const getCompanySizeLabel = (size?: string) => {
    switch (size) {
      case 'SMALL': return 'Petite entreprise';
      case 'MEDIUM': return 'Moyenne entreprise';
      case 'LARGE': return 'Grande entreprise';
      case 'ENTERPRISE': return 'Entreprise';
      default: return 'Taille non spécifiée';
    }
  };

  const getBudgetRangeLabel = (range?: string) => {
    switch (range) {
      case '0-1000': return '0-1 000€';
      case '1000-5000': return '1 000-5 000€';
      case '5000-10000': return '5 000-10 000€';
      case '10000+': return '10 000€+';
      default: return 'Budget non spécifié';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Filters Column */}
      <div className="lg:col-span-1">
        <SponsorMarketplaceFilters popularIndustries={popularIndustries} />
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
                    {totalCount} sponsors potentiels
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">
                    Entreprises actives dans le sponsoring d&apos;événements.
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-sm text-gray-500">
                    Page {currentPage} sur {totalPages}
                  </div>
                </div>
              </div>
            </div>

            {/* Liste des sponsors */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sponsors.map((sponsor) => (
                <div
                  key={sponsor.id}
                  className="bg-white rounded-xl shadow-sm border hover:shadow-md transition-shadow overflow-hidden"
                >
                  {/* Logo et nom */}
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <div className="relative w-16 h-16">
                          {sponsor.logoUrl ? (
                            <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                              {/* Ici on mettrait une image avec Next Image */}
                              <div className="text-2xl font-bold text-green-600">
                                {sponsor.name.charAt(0)}
                              </div>
                            </div>
                          ) : (
                            <div className="w-16 h-16 bg-gradient-to-br from-green-100 to-emerald-100 rounded-lg flex items-center justify-center">
                              <span className="text-2xl font-semibold text-green-600">
                                {sponsor.name.charAt(0)}
                              </span>
                            </div>
                          )}
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900">{sponsor.name}</h3>
                          {sponsor.company && (
                            <p className="text-sm text-gray-600">{sponsor.company}</p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    {sponsor.description && (
                      <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                        {sponsor.description}
                      </p>
                    )}

                    {/* Infos */}
                    <div className="space-y-3">
                      {sponsor.companySize && (
                        <div className="flex items-center gap-2 text-sm">
                          <BuildingOfficeIcon className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600">
                            {getCompanySizeLabel(sponsor.companySize)}
                          </span>
                        </div>
                      )}

                      {sponsor.budgetRange && (
                        <div className="flex items-center gap-2 text-sm">
                          <CurrencyEuroIcon className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600">
                            {getBudgetRangeLabel(sponsor.budgetRange)}
                          </span>
                        </div>
                      )}

                      {sponsor.website && (
                        <div className="flex items-center gap-2 text-sm">
                          <LinkIcon className="w-4 h-4 text-gray-400" />
                          <a
                            href={sponsor.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 truncate"
                          >
                            {new URL(sponsor.website).hostname}
                          </a>
                        </div>
                      )}
                    </div>

                    {/* Industries */}
                    {sponsor.industries && sponsor.industries.length > 0 && (
                      <div className="mt-4">
                        <div className="flex flex-wrap gap-2">
                          {sponsor.industries.slice(0, 3).map((industry, index) => (
                            <span
                              key={index}
                              className="px-2 py-1 text-xs bg-green-50 text-green-700 rounded-full"
                            >
                              {industry}
                            </span>
                          ))}
                          {sponsor.industries.length > 3 && (
                            <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
                              +{sponsor.industries.length - 3}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="bg-gray-50 px-6 py-4 border-t flex justify-end items-center">
                    {sponsor.user?.email || sponsor.email ? (
                      <a
                        href={`mailto:${sponsor.user?.email || sponsor.email}?subject=${encodeURIComponent(
                          `Opportunité de sponsoring — ${sponsor.name}`
                        )}`}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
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
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                    const newSearchParams = new URLSearchParams(
                      window.location.search
                    );
                    newSearchParams.set('page', page.toString());

                    return (
                      <Link
                        key={page}
                        href={`/recruitment/marketplace?tab=sponsors&${newSearchParams.toString()}`}
                        className={`px-3 py-2 text-sm font-medium rounded-lg ${
                          currentPage === page
                            ? 'bg-blue-600 text-white'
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
            {sponsors.length === 0 && (
              <div className="text-center py-12">
                <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                  💼
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Aucun sponsor trouvé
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