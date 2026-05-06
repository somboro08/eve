"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

interface Accommodation {
  id: string;
  name: string;
  description: string | null;
  address: string | null;
  website: string | null;
  contactInfo: string | null;
  price: number | null;
}

export default function AccommodationManagementPage() {
  const { id } = useParams(); // Event ID
  const [accommodations, setAccommodations] = useState<Accommodation[]>([]);
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [newWebsite, setNewWebsite] = useState("");
  const [newContactInfo, setNewContactInfo] = useState("");
  const [newPrice, setNewPrice] = useState<number | string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingAccommodationId, setEditingAccommodationId] = useState<string | null>(null);
  const [editedName, setEditedName] = useState("");
  const [editedDescription, setEditedDescription] = useState("");
  const [editedAddress, setEditedAddress] = useState("");
  const [editedWebsite, setEditedWebsite] = useState("");
  const [editedContactInfo, setEditedContactInfo] = useState("");
  const [editedPrice, setEditedPrice] = useState<number | string>("");


  const fetchAccommodations = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/events/${id}/edit/accommodation`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to fetch accommodations.");
      }
      const data: Accommodation[] = await response.json();
      setAccommodations(data);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred while fetching accommodations.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchAccommodations();
    }
  }, [id]);

  const handleAddAccommodation = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAdding(true);
    setError(null);

    try {
      const response = await fetch(`/api/events/${id}/edit/accommodation`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          name: newName, 
          description: newDescription,
          address: newAddress,
          website: newWebsite,
          contactInfo: newContactInfo,
          price: newPrice === "" ? null : parseFloat(newPrice as string),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to add accommodation.");
      }

      setNewName("");
      setNewDescription("");
      setNewAddress("");
      setNewWebsite("");
      setNewContactInfo("");
      setNewPrice("");
      fetchAccommodations(); // Refresh the list
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred while adding accommodation.");
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteAccommodation = async (accommodationId: string) => {
    if (!confirm("Are you sure you want to delete this accommodation?")) return;

    setError(null);
    try {
      const response = await fetch(`/api/accommodation/${accommodationId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to delete accommodation.");
      }

      fetchAccommodations(); // Refresh the list
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred while deleting accommodation.");
    }
  };

  const handleEditClick = (item: Accommodation) => {
    setEditingAccommodationId(item.id);
    setEditedName(item.name);
    setEditedDescription(item.description || "");
    setEditedAddress(item.address || "");
    setEditedWebsite(item.website || "");
    setEditedContactInfo(item.contactInfo || "");
    setEditedPrice(item.price === null ? "" : item.price);
  };

  const handleSaveEdit = async (accommodationId: string) => {
    setError(null);
    try {
      const response = await fetch(`/api/accommodation/${accommodationId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          name: editedName, 
          description: editedDescription,
          address: editedAddress,
          website: editedWebsite,
          contactInfo: editedContactInfo,
          price: editedPrice === "" ? null : parseFloat(editedPrice as string),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update accommodation.");
      }

      setEditingAccommodationId(null);
      setEditedName("");
      setEditedDescription("");
      setEditedAddress("");
      setEditedWebsite("");
      setEditedContactInfo("");
      setEditedPrice("");
      fetchAccommodations(); // Refresh the list
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred while updating accommodation.");
    }
  };

  const handleCancelEdit = () => {
    setEditingAccommodationId(null);
    setEditedName("");
    setEditedDescription("");
    setEditedAddress("");
    setEditedWebsite("");
    setEditedContactInfo("");
    setEditedPrice("");
  };

  if (isLoading) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-6 bg-gray-100">
        <p className="text-xl text-gray-700">Loading accommodations...</p>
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
          <h1 className="text-3xl font-bold text-gray-800">Manage Accommodation</h1>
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

        <h2 className="text-2xl font-bold text-gray-700 mb-4">Add New Accommodation Option</h2>
        <form onSubmit={handleAddAccommodation} className="space-y-4 mb-8 p-4 border border-gray-200 rounded-lg bg-gray-50">
          <div>
            <label htmlFor="accommodationName" className="block text-sm font-medium text-gray-700">
              Name
            </label>
            <input
              type="text"
              id="accommodationName"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="accommodationDescription" className="block text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              id="accommodationDescription"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              rows={3}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            ></textarea>
          </div>
          <div>
            <label htmlFor="accommodationAddress" className="block text-sm font-medium text-gray-700">
              Address
            </label>
            <input
              type="text"
              id="accommodationAddress"
              value={newAddress}
              onChange={(e) => setNewAddress(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="accommodationWebsite" className="block text-sm font-medium text-gray-700">
              Website
            </label>
            <input
              type="url"
              id="accommodationWebsite"
              value={newWebsite}
              onChange={(e) => setNewWebsite(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="accommodationContactInfo" className="block text-sm font-medium text-gray-700">
              Contact Info
            </label>
            <input
              type="text"
              id="accommodationContactInfo"
              value={newContactInfo}
              onChange={(e) => setNewContactInfo(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="accommodationPrice" className="block text-sm font-medium text-gray-700">
              Price (optional)
            </label>
            <input
              type="number"
              id="accommodationPrice"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={isAdding}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {isAdding ? "Adding..." : "Add Accommodation Option"}
          </button>
        </form>

        <h2 className="text-2xl font-bold text-gray-700 mb-4">Existing Accommodation Options</h2>
        {accommodations.length === 0 ? (
          <p className="text-gray-600 text-center py-5">No accommodation options added yet.</p>
        ) : (
          <ul className="space-y-3">
            {accommodations.map((item) => (
              <li key={item.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 border border-gray-200 rounded-lg bg-white shadow-sm">
                {editingAccommodationId === item.id ? (
                  <div className="flex flex-col gap-2 w-full">
                    <input
                      type="text"
                      value={editedName}
                      onChange={(e) => setEditedName(e.target.value)}
                      className="px-2 py-1 border rounded-md text-sm w-full"
                    />
                    <textarea
                      value={editedDescription}
                      onChange={(e) => setEditedDescription(e.target.value)}
                      rows={2}
                      className="px-2 py-1 border rounded-md text-sm w-full"
                    ></textarea>
                    <input
                      type="text"
                      value={editedAddress}
                      onChange={(e) => setEditedAddress(e.target.value)}
                      className="px-2 py-1 border rounded-md text-sm w-full"
                    />
                    <input
                      type="url"
                      value={editedWebsite}
                      onChange={(e) => setEditedWebsite(e.target.value)}
                      className="px-2 py-1 border rounded-md text-sm w-full"
                    />
                    <input
                      type="text"
                      value={editedContactInfo}
                      onChange={(e) => setEditedContactInfo(e.target.value)}
                      className="px-2 py-1 border rounded-md text-sm w-full"
                    />
                    <input
                      type="number"
                      value={editedPrice}
                      onChange={(e) => setEditedPrice(e.target.value)}
                      className="px-2 py-1 border rounded-md text-sm w-full"
                    />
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
                      {item.description && <p className="text-sm text-gray-500">{item.description}</p>}
                      {item.address && <p className="text-sm text-gray-500">Address: {item.address}</p>}
                      {item.website && <p className="text-sm text-blue-500 hover:underline">{item.website}</p>}
                      {item.contactInfo && <p className="text-sm text-gray-500">Contact: {item.contactInfo}</p>}
                      {item.price !== null && <p className="text-sm text-gray-500">Price: ${item.price?.toFixed(2)}</p>}
                    </div>
                    <div className="flex gap-2 mt-2 sm:mt-0">
                      <button
                        onClick={() => handleEditClick(item)}
                        className="px-3 py-1 bg-yellow-500 text-white rounded-md text-sm hover:bg-yellow-600"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteAccommodation(item.id)}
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
