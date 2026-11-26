'use client';

import { useState } from 'react';
import { UserPaymentItem } from '../../types';
import { 
  Calendar, 
  Users, 
  MapPin, 
  DollarSign, 
  ChevronDown, 
  ChevronUp,
  CheckCircle,
  Clock,
  CreditCard,
  Smartphone,
  Banknote,
  AlertCircle
} from 'lucide-react';

interface PaymentCardsProps {
  payment: UserPaymentItem;
  isSelected: boolean;
  onSelect: () => void;
  onPay: (paymentId: string, amount: number, methodType: string) => Promise<boolean>;
}

const paymentMethodIcons = {
  'bank_transfer': Banknote,
  'mobile_money': Smartphone,
  'credit_card': CreditCard,
  'debit_card': CreditCard,
  'cash': DollarSign,
  'crypto': CreditCard,
};

export default function PaymentCards({
  payment,
  isSelected,
  onSelect,
  onPay,
}: PaymentCardsProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<string>('');
  const [paymentAmount, setPaymentAmount] = useState(payment.amount);
  const [isPaying, setIsPaying] = useState(false);

  const getStatusConfig = () => {
    switch (payment.status) {
      case 'pending':
        return { color: 'bg-yellow-100 text-yellow-800', icon: Clock, label: 'En attente' };
      case 'partial':
        return { color: 'bg-blue-100 text-blue-800', icon: AlertCircle, label: 'Partiel' };
      case 'completed':
        return { color: 'bg-green-100 text-green-800', icon: CheckCircle, label: 'Payé' };
      default:
        return { color: 'bg-gray-100 text-gray-800', icon: Clock, label: 'En attente' };
    }
  };

  const getTypeConfig = () => {
    switch (payment.type) {
      case 'event':
        return { color: 'bg-purple-100 text-purple-800', label: 'Événement' };
      case 'training':
        return { color: 'bg-blue-100 text-blue-800', label: 'Formation' };
      case 'workshop':
        return { color: 'bg-green-100 text-green-800', label: 'Atelier' };
      case 'subscription':
        return { color: 'bg-orange-100 text-orange-800', label: 'Abonnement' };
      default:
        return { color: 'bg-gray-100 text-gray-800', label: 'Autre' };
    }
  };

  const statusConfig = getStatusConfig();
  const typeConfig = getTypeConfig();
  const StatusIcon = statusConfig.icon;

  const handlePayment = async () => {
    if (!selectedMethod || isPaying) return;
    setIsPaying(true);
    try {
      const success = await onPay(payment.id, paymentAmount, selectedMethod);
      if (success) {
        setShowPaymentModal(false);
        setIsExpanded(false);
      }
    } finally {
      setIsPaying(false);
    }
  };

  return (
    <>
      <div className={`bg-white rounded-xl shadow-sm border transition-all ${
        isSelected 
          ? 'border-blue-500 ring-2 ring-blue-100' 
          : 'border-gray-200 hover:border-gray-300'
      }`}>
        {/* Header de la carte */}
        <div className="p-6">
          <div className="flex items-start justify-between">
            {/* Checkbox et info principale */}
            <div className="flex items-start">
              <button
                onClick={onSelect}
                className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center mr-4 mt-1 ${
                  isSelected
                    ? 'bg-blue-600 border-blue-600'
                    : 'border-gray-300 hover:border-blue-400'
                }`}
              >
                {isSelected && (
                  <CheckCircle className="w-4 h-4 text-white" />
                )}
              </button>

              <div>
                <div className="flex items-center flex-wrap gap-2 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {payment.itemName}
                  </h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${typeConfig.color}`}>
                    {typeConfig.label}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusConfig.color}`}>
                    <StatusIcon className="w-3 h-3 inline mr-1" />
                    {statusConfig.label}
                  </span>
                </div>

                <p className="text-gray-600 mb-3">{payment.description}</p>

                {/* Métadonnées */}
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                  {payment.organizer && (
                    <div className="flex items-center">
                      <Users className="w-4 h-4 mr-2" />
                      {payment.organizer}
                    </div>
                  )}
                  {payment.eventDate && (
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-2" />
                      {new Date(payment.eventDate).toLocaleDateString('fr-FR')}
                    </div>
                  )}
                  {payment.location && (
                    <div className="flex items-center">
                      <MapPin className="w-4 h-4 mr-2" />
                      {payment.location}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Montant et actions */}
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900 mb-2">
                {payment.amount.toLocaleString()} {payment.currency}
              </div>
              {payment.installments > 1 && (
                <div className="text-sm text-gray-600 mb-3">
                  {payment.paidInstallments || 0}/{payment.installments} versements
                </div>
              )}
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowPaymentModal(true)}
                  className="px-4 py-2 bg-gradient-to-r from-green-600 to-teal-600 text-white rounded-lg hover:opacity-90"
                >
                  Payer maintenant
                </button>
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="p-2 text-gray-400 hover:text-gray-600"
                >
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5" />
                  ) : (
                    <ChevronDown className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Contenu détaillé (expandable) */}
        {isExpanded && (
          <div className="border-t border-gray-200 p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Détails du paiement */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Détails du paiement</h4>
                <div className="space-y-3">
                  {payment.originalAmount && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Prix original</span>
                      <span className="font-medium">{payment.originalAmount.toLocaleString()} {payment.currency}</span>
                    </div>
                  )}
                  {payment.discount && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Remise</span>
                      <span className="font-medium text-green-600">-{payment.discount}%</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Montant à payer</span>
                    <span className="font-bold">{payment.amount.toLocaleString()} {payment.currency}</span>
                  </div>
                  {payment.frequency !== 'one_time' && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Fréquence</span>
                      <span className="font-medium">
                        {payment.frequency === 'monthly' && 'Mensuel'}
                        {payment.frequency === 'quarterly' && 'Trimestriel'}
                        {payment.frequency === 'yearly' && 'Annuel'}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Prochaine échéance</span>
                    <span className="font-medium">
                      {new Date(payment.nextDueDate).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Moyens de paiement acceptés */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Moyens de paiement acceptés</h4>
                <div className="grid grid-cols-2 gap-3">
                  {payment.allowedMethods.map((method, index) => {
                    const Icon = paymentMethodIcons[method] || DollarSign;
                    return (
                      <div
                        key={index}
                        className="flex items-center p-3 border border-gray-200 rounded-lg"
                      >
                        <Icon className="w-5 h-5 text-gray-600 mr-3" />
                        <span className="text-sm text-gray-700">
                          {method === 'bank_transfer' && 'Virement bancaire'}
                          {method === 'mobile_money' && 'Mobile Money'}
                          {method === 'credit_card' && 'Carte de crédit'}
                          {method === 'debit_card' && 'Carte de débit'}
                          {method === 'cash' && 'Espèces'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Tags */}
              {payment.tags && payment.tags.length > 0 && (
                <div className="md:col-span-2">
                  <h4 className="font-medium text-gray-900 mb-2">Tags</h4>
                  <div className="flex flex-wrap gap-2">
                    {payment.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modal de paiement */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Effectuer le paiement</h3>
            <p className="text-gray-600 mb-6">{payment.itemName}</p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Montant à payer
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(Number(e.target.value))}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg"
                    min="0"
                    max={payment.amount}
                  />
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
                </div>
                {payment.installments > 1 && (
                  <p className="text-sm text-gray-500 mt-2">
                    Versement {payment.paidInstallments + 1}/{payment.installments}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Moyen de paiement
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {payment.allowedMethods.map((method, index) => {
                    const Icon = paymentMethodIcons[method] || DollarSign;
                    return (
                      <button
                        key={index}
                        onClick={() => setSelectedMethod(method)}
                        className={`flex flex-col items-center p-4 border rounded-lg ${
                          selectedMethod === method
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200'
                        }`}
                      >
                        <Icon className="w-8 h-8 text-gray-600 mb-2" />
                        <span className="text-sm">
                          {method === 'bank_transfer' && 'Virement'}
                          {method === 'mobile_money' && 'Mobile Money'}
                          {method === 'credit_card' && 'Carte crédit'}
                          {method === 'debit_card' && 'Carte débit'}
                          {method === 'cash' && 'Espèces'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <div className="flex justify-between mb-4">
                  <span className="text-gray-600">Montant</span>
                  <span className="font-bold">{paymentAmount.toLocaleString()} FCFA</span>
                </div>
                <div className="flex justify-between mb-4">
                  <span className="text-gray-600">Frais (1.5%)</span>
                  <span className="text-gray-600">{(paymentAmount * 0.015).toLocaleString()} FCFA</span>
                </div>
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>{(paymentAmount + paymentAmount * 0.015).toLocaleString()} FCFA</span>
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Annuler
                </button>
                <button
                  onClick={handlePayment}
                  disabled={!selectedMethod || paymentAmount <= 0 || isPaying}
                  className="px-4 py-2 bg-gradient-to-r from-green-600 to-teal-600 text-white rounded-lg hover:opacity-90 disabled:opacity-50"
                >
                  {isPaying ? 'Traitement...' : 'Payer maintenant'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
