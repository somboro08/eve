'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  XMarkIcon,
  BuildingOfficeIcon,
  CurrencyEuroIcon,
} from '@heroicons/react/24/outline';

interface SponsorsFiltersProps {
  popularIndustries: Array<{ industry: string; count: number }>;
  eventId: string;
  currentFilters: { [key: string]: string | string[] | undefined };
  eventBudget?: any;
}

export default function SponsorsFilters({
  popularIndustries,
  eventId,
  currentFilters,
  eventBudget,
}: SponsorsFiltersProps) {
  const router = useRouter();
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  const filterValue = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] ?? '' : value ?? '';

  // États pour les filtres
  const [searchQuery, setSearchQuery] = useState(filterValue(currentFilters.q));
  const [selectedIndustry, setSelectedIndustry] = useState(filterValue(currentFilters.industry));
  const [companySize, setCompanySize] = useState(filterValue(currentFilters.companySize));
  const [budgetRange, setBudgetRange] = useState(filterValue(currentFilters.budgetRange));
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>(
    currentFilters.industries ? (currentFilters.industries as string).split(',') : []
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
    const params = new URLSearchParams();

    if (searchQuery) params.set('q', searchQuery);
    if (selectedIndustry) params.set('industry', selectedIndustry);
    if (companySize) params.set('companySize', companySize);
    if (budgetRange) params.set('budgetRange', budgetRange);
    if (selectedIndustries.length > 0) params.set('industries', selectedIndustries.join(','));
    params.delete('page');

    router.push(`/events/${eventId}/recruitment/sponsors?${params.toString()}`);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedIndustry('');
    setCompanySize('');
    setBudgetRange('');
    setSelectedIndustries([]);
    router.push(`/events/${eventId}/recruitment/sponsors`);
  };

  const toggleIndustry = (industry: string) => {
    setSelectedIndustries((prev) =>
      prev.includes(industry)
        ? prev.filter(i => i !== industry)
        : [...prev, industry]
    );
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
          <span className="ml-auto bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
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
              placeholder="Nom, entreprise, industrie..."
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
          </div>
        </div>

        {/* Budget de l'événement */}
        {eventBudget && (
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <div className="flex items-center gap-2 mb-2">
              <CurrencyEuroIcon className="w-5 h-5 text-green-600" />
              <span className="text-sm font-medium text-green-800">
                Budget de votre événement
              </span>
            </div>
            <div className="text-2xl font-bold text-green-900">
              {parseFloat(eventBudget.toString()).toLocaleString('fr-FR')}€
            </div>
          </div>
        )}

        {/* Taille d'entreprise */}
        <div className="bg-white p-4 rounded-lg border shadow-sm">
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
        <div className="bg-white p-4 rounded-lg border shadow-sm">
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
        <div className="bg-white p-4 rounded-lg border shadow-sm">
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

        {/* Conseils */}
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <h4 className="text-sm font-medium text-blue-800 mb-2">
            💡 Conseils pour contacter
          </h4>
          <ul className="text-xs text-blue-700 space-y-1">
            <li>• Préparez un pitch court et percutant</li>
            <li>• Présentez les avantages pour leur entreprise</li>
            <li>• Proposez des packs de sponsoring clairs</li>
            <li>• Mentionnez votre audience cible</li>
          </ul>
        </div>

        {/* Actions */}
        <div className="bg-white p-4 rounded-lg border shadow-sm space-y-3">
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
