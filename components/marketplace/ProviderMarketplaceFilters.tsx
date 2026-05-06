'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  XMarkIcon,
  CurrencyEuroIcon,
  CheckBadgeIcon,
} from '@heroicons/react/24/outline';

interface ProviderMarketplaceFiltersProps {
  popularServiceTypes: Array<{ service: string; count: number }>;
  popularCertifications: Array<{ certification: string; count: number }>;
}

export default function ProviderMarketplaceFilters({ popularServiceTypes, popularCertifications }: ProviderMarketplaceFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // États pour les filtres
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedServiceType, setSelectedServiceType] = useState(searchParams.get('serviceType') || '');
  const [selectedPricing, setSelectedPricing] = useState(searchParams.get('pricing') || '');
  const [minBudget, setMinBudget] = useState(searchParams.get('minBudget') || '');
  const [maxBudget, setMaxBudget] = useState(searchParams.get('maxBudget') || '');
  const [selectedCertifications, setSelectedCertifications] = useState<string[]>(
    searchParams.get('certifications') ? (searchParams.get('certifications') as string).split(',') : []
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
    const params = new URLSearchParams(searchParams.toString());
    params.set('tab', 'providers'); // Ensure providers tab is active

    if (searchQuery) params.set('q', searchQuery); else params.delete('q');
    if (selectedServiceType) params.set('serviceType', selectedServiceType); else params.delete('serviceType');
    if (selectedPricing) params.set('pricing', selectedPricing); else params.delete('pricing');
    if (minBudget) params.set('minBudget', minBudget); else params.delete('minBudget');
    if (maxBudget) params.set('maxBudget', maxBudget); else params.delete('maxBudget');
    if (selectedCertifications.length > 0) params.set('certifications', selectedCertifications.join(',')); else params.delete('certifications');
    params.delete('page'); // Reset to first page

    router.push(`/recruitment/marketplace?${params.toString()}`);
  };

  const resetFilters = () => {
    const params = new URLSearchParams();
    params.set('tab', 'providers'); // Ensure providers tab is active
    router.push(`/recruitment/marketplace?${params.toString()}`);
    setSearchQuery('');
    setSelectedServiceType('');
    setSelectedPricing('');
    setMinBudget('');
    setMaxBudget('');
    setSelectedCertifications([]);
  };

  const toggleCertification = (certification: string) => {
    setSelectedCertifications((prev) =>
      prev.includes(certification)
        ? prev.filter(c => c !== certification)
        : [...prev, certification]
    );
  };

  const toggleServiceType = (service: string) => {
    setSelectedServiceType(service === selectedServiceType ? '' : service);
  };

  return (
    <div className="space-y-6 bg-white rounded-xl shadow-sm border p-4">
      {/* Recherche */}
      <div className="mb-4">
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
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Types de service
        </label>
        <div className="space-y-2">
          {popularServiceTypes.map((item) => (
            <button
              key={item.service}
              onClick={() => toggleServiceType(item.service)}
              className={`w-full flex items-center justify-between p-2 rounded-lg transition-colors ${selectedServiceType === item.service
                  ? 'bg-orange-50 border border-orange-200'
                  : 'hover:bg-gray-50'
              }`}
            >
              <span className="text-sm text-gray-700">{item.service}</span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">{item.count}</span>
                {selectedServiceType === item.service && (
                  <XMarkIcon className="w-4 h-4 text-orange-600" />
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Tarification */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Mode de tarification
        </label>
        <select
          value={selectedPricing}
          onChange={(e) => setSelectedPricing(e.target.value)}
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
      <div className="mb-4">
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
      <div className="mb-4">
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
      <div className="mb-4">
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
                  <XMarkIcon className="w-4 h-4 text-orange-600" />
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
      <div className="space-y-3">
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
    </div>
  );
}
