'use client';

import { useState } from 'react';
import { X, User, Phone, Mail, CreditCard, Smartphone, Banknote, Check } from 'lucide-react';

interface AddBeneficiaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddBeneficiary: (beneficiary: any) => void;
}

const paymentMethods = [
  { id: 'mobile_money', label: 'Mobile Money', icon: Smartphone, color: 'bg-purple-100 text-purple-800' },
  { id: 'bank_transfer', label: 'Virement bancaire', icon: Banknote, color: 'bg-blue-100 text-blue-800' },
  { id: 'credit_card', label: 'Carte de crédit', icon: CreditCard, color: 'bg-green-100 text-green-800' },
];

const mobileMoneyOperators = [
  { id: 'mtn', name: 'MTN MOMO', color: 'bg-yellow-100 text-yellow-800' },
  { id: 'moov', name: 'MOOV Money', color: 'bg-red-100 text-red-800', icon: '🔴' },
  { id: 'celtis', name: 'Celtis Cash', color: 'bg-blue-100 text-blue-800', icon: '💠' },
  { id: 'orange', name: 'Orange Money', color: 'bg-orange-100 text-orange-800', icon: '🍊' },
];

export default function AddBeneficiaryModal({
  isOpen,
  onClose,
  onAddBeneficiary,
}: AddBeneficiaryModalProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phoneNumber: '',
    paymentMethod: '',
    operator: '',
    accountNumber: '',
    relationship: '',
    bankDetails: {
      bankName: '',
      accountName: '',
      accountNumber: '',
      iban: '',
      swiftCode: '',
    },
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleBankDetailChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      bankDetails: {
        ...prev.bankDetails,
        [field]: value
      }
    }));
  };

  const handleNext = () => {
    if (step === 1 && (!formData.name || !formData.phoneNumber)) {
      alert('Veuillez remplir le nom et le numéro de téléphone');
      return;
    }
    if (step === 2 && !formData.paymentMethod) {
      alert('Veuillez sélectionner un moyen de paiement');
      return;
    }
    setStep(step + 1);
  };

  const handlePrevious = () => {
    setStep(step - 1);
  };

  const handleSubmit = () => {
    if (!formData.accountNumber) {
      alert('Veuillez entrer le numéro de compte');
      return;
    }

    const beneficiary = {
      id: Date.now().toString(),
      ...formData,
      isVerified: false,
      lastUsed: new Date().toISOString(),
    };

    onAddBeneficiary(beneficiary);
    onClose();
    // Réinitialiser le formulaire
    setFormData({
      name: '',
      email: '',
      phoneNumber: '',
      paymentMethod: '',
      operator: '',
      accountNumber: '',
      relationship: '',
      bankDetails: {
        bankName: '',
        accountName: '',
        accountNumber: '',
        iban: '',
        swiftCode: '',
      },
    });
    setStep(1);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Ajouter un bénéficiaire</h2>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          
          {/* Étapes */}
          <div className="flex items-center justify-between mt-4">
            {[1, 2, 3].map((stepNumber) => (
              <div key={stepNumber} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  step === stepNumber
                    ? 'bg-blue-600 text-white'
                    : step > stepNumber
                    ? 'bg-green-100 text-green-600'
                    : 'bg-gray-100 text-gray-400'
                }`}>
                  {step > stepNumber ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <span>{stepNumber}</span>
                  )}
                </div>
                <div className="ml-2 text-sm">
                  <div className="font-medium">
                    {stepNumber === 1 && 'Informations'}
                    {stepNumber === 2 && 'Moyen de paiement'}
                    {stepNumber === 3 && 'Confirmation'}
                  </div>
                </div>
                {stepNumber < 3 && (
                  <div className={`w-16 h-0.5 mx-4 ${
                    step > stepNumber ? 'bg-green-100' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Contenu */}
        <div className="p-6">
          {/* Étape 1: Informations */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Informations personnelles
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <User className="w-4 h-4 inline mr-1" />
                      Nom complet *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Phone className="w-4 h-4 inline mr-1" />
                      Numéro de téléphone *
                    </label>
                    <input
                      type="tel"
                      value={formData.phoneNumber}
                      onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      placeholder="+225 07 00 00 00"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Mail className="w-4 h-4 inline mr-1" />
                      Email
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      placeholder="john@exemple.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Relation
                    </label>
                    <select
                      value={formData.relationship}
                      onChange={(e) => handleInputChange('relationship', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    >
                      <option value="">Sélectionnez une relation</option>
                      <option value="family">Famille</option>
                      <option value="friend">Ami</option>
                      <option value="colleague">Collègue</option>
                      <option value="business">Relation d'affaires</option>
                      <option value="other">Autre</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Étape 2: Moyen de paiement */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Moyen de paiement préféré
                </h3>
                <div className="grid grid-cols-3 gap-3 mb-6">
                  {paymentMethods.map((method) => {
                    const Icon = method.icon;
                    const isActive = formData.paymentMethod === method.id;
                    
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => handleInputChange('paymentMethod', method.id)}
                        className={`flex flex-col items-center p-4 border rounded-lg transition-all ${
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

                {/* Mobile Money Operators */}
                {formData.paymentMethod === 'mobile_money' && (
                  <div className="mt-6">
                    <h4 className="font-medium text-gray-900 mb-3">Sélectionnez l'opérateur</h4>
                    <div className="grid grid-cols-2 gap-3">
                      {mobileMoneyOperators.map((operator) => (
                        <button
                          key={operator.id}
                          type="button"
                          onClick={() => handleInputChange('operator', operator.name)}
                          className={`p-4 border rounded-lg text-center ${
                            formData.operator === operator.name
                              ? 'border-blue-500 bg-blue-50'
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

                {/* Détails du compte */}
                <div className="mt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Numéro de compte *
                  </label>
                  <input
                    type="text"
                    value={formData.accountNumber}
                    onChange={(e) => handleInputChange('accountNumber', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    placeholder={
                      formData.paymentMethod === 'mobile_money' 
                        ? 'Numéro de téléphone' 
                        : formData.paymentMethod === 'bank_transfer'
                        ? 'Numéro de compte bancaire'
                        : 'Numéro de carte'
                    }
                  />
                </div>

                {/* Détails bancaires (si virement) */}
                {formData.paymentMethod === 'bank_transfer' && (
                  <div className="mt-6 space-y-4">
                    <h4 className="font-medium text-gray-900">Détails bancaires</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Nom de la banque
                        </label>
                        <input
                          type="text"
                          value={formData.bankDetails.bankName}
                          onChange={(e) => handleBankDetailChange('bankName', e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                          placeholder="Ecobank"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Nom du titulaire
                        </label>
                        <input
                          type="text"
                          value={formData.bankDetails.accountName}
                          onChange={(e) => handleBankDetailChange('accountName', e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                          placeholder={formData.name}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          IBAN
                        </label>
                        <input
                          type="text"
                          value={formData.bankDetails.iban}
                          onChange={(e) => handleBankDetailChange('iban', e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                          placeholder="CI45ECOB12345678901234567"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Code SWIFT/BIC
                        </label>
                        <input
                          type="text"
                          value={formData.bankDetails.swiftCode}
                          onChange={(e) => handleBankDetailChange('swiftCode', e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                          placeholder="ECOCICIAB"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Étape 3: Confirmation */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Confirmation
                </h3>
                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <h4 className="font-medium text-gray-900 mb-3">Récapitulatif</h4>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Nom:</span>
                      <span className="font-medium">{formData.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Téléphone:</span>
                      <span className="font-medium">{formData.phoneNumber}</span>
                    </div>
                    {formData.email && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Email:</span>
                        <span className="font-medium">{formData.email}</span>
                      </div>
                    )}
                    {formData.relationship && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Relation:</span>
                        <span className="font-medium">{formData.relationship}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-600">Moyen de paiement:</span>
                      <span className="font-medium">
                        {formData.paymentMethod === 'mobile_money' && 'Mobile Money'}
                        {formData.paymentMethod === 'bank_transfer' && 'Virement bancaire'}
                        {formData.paymentMethod === 'credit_card' && 'Carte de crédit'}
                      </span>
                    </div>
                    {formData.operator && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Opérateur:</span>
                        <span className="font-medium">{formData.operator}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-600">Numéro de compte:</span>
                      <span className="font-medium">{formData.accountNumber}</span>
                    </div>
                  </div>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-800">
                    <strong>Note:</strong> Le bénéficiaire devra accepter votre demande avant 
                    que vous puissiez effectuer des paiements en son nom. Une notification 
                    sera envoyée sur son numéro de téléphone.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4">
          <div className="flex justify-between">
            {step > 1 ? (
              <button
                onClick={handlePrevious}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Retour
              </button>
            ) : (
              <button
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Annuler
              </button>
            )}

            {step < 3 ? (
              <button
                onClick={handleNext}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Continuer
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Ajouter le bénéficiaire
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
