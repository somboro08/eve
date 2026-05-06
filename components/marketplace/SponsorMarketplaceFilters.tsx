'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  XMarkIcon,
  BuildingOfficeIcon,
  CurrencyEuroIcon,
} from '@heroicons/react/24/outline';

interface SponsorMarketplaceFiltersProps {
  popularIndustries: Array<{ industry: string; count: number }>;
}

export default function SponsorMarketplaceFilters({ popularIndustries }: SponsorMarketplaceFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // États pour les filtres
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedIndustry, setSelectedIndustry] = useState(searchParams.get('industry') || '');
  const [companySize, setCompanySize] = useState(searchParams.get('companySize') || '');
  const [budgetRange, setBudgetRange] = useState(searchParams.get('budgetRange') || '');
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>(
    searchParams.get('industries') ? (searchParams.get('industries') as string).split(',') : []
  );

  const companySizes = [
    { value: 'SMALL', label: 'Petite entreprise' },
    { value: 'MEDIUM', label: 'Moyenne entreprise' },
    { value: 'LARGE', label: 'Grande entreprise' },
    { value: 'ENTERPRISE', label: 'Grand groupe' },
  ];

  const budgetRanges = [
    { value: '0-1000', label: '0-1 000€' },
    { value: '1000-5000', label: '1 000-5 000€' },
    { value: '5000-10000', label: '5 000-10 000€' },
    { value: '10000+', label: '10 000€+' },
  ];

  const applyFilters = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('tab', 'sponsors'); // Ensure sponsors tab is active

    if (searchQuery) params.set('q', searchQuery); else params.delete('q');
    if (selectedIndustry) params.set('industry', selectedIndustry); else params.delete('industry');
    if (companySize) params.set('companySize', companySize); else params.delete('companySize');
    if (budgetRange) params.set('budgetRange', budgetRange); else params.delete('budgetRange');
    if (selectedIndustries.length > 0) params.set('industries', selectedIndustries.join(',')); else params.delete('industries');
    params.delete('page'); // Reset to first page

    router.push(`/recruitment/marketplace?${params.toString()}`);
  };

  const resetFilters = () => {
    const params = new URLSearchParams();
    params.set('tab', 'sponsors'); // Ensure sponsors tab is active
    router.push(`/recruitment/marketplace?${params.toString()}`);
    setSearchQuery('');
    setSelectedIndustry('');
    setCompanySize('');
    setBudgetRange('');
    setSelectedIndustries([]);
  };

  const toggleIndustry = (industry: string) => {
    setSelectedIndustries((prev) =>
      prev.includes(industry)
        ? prev.filter(i => i !== industry)
        : [...prev, industry]
    );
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
            placeholder="Nom, entreprise, industrie..."
            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
          />
        </div>
      </div>

      {/* Taille d'entreprise */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Taille d&apos;entreprise
        </label>
        <select
          value={companySize}
          onChange={(e) => setCompanySize(e.target.value)}
          className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
        >
          <option value="">Toutes les tailles</option>
          {companySizes.map((size) => (
            <option key={size.value} value={size.value}>
              {size.label}
            </option>
          ))}
        </select>
      </div>

      {/* Budget du sponsor */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Budget du sponsor
        </label>
        <select
          value={budgetRange}
          onChange={(e) => setBudgetRange(e.target.value)}
          className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
        >
          <option value="">Tous les budgets</option>
          {budgetRanges.map((range) => (
            <option key={range.value} value={range.value}>
              {range.label}
            </option>
          ))}
        </select>
      </div>

      {/* Industries populaires */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Industries populaires
        </label>
        <div className="space-y-2">
          {popularIndustries.map((item) => (
            <button
              key={item.industry}
              onClick={() => toggleIndustry(item.industry)}
              className={`w-full flex items-center justify-between p-2 rounded-lg transition-colors ${
                selectedIndustries.includes(item.industry)
                  ? 'bg-green-50 border border-green-200'
                  : 'hover:bg-gray-50'
              }`}
            >
              <span className="text-sm text-gray-700">{item.industry}</span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">{item.count}</span>
                {selectedIndustries.includes(item.industry) && (
                  <XMarkIcon className="w-4 h-4 text-green-600" />
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Industries sélectionnées */}
        {selectedIndustries.length > 0 && (
          <div className="mt-4 pt-4 border-t">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">
                Industries sélectionnées
              </span>
              <button
                onClick={() => setSelectedIndustries([])}
                className="text-sm text-green-600 hover:text-green-800"
              >
                Tout effacer
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {selectedIndustries.map((industry) => (
                <span
                  key={industry}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full"
                >
                  {industry}
                  <button
                    onClick={() => toggleIndustry(industry)}
                    className="ml-1 text-green-600 hover:text-green-800"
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
          className="w-full px-4 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors"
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
