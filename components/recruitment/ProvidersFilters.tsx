'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  XMarkIcon,
  CurrencyEuroIcon,
  CheckBadgeIcon,
} from '@heroicons/react/24/outline';

interface ProvidersFiltersProps {
  popularServiceTypes: Array<{ service: string; count: number }>;
  popularCertifications: Array<{ certification: string; count: number }>;
  eventId: string;
  currentFilters: { [key: string]: string | string[] | undefined };
}

export default function ProvidersFilters({
  popularServiceTypes,
  popularCertifications,
  eventId,
  currentFilters,
}: ProvidersFiltersProps) {
  const router = useRouter();
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  const filterValue = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] ?? '' : value ?? '';

  // États pour les filtres
  const [searchQuery, setSearchQuery] = useState(filterValue(currentFilters.q));
  const [serviceType, setServiceType] = useState(filterValue(currentFilters.serviceType));
  const [pricing, setPricing] = useState(filterValue(currentFilters.pricing));
  const [minBudget, setMinBudget] = useState(filterValue(currentFilters.minBudget));
  const [maxBudget, setMaxBudget] = useState(filterValue(currentFilters.maxBudget));
  const [selectedCertifications, setSelectedCertifications] = useState<string[]>(
    currentFilters.certifications ? (currentFilters.certifications as string).split(',') : []
  );

  const pricingOptions = [
    { value: 'HOURLY', label: 'À l\'heure' },
    { value: 'DAILY', label: 'À la journée' },
    { value: 'PROJECT', label: 'Au projet' },
  ];

  const budgetRanges = [
    { value: '500', label: 'À partir de 500€' },
    { value: '1000', label: 'À partir de 1 000€' },
    { value: '5000', label: 'À partir de 5 000€' },
    { value: '10000', label: 'À partir de 10 000€' },
  ];

  const applyFilters = () => {
    const params = new URLSearchParams();

    if (searchQuery) params.set('q', searchQuery);
    if (serviceType) params.set('serviceType', serviceType);
    if (pricing) params.set('pricing', pricing);
    if (minBudget) params.set('minBudget', minBudget);
    if (maxBudget) params.set('maxBudget', maxBudget);
    if (selectedCertifications.length > 0) params.set('certifications', selectedCertifications.join(','));
    params.delete('page');

    router.push(`/events/${eventId}/recruitment/providers?${params.toString()}`);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setServiceType('');
    setPricing('');
    setMinBudget('');
    setMaxBudget('');
    setSelectedCertifications([]);
    router.push(`/events/${eventId}/recruitment/providers`);
  };

  const toggleCertification = (certification: string) => {
    setSelectedCertifications((prev) =>
      prev.includes(certification)
        ? prev.filter(c => c !== certification)
        : [...prev, certification]
    );
  };

  const toggleServiceType = (service: string) => {
    setServiceType(service === serviceType ? '' : service);
  };

  return (
    <div className="space-y-6">
      {/* Bouton mobile pour ouvrir les filtres */}
      <button
        onClick={() => setIsFiltersOpen(!isFiltersOpen)}
        className="lg:hidden w-full flex items-center justify-center gap-2 px-4 py-3 bg-white border rounded-lg shadow-sm hover:shadow transition-shadow"
      >
        <FunnelIcon className="w-5 h-5" />
        <span className="font-medium">Filtres</span>
        {Object.keys(currentFilters).length > 0 && (
          <span className="ml-auto bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded-full">
            {Object.keys(currentFilters).length}
          </span>
        )}
      </button>

      {/* Filtres desktop et mobile conditionnel */}
      <div className={`${isFiltersOpen ? 'block' : 'hidden lg:block'} space-y-6`}>
        {/* Recherche */}
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Recherche
          </label>
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Nom, service, spécialité..."
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            />
          </div>
        </div>

        {/* Types de service populaires */}
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Types de service
          </label>
          <div className="space-y-2">
            {popularServiceTypes.map((item) => (
              <button
                key={item.service}
                onClick={() => toggleServiceType(item.service)}
                className={`w-full flex items-center justify-between p-2 rounded-lg transition-colors ${serviceType === item.service
                    ? 'bg-orange-50 border border-orange-200'
                    : 'hover:bg-gray-50'
                }`}
              >
                <span className="text-sm text-gray-700">{item.service}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">{item.count}</span>
                  {serviceType === item.service && (
                    <XMarkIcon className="w-4 h-4 text-orange-600" />
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Tarification */}
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Mode de tarification
          </label>
          <select
            value={pricing}
            onChange={(e) => setPricing(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          >
            <option value="">Tous les modes</option>
            {pricingOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Budget minimum */}
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Budget minimum
          </label>
          <select
            value={minBudget}
            onChange={(e) => setMinBudget(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          >
            <option value="">Pas de minimum</option>
            {budgetRanges.map((range) => (
              <option key={range.value} value={range.value}>
                {range.label}
              </option>
            ))}
          </select>
        </div>

        {/* Budget maximum */}
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Budget maximum
          </label>
          <select
            value={maxBudget}
            onChange={(e) => setMaxBudget(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          >
            <option value="">Pas de maximum</option>
            {budgetRanges.map((range) => (
              <option key={range.value} value={range.value}>
                Jusqu\'à {range.label.replace('À partir de ', '')}
              </option>
            ))}
          </select>
        </div>

        {/* Certifications */}
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Certifications
          </label>
          <div className="space-y-2">
            {popularCertifications.map((item) => (
              <button
                key={item.certification}
                onClick={() => toggleCertification(item.certification)}
                className={`w-full flex items-center justify-between p-2 rounded-lg transition-colors ${selectedCertifications.includes(item.certification)
                    ? 'bg-orange-50 border border-orange-200'
                    : 'hover:bg-gray-50'
                }`}
              >
                <span className="text-sm text-gray-700">{item.certification}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">{item.count}</span>
                  {selectedCertifications.includes(item.certification) && (
                    <CheckBadgeIcon className="w-4 h-4 text-orange-600" />
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* Certifications sélectionnées */}
          {selectedCertifications.length > 0 && (
            <div className="mt-4 pt-4 border-t">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">
                  Certifications sélectionnées
                </span>
                <button
                  onClick={() => setSelectedCertifications([])}
                  className="text-sm text-orange-600 hover:text-orange-800"
                >
                  Tout effacer
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedCertifications.map((cert) => (
                  <span
                    key={cert}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-orange-100 text-orange-800 text-sm rounded-full"
                  >
                    {cert}
                    <button
                      onClick={() => toggleCertification(cert)}
                      className="ml-1 text-orange-600 hover:text-orange-800"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="bg-white p-4 rounded-lg border shadow-sm space-y-3">
          <button
            onClick={applyFilters}
            className="w-full px-4 py-3 bg-orange-600 text-white font-medium rounded-lg hover:bg-orange-700 transition-colors"
          >
            Appliquer les filtres
          </button>
          <button
            onClick={resetFilters}
            className="w-full px-4 py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors"
          >
            Réinitialiser
          </button>
        </div>

        {/* Bouton fermer mobile */}
        {isFiltersOpen && (
          <button
            onClick={() => setIsFiltersOpen(false)}
            className="lg:hidden w-full px-4 py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors"
          >
            Fermer les filtres
          </button>
        )}
      </div>
    </div>
  );
}