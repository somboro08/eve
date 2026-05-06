'use client';

import { useState } from 'react';
import BankPaymentForm from './BankPaymentForm';
import MobileMoneyForm from './MobileMoneyForm';
import { PaymentRequest, PaymentMethod } from '../../types';
import { CreditCard, Smartphone, Banknote, Globe, DollarSign } from 'lucide-react';

interface PaymentConfiguratorProps {
  paymentRequest: PaymentRequest | null;
  globalAmount: number;
  setGlobalAmount: (amount: number) => void;
  globalPaymentMethod: string;
  setGlobalPaymentMethod: (method: string) => void;
  globalOperator: string;
  setGlobalOperator: (operator: string) => void;
  onApplyGlobalAmount: () => void;
  selectedCount: number;
}

const paymentMethods = [
  { id: 'mobile_money', label: 'Mobile Money', icon: Smartphone, color: 'bg-purple-100 text-purple-800' },
  { id: 'bank_transfer', label: 'Virement Bancaire', icon: Banknote, color: 'bg-blue-100 text-blue-800' },
  { id: 'credit_card', label: 'Carte de Crédit', icon: CreditCard, color: 'bg-green-100 text-green-800' },
  { id: 'debit_card', label: 'Carte de Débit', icon: CreditCard, color: 'bg-yellow-100 text-yellow-800' },
  { id: 'crypto', label: 'Cryptomonnaie', icon: Globe, color: 'bg-indigo-100 text-indigo-800' },
];

const mobileMoneyOperators = [
  { id: 'mtn', name: 'MTN MOMO', color: 'bg-yellow-100 text-yellow-800' },
  { id: 'moov', name: 'MOOV Money', color: 'bg-red-100 text-red-800' },
  { id: 'celtis', name: 'Celtis Cash', color: 'bg-blue-100 text-blue-800' },
  { id: 'orange', name: 'Orange Money', color: 'bg-orange-100 text-orange-800' },
  { id: 'wave', name: 'Wave', color: 'bg-green-100 text-green-800' },
];

export default function PaymentConfigurator({
  paymentRequest,
  globalAmount,
  setGlobalAmount,
  globalPaymentMethod,
  setGlobalPaymentMethod,
  globalOperator,
  setGlobalOperator,
  onApplyGlobalAmount,
  selectedCount,
}: PaymentConfiguratorProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [paymentMethodsList, setPaymentMethodsList] = useState<PaymentMethod[]>([]);

  const handleAddPaymentMethod = () => {
    // Logique pour ajouter un nouveau moyen de paiement
    console.log('Ajouter un moyen de paiement');
  };

  const calculateFees = (amount: number, method: string, operator?: string) => {
    let fees = 0;
    
    if (method === 'mobile_money') {
      // Exemple: 1.5% + frais fixes selon opérateur
      fees = amount * 0.015;
      if (operator === 'MTN MOMO') fees += 100;
      else if (operator === 'MOOV Money') fees += 150;
    } else if (method === 'bank_transfer') {
      fees = amount * 0.01; // 1%
    } else if (method === 'credit_card') {
      fees = amount * 0.025 + 200; // 2.5% + 200 FCFA
    }
    
    return Math.round(fees);
  };

  const fees = calculateFees(globalAmount, globalPaymentMethod, globalOperator);
  const netAmount = globalAmount - fees;

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
      {/* Header */}
      <div className="border-b border-gray-200 px-6 py-4">
        <h2 className="text-lg font-semibold text-gray-900">Configuration des Paiements</h2>
        <p className="text-gray-600 mt-1">
          Configurez les paramètres de paiement pour les participants sélectionnés
        </p>
      </div>

      <div className="p-6 space-y-6">
        {/* Montant global */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <DollarSign className="w-6 h-6 text-blue-600 mr-3" />
              <div>
                <h3 className="font-semibold text-gray-900">Montant Global</h3>
                <p className="text-sm text-gray-600">
                  Appliquer un montant unique à tous les participants sélectionnés
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900">
                {globalAmount.toLocaleString()} FCFA
              </div>
              <div className="text-sm text-gray-600">
                Net: {netAmount.toLocaleString()} FCFA (frais: {fees.toLocaleString()} FCFA)
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Montant par participant
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={globalAmount}
                  onChange={(e) => setGlobalAmount(Number(e.target.value))}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  min="0"
                  step="100"
                />
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                  FCFA
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre de participants
              </label>
              <div className="px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg">
                <div className="text-lg font-semibold text-gray-900">{selectedCount}</div>
                <div className="text-sm text-gray-600">sélectionné(s)</div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Total à collecter
              </label>
              <div className="px-4 py-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="text-lg font-semibold text-blue-900">
                  {(globalAmount * selectedCount).toLocaleString()} FCFA
                </div>
                <div className="text-sm text-blue-600">
                  Montant × participants
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              onClick={onApplyGlobalAmount}
              disabled={selectedCount === 0}
              className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Appliquer ce montant aux {selectedCount} participant(s)
            </button>
          </div>
        </div>

        {/* Choix du moyen de paiement */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Moyen de Paiement Principal</h3>
          
          {/* Boutons des méthodes */}
          <div className="grid grid-cols-5 gap-3 mb-6">
            {paymentMethods.map((method) => {
              const Icon = method.icon;
              const isActive = globalPaymentMethod === method.id;
              
              return (
                <button
                  key={method.id}
                  onClick={() => setGlobalPaymentMethod(method.id)}
                  className={`flex flex-col items-center justify-center p-4 border rounded-lg transition-all ${
                    isActive
                      ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-100'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className={`p-3 rounded-full ${method.color} mb-3`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-medium text-gray-900">{method.label}</span>
                </button>
              );
            })}
          </div>

          {/* Formulaire selon la méthode */}
          {globalPaymentMethod === 'bank_transfer' && (
            <BankPaymentForm />
          )}

          {globalPaymentMethod === 'mobile_money' && (
            <MobileMoneyForm
              selectedOperator={globalOperator}
              onOperatorChange={setGlobalOperator}
            />
          )}
        </div>

        {/* Opérateurs Mobile Money */}
        {globalPaymentMethod === 'mobile_money' && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Sélectionnez l'opérateur
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {mobileMoneyOperators.map((operator) => (
                <button
                  key={operator.id}
                  onClick={() => setGlobalOperator(operator.name)}
                  className={`flex items-center justify-center p-4 border rounded-lg transition-all ${
                    globalOperator === operator.name
                      ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-100'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <span className={`px-3 py-1 rounded-full ${operator.color} text-sm font-medium`}>
                    {operator.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Options avancées */}
        <div className="border-t border-gray-200 pt-6">
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center text-blue-600 hover:text-blue-800 font-medium"
          >
            {showAdvanced ? 'Masquer' : 'Afficher'} les options avancées
            <svg
              className={`w-5 h-5 ml-2 transform transition-transform ${
                showAdvanced ? 'rotate-180' : ''
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {showAdvanced && (
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                    <input type="checkbox" className="mr-2" />
                    Autoriser les paiements partiels
                  </label>
                  <p className="text-sm text-gray-500">
                    Les participants peuvent payer en plusieurs fois
                  </p>
                </div>
                <div>
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                    <input type="checkbox" className="mr-2" />
                    Différents moyens par participant
                  </label>
                  <p className="text-sm text-gray-500">
                    Chaque participant peut choisir son moyen de paiement
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date limite de paiement
                </label>
                <input
                  type="date"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message personnalisé
                </label>
                <textarea
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Message à inclure dans la demande de paiement..."
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
