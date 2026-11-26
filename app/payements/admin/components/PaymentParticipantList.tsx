'use client';

import { Fragment, useState } from 'react';
import { ParticipantPayment } from '../../types';
import { Check, X, DollarSign, Smartphone, User, Building } from 'lucide-react';

interface PaymentParticipantListProps {
  participants: ParticipantPayment[];
  selectedParticipants: string[];
  onParticipantToggle: (participantId: string) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onAmountChange: (participantId: string, amount: number) => void;
  onOperatorChange: (participantId: string, operator: string) => void;
}

const mobileMoneyOperators = [
  { name: 'MTN MOMO', color: 'bg-yellow-100 text-yellow-800' },
  { name: 'MOOV Money', color: 'bg-red-100 text-red-800' },
  { name: 'Celtis Cash', color: 'bg-blue-100 text-blue-800' },
  { name: 'Orange Money', color: 'bg-orange-100 text-orange-800' },
  { name: 'Wave', color: 'bg-green-100 text-green-800' },
];

const getStatusColor = (status: string) => {
  switch (status) {
    case 'completed': return 'bg-green-100 text-green-800';
    case 'processing': return 'bg-blue-100 text-blue-800';
    case 'failed': return 'bg-red-100 text-red-800';
    case 'pending': return 'bg-yellow-100 text-yellow-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

export default function PaymentParticipantList({
  participants,
  selectedParticipants,
  onParticipantToggle,
  onSelectAll,
  onDeselectAll,
  onAmountChange,
  onOperatorChange,
}: PaymentParticipantListProps) {
  const [expandedParticipant, setExpandedParticipant] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredParticipants = participants.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalSelectedAmount = participants
    .filter(p => selectedParticipants.includes(p.participantId))
    .reduce((sum, p) => sum + p.amount, 0);

  const handleAmountChange = (participantId: string, value: string) => {
    const amount = parseInt(value) || 0;
    onAmountChange(participantId, amount);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
      {/* Header */}
      <div className="border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Participants à payer</h2>
            <p className="text-gray-600 mt-1">
              Configurez les montants et moyens de paiement par participant
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <input
              type="text"
              placeholder="Rechercher un participant..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg w-64"
            />
            <div className="text-right">
              <div className="text-sm text-gray-600">Montant sélectionné</div>
              <div className="text-xl font-bold text-green-600">
                {totalSelectedAmount.toLocaleString()} FCFA
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions globales */}
      <div className="px-6 py-3 bg-gray-50 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={onSelectAll}
              className="flex items-center text-sm text-blue-600 hover:text-blue-800"
            >
              <Check className="w-4 h-4 mr-1" />
              Tout sélectionner
            </button>
            <button
              onClick={onDeselectAll}
              className="flex items-center text-sm text-gray-600 hover:text-gray-800"
            >
              <X className="w-4 h-4 mr-1" />
              Tout désélectionner
            </button>
          </div>
          <div className="text-sm text-gray-600">
            {selectedParticipants.length}/{participants.length} sélectionné(s)
          </div>
        </div>
      </div>

      {/* Liste des participants */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50">
              <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Participant
              </th>
              <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Montant
              </th>
              <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Moyen de paiement
              </th>
              <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Statut
              </th>
              <th className="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredParticipants.map((participant) => {
              const isSelected = selectedParticipants.includes(participant.participantId);
              const isExpanded = expandedParticipant === participant.participantId;

              return (
                <Fragment key={participant.participantId}>
                  <tr
                    key={participant.participantId}
                    className={`hover:bg-gray-50 ${isSelected ? 'bg-blue-50' : ''}`}
                  >
                    {/* Colonne Participant */}
                    <td className="py-4 px-6">
                      <div className="flex items-center">
                        <button
                          onClick={() => onParticipantToggle(participant.participantId)}
                          className={`w-5 h-5 rounded border flex items-center justify-center mr-3 ${
                            isSelected
                              ? 'bg-blue-600 border-blue-600'
                              : 'border-gray-300 hover:border-blue-400'
                          }`}
                        >
                          {isSelected && (
                            <Check className="w-3 h-3 text-white" />
                          )}
                        </button>
                        <div className="flex items-center">
                          <img
                            src={participant.avatar}
                            alt={participant.name}
                            className="w-10 h-10 rounded-full mr-4"
                          />
                          <div>
                            <div className="font-medium text-gray-900">{participant.name}</div>
                            <div className="text-sm text-gray-500">{participant.email}</div>
                            <div className="flex items-center text-xs text-gray-500 mt-1">
                              <Building className="w-3 h-3 mr-1" />
                              {participant.role}
                            </div>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Colonne Montant */}
                    <td className="py-4 px-6">
                      <div className="relative">
                        <input
                          type="number"
                          value={participant.amount}
                          onChange={(e) => handleAmountChange(participant.participantId, e.target.value)}
                          className="w-32 pl-8 pr-3 py-2 border border-gray-300 rounded-lg"
                          min="0"
                        />
                        <DollarSign className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        Net: {participant.netAmount.toLocaleString()} FCFA
                      </div>
                    </td>

                    {/* Colonne Moyen de paiement */}
                    <td className="py-4 px-6">
                      <div className="space-y-2">
                        <select
                          value={participant.operator || ''}
                          onChange={(e) => onOperatorChange(participant.participantId, e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        >
                          <option value="">Sélectionnez un opérateur</option>
                          {mobileMoneyOperators.map((operator) => (
                            <option key={operator.name} value={operator.name}>
                              {operator.name}
                            </option>
                          ))}
                        </select>
                        {participant.operator && (
                          <span className={`text-xs px-2 py-1 rounded-full ${mobileMoneyOperators.find(o => o.name === participant.operator)?.color}`}>
                            {participant.operator}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Colonne Statut */}
                    <td className="py-4 px-6">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(participant.status)}`}>
                        {participant.status === 'completed' && 'Payé'}
                        {participant.status === 'processing' && 'En traitement'}
                        {participant.status === 'failed' && 'Échoué'}
                        {participant.status === 'pending' && 'En attente'}
                        {participant.status === 'partially_paid' && 'Partiellement payé'}
                      </span>
                      {participant.paidAt && (
                        <div className="text-xs text-gray-500 mt-1">
                          {new Date(participant.paidAt).toLocaleDateString('fr-FR')}
                        </div>
                      )}
                    </td>

                    {/* Colonne Actions */}
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setExpandedParticipant(
                            isExpanded ? null : participant.participantId
                          )}
                          className="text-blue-600 hover:text-blue-800 text-sm"
                        >
                          {isExpanded ? 'Réduire' : 'Détails'}
                        </button>
                        <button className="text-gray-400 hover:text-gray-600">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>

                  {/* Ligne détaillée */}
                  {isExpanded && (
                    <tr className="bg-blue-50">
                      <td colSpan={5} className="px-6 py-4">
                        <div className="grid grid-cols-4 gap-6">
                          <div>
                            <h4 className="text-sm font-medium text-gray-900 mb-2">Détails du paiement</h4>
                            <div className="space-y-1 text-sm">
                              <div className="flex justify-between">
                                <span className="text-gray-600">Montant:</span>
                                <span className="font-medium">{participant.amount.toLocaleString()} {participant.currency}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Frais:</span>
                                <span className="text-red-600">{participant.fees.total.toLocaleString()} {participant.currency}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Net à recevoir:</span>
                                <span className="font-bold text-green-600">{participant.netAmount.toLocaleString()} {participant.currency}</span>
                              </div>
                            </div>
                          </div>

                          <div>
                            <h4 className="text-sm font-medium text-gray-900 mb-2">Informations</h4>
                            <div className="space-y-1 text-sm">
                              <div className="flex items-center">
                                <User className="w-4 h-4 text-gray-400 mr-2" />
                                <span>{participant.name}</span>
                              </div>
                              {participant.phoneNumber && (
                                <div className="flex items-center">
                                  <Smartphone className="w-4 h-4 text-gray-400 mr-2" />
                                  <span>{participant.phoneNumber}</span>
                                </div>
                              )}
                              <div className="text-gray-600">
                                Échéance: {new Date(participant.dueDate).toLocaleDateString('fr-FR')}
                              </div>
                            </div>
                          </div>

                          <div>
                            <h4 className="text-sm font-medium text-gray-900 mb-2">Suivi</h4>
                            <div className="space-y-2">
                              {participant.transactionId && (
                                <div className="text-sm">
                                  <div className="text-gray-600">Transaction ID:</div>
                                  <div className="font-mono text-xs">{participant.transactionId}</div>
                                </div>
                              )}
                              <button className="text-sm text-blue-600 hover:text-blue-800">
                                Envoyer un rappel
                              </button>
                            </div>
                          </div>

                          <div>
                            <h4 className="text-sm font-medium text-gray-900 mb-2">Actions rapides</h4>
                            <div className="space-y-2">
                              <button className="w-full px-3 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700">
                                Marquer comme payé
                              </button>
                              <button className="w-full px-3 py-2 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50">
                                Modifier
                              </button>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="border-t border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Montant total: {participants.reduce((sum, p) => sum + p.amount, 0).toLocaleString()} FCFA
          </div>
          <div className="text-sm text-gray-600">
            {filteredParticipants.length} participant(s) trouvé(s)
          </div>
        </div>
      </div>
    </div>
  );
}
