'use client';

import { useState } from 'react';
import { Transaction } from '../../types';
import { Download, Filter, Search, Calendar, CreditCard, Smartphone, Banknote, CheckCircle, XCircle, Clock } from 'lucide-react';

interface TransactionHistoryProps {
  transactions: Transaction[];
  title?: string;
  showFilters?: boolean;
  showStats?: boolean;
}

export default function TransactionHistory({
  transactions,
  title = "Historique des Transactions",
  showFilters = true,
  showStats = true,
}: TransactionHistoryProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'failed': return <XCircle className="w-5 h-5 text-red-500" />;
      case 'processing': return <Clock className="w-5 h-5 text-blue-500" />;
      default: return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getMethodIcon = (type: string) => {
    switch (type) {
      case 'bank_transfer': return <Banknote className="w-5 h-5 text-blue-500" />;
      case 'mobile_money': return <Smartphone className="w-5 h-5 text-purple-500" />;
      case 'credit_card': return <CreditCard className="w-5 h-5 text-green-500" />;
      default: return <CreditCard className="w-5 h-5 text-gray-500" />;
    }
  };

  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch = 
      transaction.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.transactionDate.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || transaction.status === statusFilter;
    
    const matchesDate = 
      (!dateRange.start || transaction.transactionDate >= dateRange.start) &&
      (!dateRange.end || transaction.transactionDate <= dateRange.end);
    
    return matchesSearch && matchesStatus && matchesDate;
  });

  const stats = {
    total: transactions.reduce((sum, t) => sum + t.amount, 0),
    completed: transactions.filter(t => t.status === 'completed').reduce((sum, t) => sum + t.amount, 0),
    failed: transactions.filter(t => t.status === 'failed').length,
    pending: transactions.filter(t => t.status === 'pending').length,
  };

  const currency = transactions[0]?.currency || 'XOF';

  const exportCsv = () => {
    const rows = [
      ['Date', 'Description', 'Référence', 'Montant', 'Devise', 'Statut'],
      ...filteredTransactions.map((transaction) => [
        new Date(transaction.transactionDate).toLocaleDateString('fr-FR'),
        transaction.description,
        transaction.reference,
        String(transaction.amount),
        transaction.currency,
        transaction.status,
      ]),
    ];
    const csv = rows
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
          <button
            onClick={exportCsv}
            disabled={filteredTransactions.length === 0}
            className="flex items-center text-blue-600 hover:text-blue-800 disabled:opacity-50"
          >
            <Download className="w-5 h-5 mr-2" />
            Exporter
          </button>
        </div>

        {/* Stats */}
        {showStats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-green-50 p-3 rounded-lg">
              <div className="text-sm text-green-600">Total collecté</div>
              <div className="text-xl font-bold text-gray-900">
                {stats.total.toLocaleString()} {currency}
              </div>
            </div>
            <div className="bg-blue-50 p-3 rounded-lg">
              <div className="text-sm text-blue-600">Réussis</div>
              <div className="text-xl font-bold text-gray-900">
                {stats.completed.toLocaleString()} {currency}
              </div>
            </div>
            <div className="bg-red-50 p-3 rounded-lg">
              <div className="text-sm text-red-600">Échoués</div>
              <div className="text-xl font-bold text-gray-900">
                {stats.failed}
              </div>
            </div>
            <div className="bg-yellow-50 p-3 rounded-lg">
              <div className="text-sm text-yellow-600">En attente</div>
              <div className="text-xl font-bold text-gray-900">
                {stats.pending}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Filtres */}
      {showFilters && (
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            {/* Barre de recherche */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Rechercher une transaction..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>
            </div>

            {/* Filtre par statut */}
            <div className="flex items-center space-x-2">
              <Filter className="w-5 h-5 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg"
              >
                <option value="all">Tous les statuts</option>
                <option value="completed">Réussis</option>
                <option value="failed">Échoués</option>
                <option value="pending">En attente</option>
                <option value="processing">En traitement</option>
              </select>
            </div>

            {/* Filtre par date */}
            <div className="flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-gray-400" />
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-lg"
              />
              <span>à</span>
              <input
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
          </div>
        </div>
      )}

      {/* Liste des transactions */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-3">
          {filteredTransactions.map((transaction) => (
            <div
              key={transaction.id}
              className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    {getStatusIcon(transaction.status)}
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">{transaction.description}</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      Réf: {transaction.reference}
                      {transaction.invoiceNumber && ` • Facture: ${transaction.invoiceNumber}`}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-gray-900">
                    {transaction.amount.toLocaleString()} {transaction.currency}
                  </div>
                  <div className="text-sm text-gray-600">
                    Net: {transaction.netAmount.toLocaleString()} {transaction.currency}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm text-gray-600">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center">
                    {getMethodIcon(transaction.paymentMethod.type)}
                    <span className="ml-2">
                      {transaction.paymentMethod.type === 'bank_transfer' && 'Virement bancaire'}
                      {transaction.paymentMethod.type === 'mobile_money' && 'Mobile Money'}
                      {transaction.paymentMethod.type === 'credit_card' && 'Carte de crédit'}
                      {transaction.paymentMethod.operator && ` • ${transaction.paymentMethod.operator}`}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    {new Date(transaction.transactionDate).toLocaleDateString('fr-FR')}
                    <span className="mx-1">•</span>
                    {new Date(transaction.transactionDate).toLocaleTimeString('fr-FR', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  {transaction.receiptUrl && (
                    <a
                      href={transaction.receiptUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800"
                    >
                      Voir le reçu
                    </a>
                  )}
                  <button className="text-gray-400 hover:text-gray-600">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Frais détaillés */}
              <div className="mt-3 pt-3 border-t border-gray-100">
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <div>Frais plateforme: {transaction.fees.platform.toLocaleString()} {transaction.currency}</div>
                  <div>Frais opérateur: {transaction.fees.provider.toLocaleString()} {transaction.currency}</div>
                  <div>Taxes: {transaction.fees.tax.toLocaleString()} {transaction.currency}</div>
                  <div className="font-medium">
                    Total frais: {(transaction.fees.platform + transaction.fees.provider + transaction.fees.tax).toLocaleString()} {transaction.currency}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredTransactions.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Aucune transaction trouvée
            </h3>
            <p className="text-gray-600">
              Aucune transaction ne correspond à vos critères de recherche
            </p>
          </div>
        )}
      </div>

      {/* Résumé */}
      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between text-sm">
          <div className="text-gray-600">
            {filteredTransactions.length} transaction(s) trouvée(s)
          </div>
          <div className="font-medium">
            Total: {filteredTransactions.reduce((sum, t) => sum + t.amount, 0).toLocaleString()} FCFA
          </div>
        </div>
      </div>
    </div>
  );
}
