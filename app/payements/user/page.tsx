'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import toast from 'react-hot-toast';
import UserPaymentDashboard from './components/UserPaymentDashboard';
import PaymentHistory from './components/PaymentHistory';
import type { PaymentDTO, PaymentMethodDTO } from '../lib/dto';
import { toTransaction, toUserPaymentItem } from '../lib/ui-mapping';
import type { UserPaymentItem } from '../types';
import {
  Menu,
  Bell,
  UserCircle,
  CreditCard,
  Download,
  Loader2,
  Plus,
  Trash2,
  RefreshCcw,
} from 'lucide-react';

interface Beneficiary {
  id: string;
  name: string;
  email?: string | null;
  phoneNumber?: string | null;
  paymentMethod: string;
  operator?: string | null;
  accountNumber?: string | null;
  bankName?: string | null;
  relationship?: string | null;
}

const METHOD_LABELS: Record<string, string> = {
  mobile_money: 'Mobile Money',
  bank_transfer: 'Virement bancaire',
  credit_card: 'Carte de crédit',
  debit_card: 'Carte de débit',
  cash: 'Espèces',
  crypto: 'Cryptomonnaie',
};

const EMPTY_BENEFICIARY = {
  name: '',
  email: '',
  phoneNumber: '',
  paymentMethod: 'mobile_money',
  operator: 'MTN MOMO',
  accountNumber: '',
  bankName: '',
  relationship: '',
};

function formatMoney(amount: number, currency = 'XOF') {
  return `${Number(amount || 0).toLocaleString('fr-FR')} ${currency}`;
}

