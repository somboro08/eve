"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

interface PaymentMethod {
  id: string;
  name: string;
  isEnabled: boolean;
}

export default function PaymentMethodsManagementPage() {
  const { id } = useParams(); // Event ID
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [newName, setNewName] = useState("");
  const [newIsEnabled, setNewIsEnabled] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingPaymentMethodId, setEditingPaymentMethodId] = useState<string | null>(null);
  const [editedName, setEditedName] = useState("");
  const [editedIsEnabled, setEditedIsEnabled] = useState(false);

  const fetchPaymentMethods = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/events/${id}/edit/payment-methods`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to fetch payment methods.");
      }
      const data: PaymentMethod[] = await response.json();
      setPaymentMethods(data);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred while fetching payment methods.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchPaymentMethods();
    }
  }, [id]);

  const handleAddPaymentMethod = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAdding(true);
    setError(null);

    try {
      const response = await fetch(`/api/events/${id}/edit/payment-methods`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          name: newName, 
          isEnabled: newIsEnabled,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to add payment method.");
      }

      setNewName("");
      setNewIsEnabled(true);
      fetchPaymentMethods(); // Refresh the list
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred while adding payment method.");
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeletePaymentMethod = async (paymentMethodId: string) => {
    if (!confirm("Are you sure you want to delete this payment method?")) return;

    setError(null);
    try {
      const response = await fetch(`/api/payment-methods/${paymentMethodId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to delete payment method.");
      }

      fetchPaymentMethods(); // Refresh the list
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred while deleting payment method.");
    }
  };

  const handleEditClick = (item: PaymentMethod) => {
    setEditingPaymentMethodId(item.id);
    setEditedName(item.name);
    setEditedIsEnabled(item.isEnabled);
  };

  const handleSaveEdit = async (paymentMethodId: string) => {
    setError(null);
    try {
      const response = await fetch(`/api/payment-methods/${paymentMethodId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          name: editedName, 
          isEnabled: editedIsEnabled,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update payment method.");
      }

      setEditingPaymentMethodId(null);
      setEditedName("");
      setEditedIsEnabled(false);
      fetchPaymentMethods(); // Refresh the list
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred while updating payment method.");
    }
  };

  const handleCancelEdit = () => {
    setEditingPaymentMethodId(null);
    setEditedName("");
    setEditedIsEnabled(false);
  };

  if (isLoading) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-6 bg-gray-100">
        <p className="text-xl text-gray-700">Loading payment methods...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-6 bg-gray-100">
        <p className="text-xl text-red-600">Error: {error}</p>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center p-6 bg-gray-50">
      <div className="w-full max-w-4xl bg-white p-8 rounded-lg shadow-md mt-10">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Manage Payment Methods</h1>
          <Link
            href={`/events/${id}/edit`}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md shadow-sm hover:bg-gray-300 transition-colors"
          >
            Back to Event Edit
          </Link>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        <h2 className="text-2xl font-bold text-gray-700 mb-4">Add New Payment Method</h2>
        <form onSubmit={handleAddPaymentMethod} className="space-y-4 mb-8 p-4 border border-gray-200 rounded-lg bg-gray-50">
          <div>
            <label htmlFor="paymentMethodName" className="block text-sm font-medium text-gray-700">
              Name
            </label>
            <input
              type="text"
              id="paymentMethodName"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            />
          </div>
          <div className="flex items-center">
            <input
              type="checkbox"
              id="paymentMethodIsEnabled"
              checked={newIsEnabled}
              onChange={(e) => setNewIsEnabled(e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="paymentMethodIsEnabled" className="ml-2 block text-sm font-medium text-gray-700">
              Enabled
            </label>
          </div>
          <button
            type="submit"
            disabled={isAdding}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {isAdding ? "Adding..." : "Add Payment Method"}
          </button>
        </form>

        <h2 className="text-2xl font-bold text-gray-700 mb-4">Existing Payment Methods</h2>
        {paymentMethods.length === 0 ? (
          <p className="text-gray-600 text-center py-5">No payment methods added yet.</p>
        ) : (
          <ul className="space-y-3">
            {paymentMethods.map((item) => (
              <li key={item.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 border border-gray-200 rounded-lg bg-white shadow-sm">
                {editingPaymentMethodId === item.id ? (
                  <div className="flex flex-col gap-2 w-full">
                    <input
                      type="text"
                      value={editedName}
                      onChange={(e) => setEditedName(e.target.value)}
                      className="px-2 py-1 border rounded-md text-sm w-full"
                    />
                    <div className="flex items-center mt-2">
                        <input
                            type="checkbox"
                            id={`editedIsEnabled-${item.id}`}
                            checked={editedIsEnabled}
                            onChange={(e) => setEditedIsEnabled(e.target.checked)}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <label htmlFor={`editedIsEnabled-${item.id}`} className="ml-2 block text-sm font-medium text-gray-700">
                            Enabled
                        </label>
                    </div>
                    <div className="flex gap-2 mt-2">
                        <button
                        onClick={() => handleSaveEdit(item.id)}
                        className="flex-1 px-3 py-1 bg-green-500 text-white rounded-md text-sm hover:bg-green-600"
                        >
                        Save
                        </button>
                        <button
                        onClick={handleCancelEdit}
                        className="flex-1 px-3 py-1 bg-gray-300 text-gray-800 rounded-md text-sm hover:bg-gray-400"
                        >
                        Cancel
                        </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      <p className="text-lg font-medium text-gray-800">{item.name}</p>
                      <p className="text-sm text-gray-500">Status: {item.isEnabled ? "Enabled" : "Disabled"}</p>
                    </div>
                    <div className="flex gap-2 mt-2 sm:mt-0">
                      <button
                        onClick={() => handleEditClick(item)}
                        className="px-3 py-1 bg-yellow-500 text-white rounded-md text-sm hover:bg-yellow-600"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeletePaymentMethod(item.id)}
                        className="px-3 py-1 bg-red-500 text-white rounded-md text-sm hover:bg-red-600"
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
