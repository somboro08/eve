'use client';

import { ProviderWithDetails } from '@/app/types';
import {
  CurrencyEuroIcon,
  AcademicCapIcon,
  TagIcon,
  StarIcon,
  CalendarIcon,
  MapPinIcon,
} from '@heroicons/react/24/outline';
import Image from 'next/image';

interface ProviderProfileProps {
  provider: ProviderWithDetails;
  eventId: string; // Keep eventId for potential future actions/links within the profile
}

export default function ProviderProfile({ provider, eventId }: ProviderProfileProps) {
  const getPricingLabel = (pricing?: string) => {
    switch (pricing) {
      case 'HOURLY':
        return 'Tarif horaire';
      case 'DAILY':
        return 'Tarif journalier';
      case 'PROJECT':
        return 'Forfait projet';
      default:
        return 'Non spécifié';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6">
      <div className="flex items-center gap-6 mb-6">
        <div className="relative w-24 h-24 flex-shrink-0">
          {/* Assuming there might be a logoUrl for provider as well, similar to sponsor */}
          <div className="w-24 h-24 bg-gradient-to-br from-orange-100 to-amber-100 rounded-lg flex items-center justify-center">
            <span className="text-4xl font-bold text-orange-600">
              {provider.name.charAt(0)}
            </span>
          </div>
        </div>
        <div>
          <h2 className="text-3xl font-bold text-gray-900">{provider.name}</h2>
          {provider.serviceType && provider.serviceType.length > 0 && (
            <p className="text-lg text-gray-600">{provider.serviceType.join(', ')}</p>
          )}
          {provider.rating && (
            <div className="flex items-center gap-1 mt-2">
              <StarIcon className="w-5 h-5 text-yellow-400 fill-current" />
              <span className="text-sm font-medium">{provider.rating.toFixed(1)}</span>
            </div>
          )}
        </div>
      </div>

      {provider.description && (
        <div className="mb-6 pb-6 border-b">
          <p className="text-gray-700 leading-relaxed">
            {provider.description}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            Informations de Tarification
          </h3>
          <ul className="space-y-3">
            {provider.pricing && (
              <li className="flex items-center gap-3">
                <TagIcon className="w-5 h-5 text-gray-500" />
                <span className="text-gray-700">
                  Type de tarification :{' '}
                  <span className="font-medium">
                    {getPricingLabel(provider.pricing)}
                  </span>
                </span>
              </li>
            )}
            {(provider.minBudget || provider.maxBudget) && (
              <li className="flex items-center gap-3">
                <CurrencyEuroIcon className="w-5 h-5 text-gray-500" />
                <span className="text-gray-700">
                  Budget estimé :{' '}
                  <span className="font-medium">
                    {provider.minBudget && `${parseFloat(provider.minBudget.toString())}€`}
                    {provider.minBudget && provider.maxBudget && ' - '}
                    {provider.maxBudget && `${parseFloat(provider.maxBudget.toString())}€`}
                    {!provider.minBudget && !provider.maxBudget && 'Sur devis'}
                  </span>
                </span>
              </li>
            )}
          </ul>
        </div>

        {provider.certifications && provider.certifications.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Certifications
            </h3>
            <div className="flex flex-wrap gap-2">
              {provider.certifications.map((cert, index) => (
                <span
                  key={index}
                  className="px-3 py-1.5 bg-orange-100 text-orange-800 text-sm font-medium rounded-lg"
                >
                  {cert}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {provider.event && (
        <div className="mt-8 pt-8 border-t">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Dernier événement auquel a participé
          </h3>
          <div className="flex items-start gap-4">
            <div>
              <p className="font-medium text-gray-900">{provider.event.name}</p>
              {provider.event.date && (
                <p className="text-sm text-gray-600">
                  <CalendarIcon className="w-4 h-4 inline-block mr-1" />
                  {new Date(provider.event.date).toLocaleDateString('fr-FR', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              )}
              {provider.event.location && (
                <p className="text-sm text-gray-600">
                  <MapPinIcon className="w-4 h-4 inline-block mr-1" />
                  {provider.event.location}
                </p>
              )}
              {provider.event.organizer && (
                <p className="text-sm text-gray-600 mt-1">
                  Organisé par{' '}
                  <span className="font-medium">
                    {provider.event.organizer.name}
                  </span>
                  {provider.event.organizer.company &&
                    ` (${provider.event.organizer.company})`}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
