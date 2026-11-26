'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ChartBarIcon,
  UserGroupIcon,
  CurrencyEuroIcon,
  WrenchScrewdriverIcon,
  ArrowTrendingUpIcon,
} from '@heroicons/react/24/outline';

interface GlobalStats {
  totalEvents: number;
  activeRecruitments: number;
  totalRequests: number;
  acceptanceRate: number;
  totalBudget: number;
  topNeededRoles: Array<{ role: string; count: number }>;
  monthlyGrowth: number;
}

export default function GlobalDashboard() {
  const [stats, setStats] = useState<GlobalStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('month');

  useEffect(() => {
    fetchStats();
  }, [timeRange]);

  const fetchStats = async () => {
    try {
      const response = await fetch(`/api/recruitment/dashboard?range=${timeRange}`);
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-64 bg-gray-200 rounded-xl"></div>
          <div className="h-64 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-6">
      {/* En-tête avec sélecteur de période */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Tableau de bord global</h2>
          <p className="text-gray-600 mt-1">Vue d'overview de vos activités de recrutement</p>
        </div>
        <div className="flex gap-2">
          {['week', 'month', 'quarter', 'year'].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                timeRange === range
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              {range === 'week' ? 'Semaine' :
               range === 'month' ? 'Mois' :
               range === 'quarter' ? 'Trimestre' : 'Année'}
            </button>
          ))}
        </div>
      </div>

      {/* Stats principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Événements actifs</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {stats.totalEvents}
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <ChartBarIcon className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-center text-sm">
              <ArrowTrendingUpIcon className="w-4 h-4 text-green-500 mr-1" />
              <span className="text-green-600 font-medium">{stats.monthlyGrowth}%</span>
              <span className="text-gray-500 ml-2">vs période précédente</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Recrutements actifs</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {stats.activeRecruitments}
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <UserGroupIcon className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-4">
            <Link
              href="/recruitment/campaigns"
              className="text-sm text-purple-600 hover:text-purple-800 font-medium"
            >
              Voir tous les recrutements →
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Demandes envoyées</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {stats.totalRequests}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <CurrencyEuroIcon className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-sm">
              <span className="text-gray-500">Taux d'acceptation: </span>
              <span className="font-medium text-green-600">{stats.acceptanceRate}%</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Budget total</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {(stats.totalBudget ?? 0).toLocaleString('fr-FR')}€
              </p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <WrenchScrewdriverIcon className="w-6 h-6 text-orange-600" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-sm text-gray-500">
              Réparti sur {stats.totalEvents} événements
            </div>
          </div>
        </div>
      </div>

      {/* Rôles les plus recherchés */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Rôles les plus recherchés
        </h3>
        <div className="space-y-4">
          {stats.topNeededRoles && stats.topNeededRoles.length > 0 ? (
            stats.topNeededRoles.map((item, index) => (
              <div key={item.role} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                    <span className="font-medium text-gray-600">{index + 1}</span>
                  </div>
                  <span className="font-medium text-gray-900">{item.role}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-48 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full"
                      style={{
                        width: `${(item.count / (stats.topNeededRoles[0]?.count || 1)) * 100}%`,
                      }}
                    ></div>
                  </div>
                  <span className="font-medium text-gray-900">{item.count}</span>
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-center">Aucun rôle recherché pour le moment.</p>
          )}
        </div>
      </div>

      {/* Conseils d'optimisation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200 p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-3">
            💡 Optimisez vos recrutements
          </h3>
          <ul className="space-y-2 text-blue-800">
            <li className="flex items-start gap-2">
              <span className="mt-1">•</span>
              <span>Envoyez vos demandes le mardi ou mercredi pour +25% de réponses</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1">•</span>
              <span>Les messages personnalisés ont 3x plus de chances d'être acceptés</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1">•</span>
              <span>Répondez aux candidats dans les 48h pour maintenir leur intérêt</span>
            </li>
          </ul>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl border border-green-200 p-6">
          <h3 className="text-lg font-semibold text-green-900 mb-3">
            🚀 Actions rapides
          </h3>
          <div className="space-y-3">
            <Link
              href="/recruitment/campaigns/new"
              className="block w-full px-4 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors text-center"
            >
              Démarrer un nouveau recrutement
            </Link>
            <Link
              href="/recruitment/campaigns"
              className="block w-full px-4 py-3 bg-white text-green-600 font-medium rounded-lg border border-green-300 hover:bg-green-50 transition-colors text-center"
            >
              Voir mes campagnes
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
