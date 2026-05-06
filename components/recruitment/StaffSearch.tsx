'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { StaffWithDetails } from '@/app/types';
import { StarIcon, MapPinIcon, ClockIcon, CurrencyEuroIcon } from '@heroicons/react/24/outline';
import SendRecruitmentRequest from './SendRecruitmentRequest';

interface StaffSearchProps {
  staff: StaffWithDetails[];
  eventId: string;
  totalCount: number;
  currentPage: number;
  pageSize: number;
  searchParams: { [key: string]: string | string[] | undefined };
}

export default function StaffSearch({
  staff,
  eventId,
  totalCount,
  currentPage,
  pageSize,
  searchParams,
}: StaffSearchProps) {
  const [selectedStaff, setSelectedStaff] = useState<StaffWithDetails | null>(null);
  const [showRequestModal, setShowRequestModal] = useState(false);

  const totalPages = Math.ceil(totalCount / pageSize);

  const handleSendRequest = (staff: StaffWithDetails) => {
    setSelectedStaff(staff);
    setShowRequestModal(true);
  };

  return (
    <>
      <div className="space-y-6">
        {/* En-tête avec stats */}
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                {totalCount} professionnels disponibles
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Tous vérifiés et prêts à travailler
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
          {staff.map((person) => (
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
                          {person.name.charAt(0)}
                        </span>
                      </div>
                      {person.isAvailable && (
                        <div className="absolute bottom-0 right-0 w-5 h-5 bg-green-500 rounded-full border-2 border-white"></div>
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{person.name}</h3>
                      <p className="text-sm text-gray-600">{person.role}</p>
                      {person.rating && (
                        <div className="flex items-center gap-1 mt-1">
                          <StarIcon className="w-4 h-4 text-yellow-400 fill-current" />
                          <span className="text-sm font-medium">{person.rating.toFixed(1)}</span>
                          <span className="text-xs text-gray-500">
                            ({person.reviewsCount} avis)
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Expérience et compétences */}
                <div className="mt-4 space-y-3">
                  {person.experience && (
                    <div className="flex items-center gap-2 text-sm">
                      <ClockIcon className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600">{person.experience} d&apos;expérience</span>
                    </div>
                  )}

                  {person.hourlyRate && (
                    <div className="flex items-center gap-2 text-sm">
                      <CurrencyEuroIcon className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600">
                        {parseFloat(person.hourlyRate.toString())}€/heure
                      </span>
                    </div>
                  )}

                  {person.event?.location && (
                    <div className="flex items-center gap-2 text-sm">
                      <MapPinIcon className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600">{person.event.location}</span>
                    </div>
                  )}
                </div>

                {/* Compétences */}
                {person.skills && person.skills.length > 0 && (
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

                {/* Événement précédent */}
                {person.event && (
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-xs text-gray-500">
                      Dernier événement :{' '}
                      <span className="font-medium text-gray-700">
                        {person.event.name}
                      </span>
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Organisé par {person.event.organizer.name}
                      {person.event.organizer.company && ` - ${person.event.organizer.company}`}
                    </p>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="bg-gray-50 px-6 py-4 border-t flex justify-between items-center">
                <Link
                  href={`/events/${eventId}/recruitment/staff/${person.id}`}
                  className="text-sm font-medium text-blue-600 hover:text-blue-800"
                >
                  Voir profil complet →
                </Link>
                <button
                  onClick={() => handleSendRequest(person)}
                  className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Contacter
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
                    href={`/events/${eventId}/recruitment/staff?${newSearchParams.toString()}`}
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
        {staff.length === 0 && (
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
      </div>

      {/* Modal d'envoi de demande */}
      {showRequestModal && selectedStaff && (
        <SendRecruitmentRequest
          isOpen={showRequestModal}
          onClose={() => setShowRequestModal(false)}
          targetType="STAFF"
          targetId={selectedStaff.id}
          targetName={selectedStaff.name}
          eventId={eventId}
        />
      )}
    </>
  );
}
