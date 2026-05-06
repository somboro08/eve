'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

interface TalentMarketplaceFiltersProps {
  popularSkills: Array<{ skill: string; count: number }>;
}

export default function TalentMarketplaceFilters({ popularSkills }: TalentMarketplaceFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams?.get('q') || '');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [isAvailable, setIsAvailable] = useState<string>(searchParams?.get('available') || ''); // 'true', 'false', or ''

  useEffect(() => {
    // Initialize filters from URL params on component mount
    setQ(searchParams?.get('q') || '');
    setSelectedSkills(searchParams?.get('skills')?.split(',').filter(Boolean) || []);
    setIsAvailable(searchParams?.get('available') || '');
  }, [searchParams]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters();
  };

  const handleSkillToggle = (skill: string) => {
    setSelectedSkills(prev =>
      prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
    );
  };

  const handleResetFilters = () => {
    setQ('');
    setSelectedSkills([]);
    setIsAvailable('');
    const params = new URLSearchParams();
    params.set('tab', 'talent'); // Keep the current tab
    router.push(`/recruitment/marketplace?${params.toString()}`);
  };

  const applyFilters = () => {
    const params = new URLSearchParams(searchParams?.toString() || '');
    params.set('tab', 'talent'); // Ensure we stay on the talent tab

    if (q) params.set('q', q);
    else params.delete('q');

    if (selectedSkills.length > 0) params.set('skills', selectedSkills.join(','));
    else params.delete('skills');

    if (isAvailable) params.set('available', isAvailable);
    else params.delete('available');

    // Reset page to 1 when filters change
    params.set('page', '1');

    router.push(`/recruitment/marketplace?${params.toString()}`);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6 space-y-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Filtrer les talents</h3>

      {/* Search Input */}
      <form onSubmit={handleSearch} className="space-y-4">
        <div>
          <label htmlFor="talent-search" className="block text-sm font-medium text-gray-700">Rechercher</label>
          <input
            type="text"
            id="talent-search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
            placeholder="Nom, compétence, titre..."
          />
        </div>
        <button
          type="submit"
          className="w-full px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Appliquer la recherche
        </button>
      </form>

      {/* Availability Filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Disponibilité</label>
        <select
          value={isAvailable}
          onChange={(e) => setIsAvailable(e.target.value)}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
        >
          <option value="">Toutes</option>
          <option value="true">Disponible</option>
          <option value="false">Non disponible</option>
        </select>
      </div>

      {/* Skills Filter */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-2">Compétences</h4>
        <div className="flex flex-wrap gap-2">
          {popularSkills.length > 0 ? (
            popularSkills.map((s, index) => (
              <button
                key={index}
                type="button"
                onClick={() => handleSkillToggle(s.skill)}
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  selectedSkills.includes(s.skill)
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {s.skill} ({s.count})
              </button>
            ))
          ) : (
            <p className="text-xs text-gray-500">Aucune compétence populaire.</p>
          )}
        </div>
        {/* Potentially add an input for custom skills if needed */}
      </div>

      {/* Action Buttons */}
      <div className="pt-4 border-t border-gray-200 space-y-3">
        <button
          type="button"
          onClick={applyFilters}
          className="w-full px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
        >
          Appliquer les filtres
        </button>
        <button
          type="button"
          onClick={handleResetFilters}
          className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          Réinitialiser les filtres
        </button>
      </div>
    </div>
  );
}
