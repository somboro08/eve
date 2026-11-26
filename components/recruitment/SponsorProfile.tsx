'use client';

import { SponsorWithDetails } from '@/app/types';
import {
  BuildingOfficeIcon,
  CurrencyEuroIcon,
  LinkIcon,
  GlobeAltIcon,
  TagIcon,
  CalendarIcon,
  MapPinIcon,
} from '@heroicons/react/24/outline';
import Image from 'next/image';

interface SponsorProfileProps {
  sponsor: SponsorWithDetails;
  eventId: string; // Keep eventId for potential future actions/links within the profile
}

export default function SponsorProfile({ sponsor, eventId }: SponsorProfileProps) {
  const getCompanySizeLabel = (size?: string) => {
    switch (size) {
      case 'SMALL':
        return 'Petite entreprise';
      case 'MEDIUM':
        return 'Moyenne entreprise';
      case 'LARGE':
        return 'Grande entreprise';
      case 'ENTERPRISE':
        return 'Grand groupe';
      default:
        return 'Non spécifié';
    }
  };

  const getBudgetRangeLabel = (range?: string) => {
    switch (range) {
      case '0-1000':
        return '0 - 1 000€';
      case '1000-5000':
        return '1 000 - 5 000€';
      case '5000-10000':
        return '5 000 - 10 000€';
      case '10000+':
        return '10 000€ et plus';
      default:
        return 'Non spécifié';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6">
      <div className="flex items-center gap-6 mb-6">
        <div className="relative w-24 h-24 flex-shrink-0">
          {sponsor.logoUrl ? (
            <Image
              src={sponsor.logoUrl}
              alt={sponsor.name}
              fill
              sizes="96px"
              className="rounded-lg object-contain bg-gray-100"
            />
          ) : (
            <div className="w-24 h-24 bg-gradient-to-br from-green-100 to-emerald-100 rounded-lg flex items-center justify-center">
              <span className="text-4xl font-bold text-green-600">
                {sponsor.name.charAt(0)}
              </span>
            </div>
          )}
        </div>
        <div>
          <h2 className="text-3xl font-bold text-gray-900">{sponsor.name}</h2>
          {sponsor.company && (
            <p className="text-lg text-gray-600">{sponsor.company}</p>
          )}
          {sponsor.website && (
            <div className="flex items-center gap-2 mt-2">
              <LinkIcon className="w-5 h-5 text-gray-500" />
              <a
                href={sponsor.website}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 text-sm"
              >
                {new URL(sponsor.website).hostname}
              </a>
            </div>
          )}
        </div>
      </div>

      {sponsor.description && (
        <div className="mb-6 pb-6 border-b">
          <p className="text-gray-700 leading-relaxed">
            {sponsor.description}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            Informations de Sponsoring
          </h3>
          <ul className="space-y-3">
            {sponsor.companySize && (
              <li className="flex items-center gap-3">
                <BuildingOfficeIcon className="w-5 h-5 text-gray-500" />
                <span className="text-gray-700">
                  Taille d&apos;entreprise :{' '}
                  <span className="font-medium">
                    {getCompanySizeLabel(sponsor.companySize)}
                  </span>
                </span>
              </li>
            )}
            {sponsor.budgetRange && (
              <li className="flex items-center gap-3">
                <CurrencyEuroIcon className="w-5 h-5 text-gray-500" />
                <span className="text-gray-700">
                  Budget de sponsoring :{' '}
                  <span className="font-medium">
                    {getBudgetRangeLabel(sponsor.budgetRange)}
                  </span>
                </span>
              </li>
            )}
          </ul>
        </div>

        {sponsor.industries && sponsor.industries.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Industries
            </h3>
            <div className="flex flex-wrap gap-2">
              {sponsor.industries.map((industry, index) => (
                <span
                  key={index}
                  className="px-3 py-1.5 bg-green-100 text-green-800 text-sm font-medium rounded-lg"
                >
                  {industry}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {sponsor.event && (
        <div className="mt-8 pt-8 border-t">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Dernier événement sponsorisé
          </h3>
          <div className="flex items-start gap-4">
            {/* You could add an event logo here if available */}
            <div>
              <p className="font-medium text-gray-900">{sponsor.event.name}</p>
              {sponsor.event.date && (
                <p className="text-sm text-gray-600">
                  <CalendarIcon className="w-4 h-4 inline-block mr-1" />
                  {new Date(sponsor.event.date).toLocaleDateString('fr-FR', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              )}
              {sponsor.event.location && (
                <p className="text-sm text-gray-600">
                  <MapPinIcon className="w-4 h-4 inline-block mr-1" />
                  {sponsor.event.location}
                </p>
              )}
              {sponsor.event.organizer && (
                <p className="text-sm text-gray-600 mt-1">
                  Organisé par{' '}
                  <span className="font-medium">
                    {sponsor.event.organizer.name}
                  </span>
                  {sponsor.event.organizer.company &&
                    ` (${sponsor.event.organizer.company})`}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
