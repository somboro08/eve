'use client';

import { useState } from 'react';
import { Smartphone, Phone, DollarSign, User, Plus, Trash2 } from 'lucide-react';

interface MobileMoneyAccount {
  id: string;
  operator: 'MTN MOMO' | 'MOOV Money' | 'Celtis Cash' | 'Orange Money' | 'Wave';
  accountName: string;
  phoneNumber: string;
  isDefault: boolean;
  dailyLimit?: number;
  transactionLimit?: number;
}

interface MobileMoneyFormProps {
  selectedOperator: string;
  onOperatorChange: (operator: string) => void;
}

const operators = [
  { id: 'mtn', name: 'MTN MOMO', color: 'bg-yellow-100 text-yellow-800', icon: '📱' },
  { id: 'moov', name: 'MOOV Money', color: 'bg-red-100 text-red-800', icon: '🔴' },
  { id: 'celtis', name: 'Celtis Cash', color: 'bg-blue-100 text-blue-800', icon: '💠' },
  { id: 'orange', name: 'Orange Money', color: 'bg-orange-100 text-orange-800', icon: '🍊' },
  { id: 'wave', name: 'Wave', color: 'bg-green-100 text-green-800', icon: '🌊' },
];

export default function MobileMoneyForm({ selectedOperator, onOperatorChange }: MobileMoneyFormProps) {
  const [accounts, setAccounts] = useState<MobileMoneyAccount[]>([
    {
      id: '1',
      operator: 'MTN MOMO',
      accountName: 'Tech Solutions',
      phoneNumber: '+2250700000001',
      isDefault: true,
      dailyLimit: 500000,
      transactionLimit: 100000,
    },
    {
      id: '2',
      operator: 'MOOV Money',
      accountName: 'John Doe',
      phoneNumber: '+2250100000002',
      isDefault: false,
      dailyLimit: 300000,
      transactionLimit: 50000,
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [newAccount, setNewAccount] = useState<Partial<MobileMoneyAccount>>({
    operator: 'MTN MOMO',
    accountName: '',
    phoneNumber: '',
    isDefault: false,
    dailyLimit: 100000,
    transactionLimit: 25000,
  });

  const handleAddAccount = () => {
    if (!newAccount.accountName || !newAccount.phoneNumber) {
      alert('Veuillez remplir tous les champs');
      return;
    }

    const account: MobileMoneyAccount = {
      id: Date.now().toString(),
      operator: newAccount.operator || 'MTN MOMO',
      accountName: newAccount.accountName,
      phoneNumber: newAccount.phoneNumber,
      isDefault: newAccount.isDefault || accounts.length === 0,
      dailyLimit: newAccount.dailyLimit,
      transactionLimit: newAccount.transactionLimit,
    };

    if (account.isDefault) {
      setAccounts(prev => prev.map(acc => ({ ...acc, isDefault: false })));
    }

    setAccounts([...accounts, account]);
    setNewAccount({
      operator: 'MTN MOMO',
      accountName: '',
      phoneNumber: '',
      isDefault: false,
    });
    setShowForm(false);
  };

  const handleSetDefault = (accountId: string) => {
    setAccounts(prev =>
      prev.map(acc => ({
        ...acc,
        isDefault: acc.id === accountId,
      }))
    );
  };

  const handleDeleteAccount = (accountId: string) => {
    if (accounts.length <= 1) {
      alert('Vous devez avoir au moins un compte');
      return;
    }

    const accountToDelete = accounts.find(acc => acc.id === accountId);
    if (accountToDelete?.isDefault) {
      alert('Vous ne pouvez pas supprimer le compte par défaut');
      return;
    }

    setAccounts(prev => prev.filter(acc => acc.id !== accountId));
  };

  const filteredAccounts = accounts.filter(acc => 
    selectedOperator === 'all' || acc.operator === selectedOperator
  );

  return (
    <div className="space-y-4">
      {/* Sélecteur d'opérateur */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-900 mb-3">Sélectionnez l'opérateur principal</h4>
        <div className="flex space-x-3">
          {operators.map((operator) => (
            <button
              key={operator.id}
              onClick={() => onOperatorChange(operator.name)}
              className={`flex flex-col items-center p-3 border rounded-lg flex-1 transition-all ${
                selectedOperator === operator.name
                  ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-100'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <span className="text-2xl mb-2">{operator.icon}</span>
              <span className={`text-sm font-medium ${operator.color.split(' ')[1]}`}>
                {operator.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Comptes configurés */}
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-medium text-gray-900">Comptes Mobile Money</h4>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center text-blue-600 hover:text-blue-800"
        >
          <Plus className="w-5 h-5 mr-1" />
          Ajouter un compte
        </button>
      </div>

      {/* Liste des comptes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredAccounts.map((account) => (
          <div
            key={account.id}
            className={`border rounded-lg p-4 ${
              account.isDefault
                ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-100'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start">
                <div className="p-2 bg-purple-100 rounded-lg mr-4">
                  <Smartphone className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <div className="flex items-center">
                    <h5 className="font-medium text-gray-900">{account.operator}</h5>
                    {account.isDefault && (
                      <span className="ml-2 px-2 py-0.5 bg-blue-100 text-blue-800 text-xs rounded-full">
                        Par défaut
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-gray-600 mt-2 space-y-1">
                    <div className="flex items-center">
                      <User className="w-4 h-4 mr-2" />
                      {account.accountName}
                    </div>
                    <div className="flex items-center">
                      <Phone className="w-4 h-4 mr-2" />
                      {account.phoneNumber}
                    </div>
                    <div className="flex items-center">
                      <DollarSign className="w-4 h-4 mr-2" />
                      <span className="font-medium">{account.transactionLimit?.toLocaleString()} FCFA</span>
                      <span className="mx-2">/</span>
                      <span>{account.dailyLimit?.toLocaleString()} FCFA par jour</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col space-y-2">
                {!account.isDefault && (
                  <button
                    onClick={() => handleSetDefault(account.id)}
                    className="text-sm text-blue-600 hover:text-blue-800 text-right"
                  >
                    Définir par défaut
                  </button>
                )}
                <button
                  onClick={() => handleDeleteAccount(account.id)}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Formulaire d'ajout */}
      {showForm && (
        <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
          <h5 className="font-medium text-gray-900 mb-4">Nouveau Compte Mobile Money</h5>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Opérateur
              </label>
              <div className="grid grid-cols-3 gap-2">
                {operators.map((operator) => (
                  <button
                    key={operator.id}
                    type="button"
                    onClick={() => setNewAccount({ ...newAccount, operator: operator.name as any })}
                    className={`p-3 border rounded-lg text-center ${
                      newAccount.operator === operator.name
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-300'
                    }`}
                  >
                    <span className="block text-lg mb-1">{operator.icon}</span>
                    <span className="text-xs">{operator.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nom du compte *
              </label>
              <input
                type="text"
                value={newAccount.accountName}
                onChange={(e) => setNewAccount({ ...newAccount, accountName: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                placeholder="Ex: Entreprise XYZ"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Numéro de téléphone *
              </label>
              <input
                type="tel"
                value={newAccount.phoneNumber}
                onChange={(e) => setNewAccount({ ...newAccount, phoneNumber: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                placeholder="+225XXXXXXXXX"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Limite par transaction (FCFA)
              </label>
              <input
                type="number"
                value={newAccount.transactionLimit}
                onChange={(e) => setNewAccount({ ...newAccount, transactionLimit: Number(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                min="0"
                step="1000"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Limite quotidienne (FCFA)
              </label>
              <input
                type="number"
                value={newAccount.dailyLimit}
                onChange={(e) => setNewAccount({ ...newAccount, dailyLimit: Number(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                min="0"
                step="1000"
              />
            </div>

            <div className="col-span-2 flex items-center">
              <input
                type="checkbox"
                id="defaultMobileAccount"
                checked={newAccount.isDefault}
                onChange={(e) => setNewAccount({ ...newAccount, isDefault: e.target.checked })}
                className="mr-2"
              />
              <label htmlFor="defaultMobileAccount" className="text-sm text-gray-700">
                Définir comme compte par défaut pour {newAccount.operator}
              </label>
            </div>
          </div>

          <div className="flex justify-end space-x-3 mt-4">
            <button
              onClick={() => setShowForm(false)}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Annuler
            </button>
            <button
              onClick={handleAddAccount}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
              Ajouter le compte
            </button>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-6 p-4 bg-purple-50 border border-purple-200 rounded-lg">
        <h5 className="font-medium text-purple-800 mb-2">Instructions pour les participants:</h5>
        <ul className="text-sm text-purple-700 space-y-1 list-disc list-inside">
          <li>Composez le code USSD de l'opérateur</li>
          <li>Sélectionnez "Envoyer de l'argent"</li>
          <li>Entrez le numéro: <strong>{accounts.find(a => a.isDefault)?.phoneNumber || 'XXXXXX'}</strong></li>
          <li>Utilisez votre nom comme référence</li>
          <li>Le paiement est instantané</li>
        </ul>
      </div>
    </div>
  );
}
