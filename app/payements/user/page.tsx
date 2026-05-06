'use client';

import { useState } from 'react';
import UserPaymentDashboard from './components/UserPaymentDashboard';
import PaymentHistory from './components/PaymentHistory';
import { mockUserPayments, mockUserTransactions } from '../data/payments';
import { UserPaymentItem, Transaction } from '../../types';
import { Menu, Bell, UserCircle, CreditCard, Download } from 'lucide-react';

export default function UserPaymentPage() {
  const [activeTab, setActiveTab] = useState<'pending' | 'history' | 'beneficiaries'>('pending');
  const [payments, setPayments] = useState<UserPaymentItem[]>(mockUserPayments);
  const [selectedPayments, setSelectedPayments] = useState<string[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const pendingPayments = payments.filter(p => p.status === 'pending');
  const completedPayments = payments.filter(p => p.status === 'completed');
  const totalPending = pendingPayments.reduce((sum, p) => sum + p.amount, 0);
  const totalPaid = completedPayments.reduce((sum, p) => sum + p.amount, 0);

  const handlePaymentSuccess = (paymentId: string) => {
    setPayments(prev =>
      prev.map(p =>
        p.id === paymentId
          ? { ...p, status: 'completed', paidInstallments: p.installments }
          : p
      )
    );
  };

  const handlePaymentPartial = (paymentId: string, paidAmount: number) => {
    setPayments(prev =>
      prev.map(p => {
        if (p.id === paymentId) {
          const newPaid = (p.paidInstallments || 0) + 1;
          const newStatus = newPaid >= p.installments ? 'completed' : 'partial';
          return {
            ...p,
            paidInstallments: newPaid,
            status: newStatus,
          };
        }
        return p;
      })
    );
  };

  const handleSelectPayment = (paymentId: string) => {
    setSelectedPayments(prev =>
      prev.includes(paymentId)
        ? prev.filter(id => id !== paymentId)
        : [...prev, paymentId]
    );
  };

  const handleSelectAll = () => {
    setSelectedPayments(pendingPayments.map(p => p.id));
  };

  const handleBulkPay = () => {
    if (selectedPayments.length === 0) {
      alert('Sélectionnez au moins un paiement');
      return;
    }
    console.log('Paiement groupé pour:', selectedPayments);
    // Ouvrir modal de paiement groupé
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center mr-4">
                <span className="text-white font-bold text-xl">EVE</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Portail de Paiement</h1>
                <p className="text-gray-600">Gérez vos paiements et transactions</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <button className="relative p-2 text-gray-600 hover:text-gray-900">
                <Bell className="w-6 h-6" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              
              <div className="relative">
                <button className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100">
                  <UserCircle className="w-8 h-8 text-gray-600" />
                  <div className="text-left">
                    <div className="font-medium text-gray-900">Jean Dupont</div>
                    <div className="text-sm text-gray-600">Utilisateur Premium</div>
                  </div>
                </button>
              </div>

              <button className="p-2 text-gray-600 hover:text-gray-900">
                <Menu className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="border-t border-gray-200">
          <div className="px-6">
            <nav className="flex space-x-8">
              {[
                { id: 'pending', label: 'Paiements en attente', count: pendingPayments.length },
                { id: 'history', label: 'Historique', count: completedPayments.length },
                { id: 'beneficiaries', label: 'Bénéficiaires' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                  {tab.count !== undefined && (
                    <span className="ml-2 py-0.5 px-2 text-xs rounded-full bg-gray-100 text-gray-600">
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistiques rapides */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg mr-4">
                <CreditCard className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <div className="text-sm text-gray-600">Total en attente</div>
                <div className="text-2xl font-bold text-gray-900">
                  {totalPending.toLocaleString()} FCFA
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg mr-4">
                <Download className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <div className="text-sm text-gray-600">Total payé</div>
                <div className="text-2xl font-bold text-gray-900">
                  {totalPaid.toLocaleString()} FCFA
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600">Paiements en cours</div>
                <div className="text-2xl font-bold text-gray-900">{pendingPayments.length}</div>
              </div>
              {selectedPayments.length > 0 && (
                <button
                  onClick={handleBulkPay}
                  className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:opacity-90"
                >
                  Payer {selectedPayments.length} sélectionné(s)
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Contenu principal */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Section principale */}
          <div className="lg:col-span-2">
            {activeTab === 'pending' && (
              <UserPaymentDashboard
                payments={pendingPayments}
                selectedPayments={selectedPayments}
                onSelectPayment={handleSelectPayment}
                onSelectAll={handleSelectAll}
                onPaymentSuccess={handlePaymentSuccess}
                onPaymentPartial={handlePaymentPartial}
              />
            )}

            {activeTab === 'history' && (
              <PaymentHistory transactions={mockUserTransactions} />
            )}

            {activeTab === 'beneficiaries' && (
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Mes Bénéficiaires</h2>
                <div className="text-center py-12">
                  <div className="text-gray-400 mb-4">
                    <UserCircle className="w-16 h-16 mx-auto" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Aucun bénéficiaire
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Ajoutez des bénéficiaires pour payer facilement pour d'autres personnes
                  </p>
                  <button className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:opacity-90">
                    + Ajouter un bénéficiaire
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar droit */}
          <div className="space-y-6">
            {/* Prochains paiements */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h3 className="font-bold text-gray-900 mb-4">Prochains échéances</h3>
              <div className="space-y-4">
                {payments
                  .filter(p => p.nextDueDate && p.status !== 'completed')
                  .slice(0, 3)
                  .map((payment) => (
                    <div key={payment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <div className="font-medium text-gray-900">{payment.itemName}</div>
                        <div className="text-sm text-gray-600">
                          {new Date(payment.nextDueDate).toLocaleDateString('fr-FR')}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-gray-900">
                          {payment.amount.toLocaleString()} FCFA
                        </div>
                        <div className="text-xs text-gray-500">
                          {payment.paidInstallments || 0}/{payment.installments} versements
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Moyens de paiement */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900">Moyens de paiement</h3>
                <button className="text-sm text-blue-600 hover:text-blue-800">
                  + Ajouter
                </button>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div className="flex items-center">
                    <div className="p-2 bg-yellow-100 rounded-lg mr-3">
                      <span className="text-lg">📱</span>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">MTN MOMO</div>
                      <div className="text-sm text-gray-600">+225 07 00 00 00</div>
                    </div>
                  </div>
                  <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                    Par défaut
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div className="flex items-center">
                    <div className="p-2 bg-blue-100 rounded-lg mr-3">
                      <CreditCard className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">Carte Visa</div>
                      <div className="text-sm text-gray-600">**** 4567</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Support */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-6 text-white">
              <h3 className="font-bold mb-2">Besoin d'aide ?</h3>
              <p className="text-blue-100 mb-4">
                Notre équipe est disponible 24/7 pour vous aider avec vos paiements
              </p>
              <button className="w-full px-4 py-2 bg-white text-blue-600 font-medium rounded-lg hover:bg-blue-50">
                Contacter le support
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