export default function UserPaymentPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'pending' | 'history' | 'beneficiaries'>('pending');
  const [payments, setPayments] = useState<PaymentDTO[]>([]);
  const [methods, setMethods] = useState<PaymentMethodDTO[]>([]);
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([]);
  const [selectedPayments, setSelectedPayments] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isBulkPaying, setIsBulkPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showBeneficiaryForm, setShowBeneficiaryForm] = useState(false);
  const [beneficiaryDraft, setBeneficiaryDraft] = useState(EMPTY_BENEFICIARY);
  const [isSavingBeneficiary, setIsSavingBeneficiary] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [paymentsRes, methodsRes, beneficiariesRes] = await Promise.all([
        fetch('/api/payments?scope=mine', { cache: 'no-store' }),
        fetch('/api/payment-methods', { cache: 'no-store' }),
        fetch('/api/payment-beneficiaries', { cache: 'no-store' }),
      ]);

      if (!paymentsRes.ok) {
        throw new Error('Impossible de charger vos paiements.');
      }

      const paymentsData = await paymentsRes.json();
      setPayments(paymentsData.payments ?? []);

      if (methodsRes.ok) {
        const methodsData = await methodsRes.json();
        setMethods(methodsData.paymentMethods ?? []);
      }

      if (beneficiariesRes.ok) {
        const beneficiariesData = await beneficiariesRes.json();
        setBeneficiaries(beneficiariesData.beneficiaries ?? []);
      }
    } catch (loadError: any) {
      setError(loadError?.message || 'Impossible de charger vos paiements.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const userId = session?.user?.id || '';

  const uiPayments = useMemo(
    () => payments.map((payment) => toUserPaymentItem(payment, userId, methods)),
    [payments, methods, userId]
  );

  const pendingPayments = uiPayments.filter((payment) =>
    ['pending', 'partial', 'processing'].includes(payment.status)
  );
  const completedPayments = uiPayments.filter((payment) => payment.status === 'completed');
  const totalPending = pendingPayments.reduce((sum, payment) => sum + payment.amount, 0);
  const totalPaid = payments.reduce((sum, payment) => sum + (payment.paidAmount || 0), 0);
  const currency = payments[0]?.currency || 'XOF';

  const historyTransactions = useMemo(
    () =>
      payments
        .filter((payment) => ['completed', 'failed', 'refunded', 'partial'].includes(payment.status))
        .map(toTransaction),
    [payments]
  );

  const processPayment = useCallback(
    async (paymentId: string, amount: number, methodType: string): Promise<boolean> => {
      try {
        const matchingMethod =
          methods.find((method) => method.type === methodType && method.isEnabled) ||
          methods.find((method) => method.isDefault) ||
          methods[0];

        const response = await fetch(`/api/payments/${paymentId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'pay',
            amount,
            paymentMethodId: matchingMethod?.id,
          }),
        });

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.message || 'Le paiement a échoué.');
        }

        const updated: PaymentDTO | undefined = data.payment;
        if (updated) {
          setPayments((current) =>
            current.map((payment) => (payment.id === updated.id ? updated : payment))
          );
          setSelectedPayments((current) => current.filter((id) => id !== updated.id));
        }

        toast.success('Paiement enregistré avec succès.');
        return true;
      } catch (paymentError: any) {
        toast.error(paymentError?.message || 'Le paiement a échoué.');
        return false;
      }
    },
    [methods]
  );

  const handleSelectPayment = (paymentId: string) => {
    setSelectedPayments((current) =>
      current.includes(paymentId)
        ? current.filter((id) => id !== paymentId)
        : [...current, paymentId]
    );
  };

  const handleSelectAll = () => {
    setSelectedPayments((current) =>
      current.length === pendingPayments.length ? [] : pendingPayments.map((payment) => payment.id)
    );
  };

  const handleBulkPay = async () => {
    if (selectedPayments.length === 0) {
      toast.error('Sélectionnez au moins un paiement.');
      return;
    }

    setIsBulkPaying(true);
    let successes = 0;
    for (const paymentId of selectedPayments) {
      const payment = uiPayments.find((item) => item.id === paymentId);
      if (!payment) continue;
      const ok = await processPayment(
        paymentId,
        payment.amount,
        payment.allowedMethods[0] || 'mobile_money'
      );
      if (ok) successes += 1;
    }
    setIsBulkPaying(false);
    setSelectedPayments([]);
    if (successes > 0) {
      toast.success(`${successes} paiement(s) traité(s).`);
    }
  };

  const handleAddBeneficiary = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!beneficiaryDraft.name.trim()) {
      toast.error('Le nom du bénéficiaire est requis.');
      return;
    }

    setIsSavingBeneficiary(true);
    try {
      const response = await fetch('/api/payment-beneficiaries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(beneficiaryDraft),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || "Impossible d'ajouter le bénéficiaire.");
      }
      setBeneficiaries((current) => [data.beneficiary, ...current]);
      setBeneficiaryDraft(EMPTY_BENEFICIARY);
      setShowBeneficiaryForm(false);
      toast.success('Bénéficiaire ajouté.');
    } catch (saveError: any) {
      toast.error(saveError?.message || "Impossible d'ajouter le bénéficiaire.");
    } finally {
      setIsSavingBeneficiary(false);
    }
  };

  const handleDeleteBeneficiary = async (beneficiaryId: string) => {
    try {
      const response = await fetch(`/api/payment-beneficiaries/${beneficiaryId}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || 'Suppression impossible.');
      }
      setBeneficiaries((current) => current.filter((item) => item.id !== beneficiaryId));
      toast.success('Bénéficiaire supprimé.');
    } catch (deleteError: any) {
      toast.error(deleteError?.message || 'Suppression impossible.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center min-w-0">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center mr-3 sm:mr-4 shrink-0">
                <span className="text-white font-bold text-xl">EVE</span>
              </div>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-2xl font-bold text-gray-900 truncate">Portail de Paiement</h1>
                <p className="text-sm text-gray-600 hidden sm:block">Gérez vos paiements et transactions</p>
              </div>
            </div>

            <div className="flex items-center space-x-2 sm:space-x-4">
              <button
                onClick={loadData}
                className="p-2 text-gray-600 hover:text-gray-900"
                title="Actualiser"
              >
                <RefreshCcw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
              </button>

              <button
                type="button"
                onClick={() => router.push('/notifications')}
                className="relative p-2 text-gray-600 hover:text-gray-900"
                title="Notifications"
              >
                <Bell className="w-6 h-6" />
              </button>

              <div className="hidden sm:block">
                <button
                  type="button"
                  onClick={() => router.push('/profile')}
                  className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100"
                  title="Mon profil"
                >
                  <UserCircle className="w-8 h-8 text-gray-600" />
                  <div className="text-left">
                    <div className="font-medium text-gray-900">{session?.user?.name || 'Mon compte'}</div>
                    <div className="text-sm text-gray-600 truncate max-w-[180px]">{session?.user?.email || ''}</div>
                  </div>
                </button>
              </div>

              <div className="relative sm:hidden">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((open) => !open)}
                  className="p-2 text-gray-600 hover:text-gray-900"
                  aria-label="Ouvrir le menu"
                  aria-expanded={mobileMenuOpen}
                >
                  <Menu className="w-6 h-6" />
                </button>
                {mobileMenuOpen && (
                  <div className="absolute right-0 z-50 mt-2 w-48 overflow-hidden rounded-xl border border-gray-200 bg-white py-1 shadow-lg">
                    {[
                      { label: 'Tableau de bord', href: '/dashboard' },
                      { label: 'Mon profil', href: '/profile' },
                      { label: 'Notifications', href: '/notifications' },
                    ].map((item) => (
                      <button
                        key={item.href}
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          router.push(item.href);
                        }}
                        className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="border-t border-gray-200">
          <div className="px-4 sm:px-6 overflow-x-auto">
            <nav className="flex space-x-6 sm:space-x-8 whitespace-nowrap">
              {[
                { id: 'pending', label: 'Paiements en attente', count: pendingPayments.length },
                { id: 'history', label: 'Historique', count: historyTransactions.length },
                { id: 'beneficiaries', label: 'Bénéficiaires', count: beneficiaries.length },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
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
        {error && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <span>{error}</span>
            <button onClick={loadData} className="font-medium underline">
              Réessayer
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-24 text-gray-500 gap-3">
            <Loader2 className="w-5 h-5 animate-spin" />
            Chargement de vos paiements...
          </div>
        ) : (
          <>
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
                      {formatMoney(totalPending, currency)}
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
                      {formatMoney(totalPaid, currency)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm text-gray-600">Paiements en cours</div>
                    <div className="text-2xl font-bold text-gray-900">{pendingPayments.length}</div>
                  </div>
                  {selectedPayments.length > 0 && (
                    <button
                      onClick={handleBulkPay}
                      disabled={isBulkPaying}
                      className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:opacity-90 disabled:opacity-50 text-sm"
                    >
                      {isBulkPaying
                        ? 'Traitement...'
                        : `Payer ${selectedPayments.length} sélectionné(s)`}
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
                    onPay={processPayment}
                  />
                )}

                {activeTab === 'history' && <PaymentHistory transactions={historyTransactions} />}

                {activeTab === 'beneficiaries' && (
                  <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">Mes bénéficiaires</h2>
                        <p className="text-sm text-gray-600 mt-1">
                          Payez facilement pour d&apos;autres personnes.
                        </p>
                      </div>
                      <button
                        onClick={() => setShowBeneficiaryForm((visible) => !visible)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:opacity-90"
                      >
                        <Plus className="w-4 h-4" />
                        Ajouter un bénéficiaire
                      </button>
                    </div>

                    {showBeneficiaryForm && (
                      <form
                        onSubmit={handleAddBeneficiary}
                        className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4 rounded-xl border border-gray-200 bg-gray-50 p-4"
                      >
                        <label className="text-sm text-gray-700">
                          Nom *
                          <input
                            required
                            value={beneficiaryDraft.name}
                            onChange={(event) =>
                              setBeneficiaryDraft({ ...beneficiaryDraft, name: event.target.value })
                            }
                            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                            placeholder="Nom du bénéficiaire"
                          />
                        </label>
                        <label className="text-sm text-gray-700">
                          Email
                          <input
                            type="email"
                            value={beneficiaryDraft.email}
                            onChange={(event) =>
                              setBeneficiaryDraft({ ...beneficiaryDraft, email: event.target.value })
                            }
                            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                            placeholder="email@exemple.com"
                          />
                        </label>
                        <label className="text-sm text-gray-700">
                          Moyen de paiement
                          <select
                            value={beneficiaryDraft.paymentMethod}
                            onChange={(event) =>
                              setBeneficiaryDraft({
                                ...beneficiaryDraft,
                                paymentMethod: event.target.value,
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                          >
                            {Object.entries(METHOD_LABELS).map(([value, label]) => (
                              <option key={value} value={value}>
                                {label}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="text-sm text-gray-700">
                          Opérateur / banque
                          <input
                            value={
                              beneficiaryDraft.paymentMethod === 'bank_transfer'
                                ? beneficiaryDraft.bankName
                                : beneficiaryDraft.operator
                            }
                            onChange={(event) =>
                              setBeneficiaryDraft(
                                beneficiaryDraft.paymentMethod === 'bank_transfer'
                                  ? { ...beneficiaryDraft, bankName: event.target.value }
                                  : { ...beneficiaryDraft, operator: event.target.value }
                              )
                            }
                            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                            placeholder={
                              beneficiaryDraft.paymentMethod === 'bank_transfer'
                                ? 'Ecobank'
                                : 'MTN MOMO'
                            }
                          />
                        </label>
                        <label className="text-sm text-gray-700">
                          Numéro de compte / téléphone
                          <input
                            value={beneficiaryDraft.accountNumber}
                            onChange={(event) =>
                              setBeneficiaryDraft({
                                ...beneficiaryDraft,
                                accountNumber: event.target.value,
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                          />
                        </label>
                        <label className="text-sm text-gray-700">
                          Relation
                          <input
                            value={beneficiaryDraft.relationship}
                            onChange={(event) =>
                              setBeneficiaryDraft({
                                ...beneficiaryDraft,
                                relationship: event.target.value,
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                            placeholder="Collègue, ami..."
                          />
                        </label>
                        <div className="md:col-span-2 flex justify-end gap-3">
                          <button
                            type="button"
                            onClick={() => setShowBeneficiaryForm(false)}
                            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-white"
                          >
                            Annuler
                          </button>
                          <button
                            type="submit"
                            disabled={isSavingBeneficiary}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                          >
                            {isSavingBeneficiary ? 'Enregistrement...' : 'Enregistrer'}
                          </button>
                        </div>
                      </form>
                    )}

                    {beneficiaries.length === 0 ? (
                      <div className="text-center py-12">
                        <div className="text-gray-400 mb-4">
                          <UserCircle className="w-16 h-16 mx-auto" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                          Aucun bénéficiaire
                        </h3>
                        <p className="text-gray-600">
                          Ajoutez des bénéficiaires pour payer facilement pour d&apos;autres personnes.
                        </p>
                      </div>
                    ) : (
                      <ul className="divide-y divide-gray-200">
                        {beneficiaries.map((beneficiary) => (
                          <li
                            key={beneficiary.id}
                            className="flex flex-wrap items-center justify-between gap-3 py-4"
                          >
                            <div>
                              <div className="font-medium text-gray-900">{beneficiary.name}</div>
                              <div className="text-sm text-gray-600">
                                {METHOD_LABELS[beneficiary.paymentMethod] || beneficiary.paymentMethod}
                                {beneficiary.operator ? ` · ${beneficiary.operator}` : ''}
                                {beneficiary.accountNumber ? ` · ${beneficiary.accountNumber}` : ''}
                              </div>
                              {beneficiary.email && (
                                <div className="text-xs text-gray-500">{beneficiary.email}</div>
                              )}
                            </div>
                            <button
                              onClick={() => handleDeleteBeneficiary(beneficiary.id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                              title="Supprimer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              {/* Sidebar droit */}
              <div className="space-y-6">
                {/* Prochains paiements */}
                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                  <h3 className="font-bold text-gray-900 mb-4">Prochaines échéances</h3>
                  <div className="space-y-4">
                    {pendingPayments.slice(0, 3).map((payment) => (
                      <div
                        key={payment.id}
                        className="flex items-center justify-between gap-3 p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="min-w-0">
                          <div className="font-medium text-gray-900 truncate">{payment.itemName}</div>
                          <div className="text-sm text-gray-600">
                            {new Date(payment.nextDueDate).toLocaleDateString('fr-FR')}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-bold text-gray-900">
                            {formatMoney(payment.amount, payment.currency)}
                          </div>
                          {payment.installments > 1 && (
                            <div className="text-xs text-gray-500">
                              {payment.paidInstallments}/{payment.installments} versements
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    {pendingPayments.length === 0 && (
                      <p className="text-sm text-gray-500">Aucune échéance à venir.</p>
                    )}
                  </div>
                </div>

                {/* Moyens de paiement */}
                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                  <h3 className="font-bold text-gray-900 mb-4">Moyens de paiement</h3>
                  <div className="space-y-3">
                    {methods.map((method) => (
                      <div
                        key={method.id}
                        className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
                      >
                        <div className="flex items-center min-w-0">
                          <div className="p-2 bg-blue-50 rounded-lg mr-3">
                            <CreditCard className="w-5 h-5 text-blue-600" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-medium text-gray-900 truncate">{method.name}</div>
                            <div className="text-sm text-gray-600">
                              {METHOD_LABELS[method.type] || method.type}
                              {method.accountNumber ? ` · ${method.accountNumber}` : ''}
                            </div>
                          </div>
                        </div>
                        {method.isDefault && (
                          <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full shrink-0">
                            Par défaut
                          </span>
                        )}
                      </div>
                    ))}
                    {methods.length === 0 && (
                      <p className="text-sm text-gray-500">
                        Aucun moyen de paiement configuré pour le moment.
                      </p>
                    )}
                  </div>
                </div>

                {/* Support */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-6 text-white">
                  <h3 className="font-bold mb-2">Besoin d&apos;aide ?</h3>
                  <p className="text-blue-100 mb-4">
                    Notre équipe est disponible pour vous aider avec vos paiements.
                  </p>
                  <a
                    href="mailto:support@eventflow.pro"
                    className="block text-center w-full px-4 py-2 bg-white text-blue-600 font-medium rounded-lg hover:bg-blue-50"
                  >
                    Contacter le support
                  </a>
                </div>
              </div>
            </div>

            {activeTab === 'pending' && pendingPayments.length === 0 && completedPayments.length > 0 && (
              <p className="mt-6 text-center text-sm text-gray-500">
                Tous vos paiements sont réglés. Consultez l&apos;historique pour vos reçus.
              </p>
            )}
          </>
        )}
      </main>
    </div>
  );
}
