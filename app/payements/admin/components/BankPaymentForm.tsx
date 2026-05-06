'use client';

import { useState } from 'react';
import { Building, User, CreditCard, Plus, Trash2 } from 'lucide-react';

interface BankAccount {
  id: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  iban?: string;
  swiftCode?: string;
  isDefault: boolean;
}

const mockBanks = [
  'Banque Atlantique',
  'Ecobank',
  'NSIA Banque',
  'Société Générale',
  'Banque de \'Habitat',
  'Coris Bank',
  'UBA',
  'Banque Populaire'
];

export default function BankPaymentForm() {
  const [accounts, setAccounts] = useState<BankAccount[]>([
    {
      id: '1',
      bankName: 'Ecobank',
      accountName: 'Tech Solutions Inc.',
      accountNumber: 'CI059123456789',
      iban: 'CI45ECOB12345678901234567',
      swiftCode: 'ECOCICIAB',
      isDefault: true,
    },
    {
      id: '2',
      bankName: 'Banque Atlantique',
      accountName: 'John Doe',
      accountNumber: 'CI021987654321',
      swiftCode: 'ATLACIAB',
      isDefault: false,
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [newAccount, setNewAccount] = useState<Partial<BankAccount>>({
    bankName: '',
    accountName: '',
    accountNumber: '',
    iban: '',
    swiftCode: '',
    isDefault: false,
  });

  const handleAddAccount = () => {
    if (!newAccount.bankName || !newAccount.accountName || !newAccount.accountNumber) {
      alert('Veuillez remplir les champs obligatoires');
      return;
    }

    const account: BankAccount = {
      id: Date.now().toString(),
      bankName: newAccount.bankName,
      accountName: newAccount.accountName,
      accountNumber: newAccount.accountNumber,
      iban: newAccount.iban,
      swiftCode: newAccount.swiftCode,
      isDefault: newAccount.isDefault || accounts.length === 0,
    };

    // Si c'est le compte par défaut, désactiver les autres
    if (account.isDefault) {
      setAccounts(prev => prev.map(acc => ({ ...acc, isDefault: false })))
    }

    setAccounts([...accounts, account]);
    setNewAccount({
      bankName: '',
      accountName: '',
      accountNumber: '',
      iban: '',
      swiftCode: '',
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
      alert('Vous devez avoir au moins un compte bancaire');
      return;
    }

    const accountToDelete = accounts.find(acc => acc.id === accountId);
    if (accountToDelete?.isDefault) {
      alert('Vous ne pouvez pas supprimer le compte par défaut. Choisissez un autre compte comme défaut d\'abord.');
      return;
    }

    setAccounts(prev => prev.filter(acc => acc.id !== accountId));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-medium text-gray-900">Comptes Bancaires Configurés</h4>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center text-blue-600 hover:text-blue-800"
        >
          <Plus className="w-5 h-5 mr-1" />
          Ajouter un compte
        </button>
      </div>

      {/* Liste des comptes */}
      <div className="space-y-3">
        {accounts.map((account) => (
          <div
            key={account.id}
            className={`border rounded-lg p-4 ${ 
              account.isDefault
                ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-100'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg mr-4">
                  <Building className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <div className="flex items-center">
                    <h5 className="font-medium text-gray-900">{account.bankName}</h5>
                    {account.isDefault && (
                      <span className="ml-2 px-2 py-0.5 bg-blue-100 text-blue-800 text-xs rounded-full">
                        Par défaut
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    <div className="flex items-center">
                      <User className="w-4 h-4 mr-1" />
                      {account.accountName}
                    </div>
                    <div className="flex items-center mt-1">
                      <CreditCard className="w-4 h-4 mr-1" />
                      {account.accountNumber}
                    </div>
                    {account.iban && (
                      <div className="mt-1 text-xs text-gray-500">IBAN: {account.iban}</div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex space-x-2">
                {!account.isDefault && (
                  <button
                    onClick={() => handleSetDefault(account.id)}
                    className="text-sm text-blue-600 hover:text-blue-800"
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
          <h5 className="font-medium text-gray-900 mb-4">Nouveau Compte Bancaire</h5>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Banque *
              </label>
              <select
                value={newAccount.bankName}
                onChange={(e) => setNewAccount({ ...newAccount, bankName: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              >
                <option value="">Sélectionnez une banque</option>
                {mockBanks.map(bank => (
                  <option key={bank} value={bank}>{bank}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Titulaire du compte *
              </label>
              <input
                type="text"
                value={newAccount.accountName}
                onChange={(e) => setNewAccount({ ...newAccount, accountName: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                placeholder="Nom du titulaire"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Numéro de compte *
              </label>
              <input
                type="text"
                value={newAccount.accountNumber}
                onChange={(e) => setNewAccount({ ...newAccount, accountNumber: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                placeholder="Numéro de compte"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Code SWIFT/BIC
              </label>
              <input
                type="text"
                value={newAccount.swiftCode}
                onChange={(e) => setNewAccount({ ...newAccount, swiftCode: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                placeholder="Ex: ECOCICIAB"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                IBAN
              </label>
              <input
                type="text"
                value={newAccount.iban}
                onChange={(e) => setNewAccount({ ...newAccount, iban: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                placeholder="Code IBAN (optionnel)"
              />
            </div>

            <div className="col-span-2 flex items-center">
              <input
                type="checkbox"
                id="defaultAccount"
                checked={newAccount.isDefault}
                onChange={(e) => setNewAccount({ ...newAccount, isDefault: e.target.checked })}
                className="mr-2"
              />
              <label htmlFor="defaultAccount" className="text-sm text-gray-700">
                Définir comme compte par défaut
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
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Ajouter le compte
            </button>
          </div>
        </div>
      )}

      {/* Instructions de virement */}
      <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <h5 className="font-medium text-yellow-800 mb-2">Instructions pour les participants:</h5>
        <ul className="text-sm text-yellow-700 space-y-1 list-disc list-inside">
          <li>Effectuez le virement sur le compte indiqué ci-dessus</li>
          <li>Utilisez votre nom comme référence de paiement</li>
          <li>Envoyez le reçu à contact@evenement.com</li>
          <li>Le traitement prend 24-48 heures</li>
        </ul>
      </div>
    </div>
  );
}