"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { 
  Plus, Trash2, Edit2, Calendar, Clock, DollarSign,
  Ticket, Loader2, AlertCircle, X, CheckCircle2
} from "lucide-react";

interface TicketType {
  id: string;
  name: string;
  price: number;
  description: string | null;
  availableFrom: string; // ISO string
  availableTo: string | null; // ISO string
  quantity: number | null;
}

export default function TicketTypesManagementPage() {
  const { id } = useParams(); // Event ID
  const [ticketTypes, setTicketTypes] = useState<TicketType[]>([]);
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState<number | string>("");
  const [newDescription, setNewDescription] = useState("");
  const [newAvailableFrom, setNewAvailableFrom] = useState("");
  const [newAvailableTo, setNewAvailableTo] = useState("");
  const [newQuantity, setNewQuantity] = useState<number | string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingTicketTypeId, setEditingTicketTypeId] = useState<string | null>(null);
  const [editedName, setEditedName] = useState("");
  const [editedPrice, setEditedPrice] = useState<number | string>("");
  const [editedDescription, setEditedDescription] = useState("");
  const [editedAvailableFrom, setEditedAvailableFrom] = useState("");
  const [editedAvailableTo, setEditedAvailableTo] = useState("");
  const [editedQuantity, setEditedQuantity] = useState<number | string>("");


  const fetchTicketTypes = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/events/${id}/edit/ticket-types`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to fetch ticket types.");
      }
      const data: TicketType[] = await response.json();
      setTicketTypes(data);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred while fetching ticket types.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchTicketTypes();
    }
  }, [id]);

  const handleAddTicketType = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAdding(true);
    setError(null);

    try {
      const response = await fetch(`/api/events/${id}/edit/ticket-types`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          name: newName, 
          price: parseFloat(newPrice as string),
          description: newDescription,
          availableFrom: newAvailableFrom,
          availableTo: newAvailableTo || null,
          quantity: newQuantity === "" ? null : parseInt(newQuantity as string),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to add ticket type.");
      }

      setNewName("");
      setNewPrice("");
      setNewDescription("");
      setNewAvailableFrom("");
      setNewAvailableTo("");
      setNewQuantity("");
      fetchTicketTypes(); // Refresh the list
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred while adding ticket type.");
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteTicketType = async (ticketTypeId: string) => {
    if (!confirm("ACTION CRITIQUE: SUPPRIMER CE TYPE DE BILLET ?")) return;

    setError(null);
    try {
      const response = await fetch(`/api/ticket-types/${ticketTypeId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to delete ticket type.");
      }

      fetchTicketTypes(); // Refresh the list
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred while deleting ticket type.");
    }
  };

  const handleEditClick = (item: TicketType) => {
    setEditingTicketTypeId(item.id);
    setEditedName(item.name);
    setEditedPrice(item.price);
    setEditedDescription(item.description || "");
    setEditedAvailableFrom(item.availableFrom);
    setEditedAvailableTo(item.availableTo || "");
    setEditedQuantity(item.quantity === null ? "" : item.quantity);
  };

  const handleSaveEdit = async (ticketTypeId: string) => {
    setError(null);
    try {
      const response = await fetch(`/api/ticket-types/${ticketTypeId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          name: editedName, 
          price: parseFloat(editedPrice as string),
          description: editedDescription,
          availableFrom: editedAvailableFrom,
          availableTo: editedAvailableTo || null,
          quantity: editedQuantity === "" ? null : parseInt(editedQuantity as string),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update ticket type.");
      }

      setEditingTicketTypeId(null);
      setEditedName("");
      setEditedPrice("");
      setEditedDescription("");
      setEditedAvailableFrom("");
      setEditedAvailableTo("");
      setEditedQuantity("");
      fetchTicketTypes(); // Refresh the list
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred while updating ticket type.");
    }
  };

  const handleCancelEdit = () => {
    setEditingTicketTypeId(null);
    setEditedName("");
    setEditedPrice("");
    setEditedDescription("");
    setEditedAvailableFrom("");
    setEditedAvailableTo("");
    setEditedQuantity("");
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 bg-background-tertiary">
        <Loader2 className="w-12 h-12 text-c-purple-600 mb-6 animate-spin" />
        <span className="text-sm font-medium uppercase tracking-wider text-text-secondary">Chargement des types de billets...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16 font-sans">
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 p-6 bg-background-primary border-px-05 border-border-tertiary rounded-lg relative">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-background-info rounded-md flex items-center justify-center">
              <Ticket className="w-5 h-5 text-text-info" />
            </div>
            <h2 className="text-xl font-medium tracking-tight text-text-primary">Types de Billets</h2>
          </div>
          <p className="text-xs text-text-secondary font-medium uppercase tracking-wide ml-11">Gestion et configuration des billets</p>
        </div>
        <button 
          onClick={() => document.getElementById("add-ticket-type-form")?.scrollIntoView({ behavior: "smooth", block: "start" })}
          className="flex items-center gap-2 bg-c-purple-600 text-white px-5 py-2.5 rounded-md font-medium text-sm hover:bg-c-purple-800 transition-colors disabled:opacity-50"
        >
          <Plus size={15} strokeWidth={2} />
          <span>Nouveau Billet ↗</span>
        </button>
      </div>

      {error && (
        <div className="p-4 bg-background-danger border-px-05 border-border-danger rounded-md flex items-center justify-between gap-4 animate-fade-in-up">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-background-primary rounded-md text-text-danger flex items-center justify-center">
                <AlertCircle className="w-5 h-5" />
            </div>
            <span className="text-sm font-medium text-text-danger">{error}</span>
          </div>
          <button onClick={() => setError(null)} className="p-1 text-text-tertiary hover:text-text-primary transition-colors rounded-md">
            <X size={18} />
          </button>
        </div>
      )}

      {/* Add New Ticket Type Form */}
      <div id="add-ticket-type-form" className="bg-background-primary border-px-05 border-border-tertiary p-6 rounded-lg space-y-6">
        <h2 className="text-xl font-medium text-text-primary">Ajouter un nouveau type de billet</h2>
        <form onSubmit={handleAddTicketType} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="ticketName" className="block text-xs font-medium text-text-secondary uppercase tracking-wide ml-0.5">
                Nom
              </label>
              <input
                type="text"
                id="ticketName"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
                className="w-full bg-background-secondary border-px-05 border-border-tertiary rounded-md py-2.5 px-4 text-sm font-medium text-text-primary focus:border-border-secondary outline-none transition-colors placeholder:text-text-tertiary"
                placeholder="Nom du billet..."
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="ticketPrice" className="block text-xs font-medium text-text-secondary uppercase tracking-wide ml-0.5">
                Prix
              </label>
              <div className="relative">
                <DollarSign size={16} className="text-text-tertiary absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  id="ticketPrice"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  required
                  min="0"
                  step="0.01"
                  className="w-full pl-10 bg-background-secondary border-px-05 border-border-tertiary rounded-md py-2.5 px-4 text-sm font-medium text-text-primary focus:border-border-secondary outline-none transition-colors placeholder:text-text-tertiary"
                  placeholder="0.00"
                />
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <label htmlFor="ticketDescription" className="block text-xs font-medium text-text-secondary uppercase tracking-wide ml-0.5">
              Description
            </label>
            <textarea
              id="ticketDescription"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              rows={3}
              className="w-full bg-background-secondary border-px-05 border-border-tertiary rounded-md py-2.5 px-4 text-sm font-medium text-text-primary focus:border-border-secondary outline-none transition-colors resize-y placeholder:text-text-tertiary"
              placeholder="Description détaillée du billet..."
            ></textarea>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="ticketAvailableFrom" className="block text-xs font-medium text-text-secondary uppercase tracking-wide ml-0.5">
                Disponible à partir du
              </label>
              <input
                type="datetime-local"
                id="ticketAvailableFrom"
                value={newAvailableFrom}
                onChange={(e) => setNewAvailableFrom(e.target.value)}
                required
                className="w-full bg-background-secondary border-px-05 border-border-tertiary rounded-md py-2.5 px-4 text-sm font-medium text-text-primary focus:border-border-secondary outline-none transition-colors"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="ticketAvailableTo" className="block text-xs font-medium text-text-secondary uppercase tracking-wide ml-0.5">
                Disponible jusqu'au (optionnel)
              </label>
              <input
                type="datetime-local"
                id="ticketAvailableTo"
                value={newAvailableTo}
                onChange={(e) => setNewAvailableTo(e.target.value)}
                className="w-full bg-background-secondary border-px-05 border-border-tertiary rounded-md py-2.5 px-4 text-sm font-medium text-text-primary focus:border-border-secondary outline-none transition-colors"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label htmlFor="ticketQuantity" className="block text-xs font-medium text-text-secondary uppercase tracking-wide ml-0.5">
              Quantité (optionnel)
            </label>
            <input
              type="number"
              id="ticketQuantity"
              value={newQuantity}
              onChange={(e) => setNewQuantity(e.target.value)}
              min="0"
              step="1"
              className="w-full bg-background-secondary border-px-05 border-border-tertiary rounded-md py-2.5 px-4 text-sm font-medium text-text-primary focus:border-border-secondary outline-none transition-colors placeholder:text-text-tertiary"
              placeholder="Illimité"
            />
          </div>
          <button
            type="submit"
            disabled={isAdding}
            className="w-full flex justify-center py-2.5 px-4 bg-c-purple-600 text-white rounded-md text-sm font-medium hover:bg-c-purple-800 focus:outline-none disabled:opacity-50 transition-colors"
          >
            {isAdding ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Plus size={15} className="mr-2" />}
            {isAdding ? "Ajout en cours..." : "Ajouter le type de billet ↗"}
          </button>
        </form>
      </div>

      {/* Existing Ticket Types */}
      <div className="bg-background-primary border-px-05 border-border-tertiary rounded-lg overflow-hidden relative">
        <h2 className="text-xl font-medium text-text-primary p-6 border-b-px-05 border-b-border-tertiary">Types de billets existants</h2>
        {ticketTypes.length === 0 ? (
          <div className="p-16 text-center text-text-tertiary italic text-sm">Aucun type de billet ajouté pour le moment.</div>
        ) : (
          <ul className="divide-y divide-border-tertiary">
            {ticketTypes.map((item) => (
              <li key={item.id} className="p-4 hover:bg-background-secondary transition-colors">
                {editingTicketTypeId === item.id ? (
                  <div className="flex flex-col gap-3 p-4 bg-background-secondary rounded-lg border-px-05 border-border-secondary">
                    <input
                      type="text"
                      value={editedName}
                      onChange={(e) => setEditedName(e.target.value)}
                      className="w-full bg-background-primary border-px-05 border-border-tertiary rounded-md py-2 px-3 text-sm font-medium text-text-primary focus:border-border-secondary outline-none transition-colors"
                      placeholder="Nom du billet"
                    />
                    <div className="relative">
                      <DollarSign size={16} className="text-text-tertiary absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="number"
                        value={editedPrice}
                        onChange={(e) => setEditedPrice(e.target.value)}
                        className="w-full pl-10 bg-background-primary border-px-05 border-border-tertiary rounded-md py-2 px-3 text-sm font-medium text-text-primary focus:border-border-secondary outline-none transition-colors"
                      />
                    </div>
                    <textarea
                      value={editedDescription}
                      onChange={(e) => setEditedDescription(e.target.value)}
                      rows={2}
                      className="w-full bg-background-primary border-px-05 border-border-tertiary rounded-md py-2 px-3 text-sm font-medium text-text-primary focus:border-border-secondary outline-none transition-colors resize-y"
                      placeholder="Description"
                    ></textarea>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                            type="datetime-local"
                            value={editedAvailableFrom}
                            onChange={(e) => setEditedAvailableFrom(e.target.value)}
                            className="w-full bg-background-primary border-px-05 border-border-tertiary rounded-md py-2 px-3 text-sm font-medium text-text-primary focus:border-border-secondary outline-none transition-colors"
                        />
                        <input
                            type="datetime-local"
                            value={editedAvailableTo}
                            onChange={(e) => setEditedAvailableTo(e.target.value)}
                            className="w-full bg-background-primary border-px-05 border-border-tertiary rounded-md py-2 px-3 text-sm font-medium text-text-primary focus:border-border-secondary outline-none transition-colors"
                        />
                     </div>
                    <input
                      type="number"
                      value={editedQuantity}
                      onChange={(e) => setEditedQuantity(e.target.value)}
                      className="w-full bg-background-primary border-px-05 border-border-tertiary rounded-md py-2 px-3 text-sm font-medium text-text-primary focus:border-border-secondary outline-none transition-colors"
                      placeholder="Quantité"
                    />
                    <div className="flex gap-2 mt-2">
                        <button
                        onClick={() => handleSaveEdit(item.id)}
                        className="flex-1 px-3 py-2 bg-text-success text-white rounded-md text-sm hover:bg-green-700 transition-colors"
                        >
                        Enregistrer
                        </button>
                        <button
                        onClick={handleCancelEdit}
                        className="flex-1 px-3 py-2 bg-background-secondary text-text-primary rounded-md text-sm hover:bg-background-tertiary transition-colors"
                        >
                        Annuler
                        </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                    <div>
                      <p className="text-lg font-medium text-text-primary">{item.name} - {item.price.toFixed(2)}€</p>
                      {item.description && <p className="text-sm text-text-secondary">{item.description}</p>}
                      <p className="text-sm text-text-tertiary mt-1">
                        Disponibilité: {new Date(item.availableFrom).toLocaleDateString('fr-FR')} - {item.availableTo ? new Date(item.availableTo).toLocaleDateString('fr-FR') : "Jusqu'à l'événement"}
                      </p>
                      {item.quantity !== null && <p className="text-sm text-text-tertiary">Quantité: {item.quantity}</p>}
                    </div>
                    <div className="flex gap-2 mt-4 sm:mt-0">
                      <button
                        onClick={() => handleEditClick(item)}
                        className="p-1.5 text-text-tertiary rounded-md hover:text-text-info hover:bg-background-secondary transition-colors"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDeleteTicketType(item.id)}
                        className="p-1.5 text-text-tertiary rounded-md hover:text-text-danger hover:bg-background-danger/20 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
