'use client';

import { useState } from 'react';
import PaymentCards from './PaymentCards';
import { UserPaymentItem } from '../../types';
import { Filter, Search, Check } from 'lucide-react';

interface UserPaymentDashboardProps {
  payments: UserPaymentItem[];
  selectedPayments: string[];
  onSelectPayment: (paymentId: string) => void;
  onSelectAll: () => void;
  onPaymentSuccess: (paymentId: string) => void;
  onPaymentPartial: (paymentId: string, paidAmount: number) => void;
}

export default function UserPaymentDashboard({
  payments,
  selectedPayments,
  onSelectPayment,
  onSelectAll,
  onPaymentSuccess,
  onPaymentPartial,
}: UserPaymentDashboardProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'all' | 'event' | 'training' | 'workshop'>('all');
  const [showFilters, setShowFilters] = useState(false);

  const filteredPayments = payments.filter(payment => {
    const matchesSearch = 
      payment.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filter === 'all' || payment.type === filter;
    
    return matchesSearch && matchesFilter;
  });

  const categories = [
    { id: 'all', label: 'Tous', count: payments.length },
    { id: 'event', label: 'Événements', count: payments.filter(p => p.type === 'event').length },
    { id: 'training', label: 'Formations', count: payments.filter(p => p.type === 'training').length },
    { id: 'workshop', label: 'Ateliers', count: payments.filter(p => p.type === 'workshop').length },
    { id: 'subscription', label: 'Abonnements', count: payments.filter(p => p.type === 'subscription').length },
  ];

  return (
    <div className="space-y-6">
            {/* Header avec filtres */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Paiements en attente</h2>
                  <p className="text-gray-600 mt-1">
                    {filteredPayments.length} paiement(s) trouvé(s)
                  </p>
                </div>
      
                <div className="flex items-center space-x-3">
                  {/* Sélection multiple */}
                  <div className="flex items-center">
                    <button
                      onClick={onSelectAll}
                      className="flex items-center px-3 py-2 border border-gray-300 rounded-l-lg hover:bg-gray-50"
                    >
                      <Check className="w-4 h-4 mr-2" />
                      Tout sélectionner
                    </button>
                    <div className="px-3 py-2 border border-l-0 border-gray-300 rounded-r-lg bg-gray-50">
                      <span className="text-sm font-medium text-gray-900">
                        {selectedPayments.length} sélectionné(s)
                      </span>
                    </div>
                  </div>
      
                  {/* Barre de recherche */}
                  <div className="relative w-64">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      placeholder="Rechercher un paiement..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
      
                  {/* Filtre */}
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    <Filter className="w-5 h-5 mr-2" />
                    Filtrer
                  </button>
                </div>
              </div>
      
              {/* Filtres détaillés */}
              {showFilters && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <div className="flex flex-wrap gap-2">
                    {categories.map((category) => (
                      <button
                        key={category.id}
                        onClick={() => setFilter(category.id as any)}
                        className={`px-4 py-2 rounded-lg transition-colors ${
                          filter === category.id
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {category.label}
                        <span className="ml-2 bg-white/20 px-2 py-0.5 rounded-full text-sm">
                          {category.count}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
      
            {/* Liste des paiements */}      <div className="space-y-4">
        {filteredPayments.length > 0 ? (
          filteredPayments.map((payment) => (
            <PaymentCards
              key={payment.id}
              payment={payment}
              isSelected={selectedPayments.includes(payment.id)}
              onSelect={() => onSelectPayment(payment.id)}
              onPaymentSuccess={() => onPaymentSuccess(payment.id)}
              onPaymentPartial={(amount) => onPaymentPartial(payment.id, amount)}
            />
          ))
        ) : (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center border border-gray-200">
            <div className="text-gray-400 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Aucun paiement en attente
            </h3>
            <p className="text-gray-600">
              {searchTerm || filter !== 'all' 
                ? 'Aucun paiement ne correspond à vos critères'
                : 'Vous n\'avez aucun paiement en attente pour le moment'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
