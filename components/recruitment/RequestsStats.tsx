'use client';

import { DocumentTextIcon, CheckCircleIcon, XCircleIcon, ClockIcon } from '@heroicons/react/24/outline';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts';

interface RequestsStatsProps {
  eventId: string;
  stats: Array<{ status: string; type: string; count: number }>;
}

export default function RequestsStats({ eventId, stats }: RequestsStatsProps) {
  const formatStats = () => {
    const dataMap: { [key: string]: { PENDING: number; ACCEPTED: number; REJECTED: number; total: number } } = {
      'STAFF': { PENDING: 0, ACCEPTED: 0, REJECTED: 0, total: 0 },
      'SPONSOR': { PENDING: 0, ACCEPTED: 0, REJECTED: 0, total: 0 },
      'PROVIDER': { PENDING: 0, ACCEPTED: 0, REJECTED: 0, total: 0 },
    };

    stats.forEach(s => {
      if (dataMap[s.type]) {
        dataMap[s.type][s.status as 'PENDING' | 'ACCEPTED' | 'REJECTED'] = Number(s.count);
        dataMap[s.type].total += Number(s.count);
      }
    });

    return [
      { name: 'Staff', ...dataMap.STAFF },
      { name: 'Sponsors', ...dataMap.SPONSOR },
      { name: 'Prestataires', ...dataMap.PROVIDER },
    ];
  };

  const formattedStats = formatStats();
  const totalPending = stats.filter(s => s.status === 'PENDING').reduce((acc, s) => acc + Number(s.count), 0);
  const totalAccepted = stats.filter(s => s.status === 'ACCEPTED').reduce((acc, s) => acc + Number(s.count), 0);
  const totalRejected = stats.filter(s => s.status === 'REJECTED').reduce((acc, s) => acc + Number(s.count), 0);
  const grandTotal = totalPending + totalAccepted + totalRejected;

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6 mb-8">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">
        Statistiques des Demandes
      </h2>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-yellow-50 border border-yellow-100 rounded-lg p-4 flex items-center gap-4">
          <ClockIcon className="w-8 h-8 text-yellow-600 flex-shrink-0" />
          <div>
            <div className="text-2xl font-bold text-yellow-700">{totalPending}</div>
            <div className="text-sm text-yellow-600">Demandes en attente</div>
          </div>
        </div>
        <div className="bg-green-50 border border-green-100 rounded-lg p-4 flex items-center gap-4">
          <CheckCircleIcon className="w-8 h-8 text-green-600 flex-shrink-0" />
          <div>
            <div className="text-2xl font-bold text-green-700">{totalAccepted}</div>
            <div className="text-sm text-green-600">Demandes acceptées</div>
          </div>
        </div>
        <div className="bg-red-50 border border-red-100 rounded-lg p-4 flex items-center gap-4">
          <XCircleIcon className="w-8 h-8 text-red-600 flex-shrink-0" />
          <div>
            <div className="text-2xl font-bold text-red-700">{totalRejected}</div>
            <div className="text-sm text-red-600">Demandes refusées</div>
          </div>
        </div>
      </div>

      {/* Chart */}
      {grandTotal > 0 ? (
        <div className="mt-8">
          <h3 className="font-medium text-gray-900 mb-4">
            Statut des demandes par type
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={formattedStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="PENDING" stackId="a" fill="#FBBF24" name="En attente" /> {/* Yellow */}
                <Bar dataKey="ACCEPTED" stackId="a" fill="#34D399" name="Acceptées" /> {/* Green */}
                <Bar dataKey="REJECTED" stackId="a" fill="#EF4444" name="Refusées" /> {/* Red */}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <div className="text-center py-8">
          <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Aucune demande</h3>
          <p className="mt-1 text-sm text-gray-500">
            Commencez à envoyer des demandes pour voir les statistiques ici.
          </p>
        </div>
      )}
    </div>
  );
}
