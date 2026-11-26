'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

interface StaffFiltersProps {
  popularSkills: Array<{ skill: string; count: number }>;
  eventId: string;
  currentFilters: { [key: string]: string | string[] | undefined };
}

export default function StaffFilters({
  popularSkills,
  eventId,
  currentFilters,
}: StaffFiltersProps) {
  const router = useRouter();
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  const filterValue = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] ?? '' : value ?? '';

  // États pour les filtres
  const [searchQuery, setSearchQuery] = useState(filterValue(currentFilters.q));
  const [selectedRole, setSelectedRole] = useState(filterValue(currentFilters.role));
  const [minExperience, setMinExperience] = useState(filterValue(currentFilters.minExperience));
  const [maxRate, setMaxRate] = useState(filterValue(currentFilters.maxRate));
  const [selectedSkills, setSelectedSkills] = useState<string[]>(
    currentFilters.skills ? (currentFilters.skills as string).split(',') : []
  );
  const [availableOnly, setAvailableOnly] = useState(
    currentFilters.available === 'true' || currentFilters.available === undefined
  );

  const roles = [
    'Coordinateur',
    'Accueil',
    'Sécurité',
    'Technicien',
    'Photographe',
    'Vidéaste',
    'Speaker',
    'Modérateur',
    'Animateur',
    'Logistique',
  ];

  const experienceLevels = ['0-1 ans', '1-3 ans', '3-5 ans', '5+ ans'];
  const rateRanges = ['20', '30', '40', '50', '75', '100'];

  const applyFilters = () => {
    const params = new URLSearchParams();

    if (searchQuery) params.set('q', searchQuery);
    if (selectedRole) params.set('role', selectedRole);
    if (minExperience) params.set('minExperience', minExperience);
    if (maxRate) params.set('maxRate', maxRate);
    if (selectedSkills.length > 0) params.set('skills', selectedSkills.join(','));
    params.set('available', availableOnly.toString());
    params.delete('page'); // Reset to first page

    router.push(`/events/${eventId}/recruitment/staff?${params.toString()}`);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedRole('');
    setMinExperience('');
    setMaxRate('');
    setSelectedSkills([]);
    setAvailableOnly(true);
    router.push(`/events/${eventId}/recruitment/staff`);
  };

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill)
        ? prev.filter(s => s !== skill)
        : [...prev, skill]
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
          <span className="ml-auto bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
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
              placeholder="Nom, rôle, compétence..."
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        {/* Disponibilité */}
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => setAvailableOnly(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">
              Disponible immédiatement
            </span>
          </label>
        </div>

        {/* Rôle */}
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Rôle recherché
          </label>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Tous les rôles</option>
            {roles.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </div>

        {/* Expérience */}
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Expérience minimum
          </label>
          <select
            value={minExperience}
            onChange={(e) => setMinExperience(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Tous niveaux</option>
            {experienceLevels.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </div>

        {/* Tarif maximum */}
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tarif maximum (€/heure)
          </label>
          <select
            value={maxRate}
            onChange={(e) => setMaxRate(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Aucune limite</option>
            {rateRanges.map((rate) => (
              <option key={rate} value={rate}>
                Jusqu&apos;à {rate}€
              </option>
            ))}
          </select>
        </div>

        {/* Compétences populaires */}
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Compétences populaires
          </label>
          <div className="space-y-2">
            {popularSkills.map((item) => (
              <button
                key={item.skill}
                onClick={() => toggleSkill(item.skill)}
                className={`w-full flex items-center justify-between p-2 rounded-lg transition-colors ${
                  selectedSkills.includes(item.skill)
                    ? 'bg-blue-50 border border-blue-200'
                    : 'hover:bg-gray-50'
                }`}
              >
                <span className="text-sm text-gray-700">{item.skill}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">{item.count}</span>
                  {selectedSkills.includes(item.skill) && (
                    <XMarkIcon className="w-4 h-4 text-blue-600" />
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* Compétences sélectionnées */}
          {selectedSkills.length > 0 && (
            <div className="mt-4 pt-4 border-t">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">
                  Compétences sélectionnées
                </span>
                <button
                  onClick={() => setSelectedSkills([])}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Tout effacer
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedSkills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                  >
                    {skill}
                    <button
                      onClick={() => toggleSkill(skill)}
                      className="ml-1 text-blue-600 hover:text-blue-800"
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
            className="w-full px-4 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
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
