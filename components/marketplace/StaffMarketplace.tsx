'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { StaffWithDetails } from '@/app/types';
import { StarIcon, ClockIcon, CurrencyEuroIcon, MapPinIcon, EnvelopeIcon } from '@heroicons/react/24/outline';
import { useRouter, useSearchParams } from 'next/navigation';
import StaffMarketplaceFilters from './StaffMarketplaceFilters';

interface StaffMarketplaceProps {
  // No eventId here, as it's a global marketplace
}

export default function StaffMarketplace({}: StaffMarketplaceProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [staff, setStaff] = useState<StaffWithDetails[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [popularSkills, setPopularSkills] = useState<Array<{ skill: string; count: number }>>([]);
  const [error, setError] = useState<string | null>(null);

  const pageSize = 12;

  // Get search params from the hook
  const q = searchParams?.get('q') || '';
  const role = searchParams?.get('role') || '';
  const minExperience = searchParams?.get('minExperience') || '';
  const maxRate = searchParams?.get('maxRate') || '';
  const skills = searchParams?.get('skills') || '';
  const available = searchParams?.get('available') || 'true';
  const pageParam = searchParams?.get('page') || '1';

  useEffect(() => {
    // Update current page from URL param
    const pageNum = parseInt(pageParam, 10);
    if (!isNaN(pageNum) && pageNum >= 1) {
      setCurrentPage(pageNum);
    }
  }, [pageParam]);

  useEffect(() => {
    async function fetchStaff() {
      setLoading(true);
      setError(null);
      try {
        const query = new URLSearchParams({
          q, role, minExperience, maxRate, skills, available,
          page: currentPage.toString(),
        }).toString();
        const response = await fetch(`/api/marketplace/staff?${query}`);
        
        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Safely handle API response
        setStaff(Array.isArray(data.staff) ? data.staff : []);
        setTotalCount(typeof data.totalCount === 'number' ? data.totalCount : 0);
        setPopularSkills(Array.isArray(data.popularSkills) ? data.popularSkills : []);
        
      } catch (error) {
        console.error('Error fetching global staff marketplace:', error);
        setError('Failed to load staff data. Please try again.');
        setStaff([]);
        setTotalCount(0);
        setPopularSkills([]);
      } finally {
        setLoading(false);
      }
    }

    fetchStaff();
  }, [currentPage, q, role, minExperience, maxRate, skills, available]);

  const totalPages = Math.ceil(totalCount / pageSize);

  // Helper function to create pagination URLs
  const createPageUrl = (page: number) => {
    if (!searchParams) return `/recruitment/marketplace?tab=staff&page=${page}`;
    
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', page.toString());
    return `/recruitment/marketplace?tab=staff&${params.toString()}`;
  };

  // Safe access to staff properties
  const safeStaff = Array.isArray(staff) ? staff : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Filters Column */}
      <div className="lg:col-span-1">
        <StaffMarketplaceFilters popularSkills={popularSkills} />
      </div>

      {/* Main Content Column */}
      <div className="lg:col-span-3">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            <p className="font-medium">Error</p>
            <p>{error}</p>
          </div>
        )}
        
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
                    {totalCount} professionnels disponibles
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">
                    Explorez des talents vérifiés prêts à collaborer.
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-sm text-gray-500">
                    Page {currentPage} sur {totalPages}
                  </div>
                </div>
              </div>
            </div>

            {/* Liste des staffs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {safeStaff.map((person) => (
                <div
                  key={person.id}
                  className="bg-white rounded-xl shadow-sm border hover:shadow-md transition-shadow overflow-hidden"
                >
                  {/* En-tête avec photo et note */}
                  <div className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-4">
                        <div className="relative w-16 h-16">
                          <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-blue-100 rounded-full flex items-center justify-center">
                            <span className="text-2xl font-semibold text-purple-600">
                              {person?.name?.charAt(0) || '?'}
                            </span>
                          </div>
                          {person?.isAvailable && (
                            <div className="absolute bottom-0 right-0 w-5 h-5 bg-green-500 rounded-full border-2 border-white"></div>
                          )}
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900">{person?.name || 'Unknown'}</h3>
                          <p className="text-sm text-gray-600">{person?.role || 'No role specified'}</p>
                          {person?.rating && (
                            <div className="flex items-center gap-1 mt-1">
                              <StarIcon className="w-4 h-4 text-yellow-400 fill-current" />
                              <span className="text-sm font-medium">{person.rating.toFixed(1)}</span>
                              <span className="text-xs text-gray-500">
                                ({person.reviewsCount || 0} avis)
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Expérience et compétences */}
                    <div className="mt-4 space-y-3">
                      {person?.experience && (
                        <div className="flex items-center gap-2 text-sm">
                          <ClockIcon className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600">{person.experience} d&apos;expérience</span>
                        </div>
                      )}

                      {person?.hourlyRate && (
                        <div className="flex items-center gap-2 text-sm">
                          <CurrencyEuroIcon className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600">
                            {parseFloat(person.hourlyRate.toString())}€/heure
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Compétences */}
                    {person?.skills && person.skills.length > 0 && (
                      <div className="mt-4">
                        <div className="flex flex-wrap gap-2">
                          {person.skills.slice(0, 4).map((skill, index) => (
                            <span
                              key={index}
                              className="px-2 py-1 text-xs bg-purple-50 text-purple-700 rounded-full"
                            >
                              {skill}
                            </span>
                          ))}
                          {person.skills.length > 4 && (
                            <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
                              +{person.skills.length - 4}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="bg-gray-50 px-6 py-4 border-t flex justify-end items-center">
                    {person.user?.email || person.email ? (
                      <a
                        href={`mailto:${person.user?.email || person.email}?subject=${encodeURIComponent(
                          `Opportunité de collaboration — ${person.role}`
                        )}`}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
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
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <Link
                      key={page}
                      href={createPageUrl(page)}
                      className={`px-3 py-2 text-sm font-medium rounded-lg ${
                        currentPage === page
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      {page}
                    </Link>
                  ))}
                </nav>
              </div>
            )}

            {/* Message si aucun résultat */}
            {safeStaff.length === 0 && !loading && !error && (
              <div className="text-center py-12">
                <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                  👥
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Aucun staff trouvé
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