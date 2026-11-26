'use client';

import { useState } from 'react';
import { Transaction } from '../../types';
import { Download, Filter, CheckCircle, XCircle, Clock, Receipt } from 'lucide-react';

interface PaymentHistoryProps {
  transactions: Transaction[];
}

export default function PaymentHistory({ transactions }: PaymentHistoryProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<'all' | 'month' | 'quarter' | 'year'>('all');
  const [expandedTransaction, setExpandedTransaction] = useState<string | null>(null);

  const periods = [
    { id: 'all', label: 'Tout le temps' },
    { id: 'year', label: 'Cette année' },
    { id: 'quarter', label: 'Ce trimestre' },
    { id: 'month', label: 'Ce mois' },
  ];

  const filteredTransactions = transactions.filter(transaction => {
    const transactionDate = new Date(transaction.transactionDate);
    const now = new Date();

    switch (selectedPeriod) {
      case 'month':
        return transactionDate.getMonth() === now.getMonth() && 
               transactionDate.getFullYear() === now.getFullYear();
      case 'quarter':
        const quarter = Math.floor(now.getMonth() / 3);
        return Math.floor(transactionDate.getMonth() / 3) === quarter && 
               transactionDate.getFullYear() === now.getFullYear();
      case 'year':
        return transactionDate.getFullYear() === now.getFullYear();
      default:
        return true;
    }
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'failed': return <XCircle className="w-5 h-5 text-red-500" />;
      case 'processing': return <Clock className="w-5 h-5 text-blue-500" />;
      default: return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const formatMethod = (method: any) => {
    if (method.type === 'mobile_money' && method.operator) {
      return `${method.operator} (${method.accountNumber})`;
    }
    if (method.type === 'bank_transfer') {
      return `Virement bancaire - ${method.bankDetails?.bankName}`;
    }
    return method.type;
  };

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
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      {/* Header */}
      <div className="border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Historique des paiements</h2>
            <p className="text-gray-600 mt-1">
              Consultez l'historique de toutes vos transactions
            </p>
          </div>
          <button
            onClick={exportCsv}
            disabled={filteredTransactions.length === 0}
            className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            <Download className="w-5 h-5 mr-2" />
            Exporter
          </button>
        </div>

        {/* Filtres par période */}
        <div className="mt-4 flex items-center space-x-4">
          <Filter className="w-5 h-5 text-gray-400" />
          <div className="flex space-x-2">
            {periods.map((period) => (
              <button
                key={period.id}
                onClick={() => setSelectedPeriod(period.id as any)}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  selectedPeriod === period.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {period.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Liste des transactions */}
      <div className="divide-y divide-gray-200">
        {filteredTransactions.length > 0 ? (
          filteredTransactions.map((transaction) => {
            const isExpanded = expandedTransaction === transaction.id;
            
            return (
              <div key={transaction.id} className="px-6 py-4 hover:bg-gray-50">
                {/* Ligne principale */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {getStatusIcon(transaction.status)}
                    <div>
                      <div className="font-medium text-gray-900">{transaction.description}</div>
                      <div className="text-sm text-gray-600">
                        {new Date(transaction.transactionDate).toLocaleDateString('fr-FR')} • 
                        Réf: {transaction.reference}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-6">
                    <div className="text-right">
                      <div className="font-bold text-gray-900">
                        {transaction.amount.toLocaleString()} {transaction.currency}
                      </div>
                      <div className="text-sm text-gray-600">
                        via {formatMethod(transaction.paymentMethod)}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {transaction.receiptUrl && (
                        <a
                          href={transaction.receiptUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 text-blue-600 hover:text-blue-800"
                          title="Télécharger le reçu"
                        >
                          <Receipt className="w-5 h-5" />
                        </a>
                      )}
                      <button
                        onClick={() => setExpandedTransaction(isExpanded ? null : transaction.id)}
                        className="p-2 text-gray-400 hover:text-gray-600"
                      >
                        <svg
                          className={`w-5 h-5 transform transition-transform ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Détails dépliants */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <h4 className="text-sm font-medium text-gray-900 mb-3">Détails du paiement</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Montant brut:</span>
                            <span>{transaction.amount.toLocaleString()} {transaction.currency}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Frais plateforme:</span>
                            <span className="text-red-600">-{transaction.fees.platform.toLocaleString()} {transaction.currency}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Frais opérateur:</span>
                            <span className="text-red-600">-{transaction.fees.provider.toLocaleString()} {transaction.currency}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Taxes:</span>
                            <span className="text-red-600">-{transaction.fees.tax.toLocaleString()} {transaction.currency}</span>
                          </div>
                          <div className="flex justify-between font-medium pt-2 border-t">
                            <span>Montant net:</span>
                            <span className="text-green-600">{transaction.netAmount.toLocaleString()} {transaction.currency}</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h4 className="text-sm font-medium text-gray-900 mb-3">Informations additionnelles</h4>
                        <div className="space-y-2 text-sm">
                          {transaction.beneficiaryId && (
                            <div className="flex justify-between">
                              <span className="text-gray-600">Bénéficiaire:</span>
                              <span>ID: {transaction.beneficiaryId}</span>
                            </div>
                          )}
                          {transaction.paymentRequestId && (
                            <div className="flex justify-between">
                              <span className="text-gray-600">Demande de paiement:</span>
                              <span>ID: {transaction.paymentRequestId}</span>
                            </div>
                          )}
                          {transaction.invoiceNumber && (
                            <div className="flex justify-between">
                              <span className="text-gray-600">Numéro de facture:</span>
                              <span>{transaction.invoiceNumber}</span>
                            </div>
                          )}
                          <div className="flex justify-between">
                            <span className="text-gray-600">Statut:</span>
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              transaction.status === 'completed' ? 'bg-green-100 text-green-800' :
                              transaction.status === 'failed' ? 'bg-red-100 text-red-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {transaction.status === 'completed' ? 'Complété' :
                               transaction.status === 'failed' ? 'Échoué' :
                               'En traitement'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="px-6 py-12 text-center">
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
      <div className="border-t border-gray-200 px-6 py-4 bg-gray-50">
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
