'use client';

import { Event } from '../types';
import { ChevronDown, Search } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';

interface EventSidebarProps {
  events: Event[];
  selectedEvent: Event | null;
  onEventSelect: (event: Event) => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
}

export default function EventSidebar({
  events,
  selectedEvent,
  onEventSelect,
  searchTerm,
  onSearchChange,
}: EventSidebarProps) {
  const [expandedEvent, setExpandedEvent] = useState<string | null>(null);

  const filteredEvents = events.filter(event =>
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming': return 'bg-blue-100 text-blue-800';
      case 'ongoing': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xl">EVE</span>
          </div>
          <div>
            <h1 className="text-xl font-oxanium font-bold text-gray-900">EVE Platform</h1>
            <p className="text-sm font-nunito text-gray-600">Gestion des Événements</p>
          </div>
        </div>
      </div>

      {/* Barre de recherche */}
      <div className="p-4 border-b border-gray-200">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Rechercher un événement..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>

      {/* Liste des événements */}
      <div className="flex-1 overflow-y-auto p-4">
        <h2 className="text-sm font-cabin font-semibold text-gray-500 uppercase tracking-wider mb-4">
          Mes Événements ({filteredEvents.length})
        </h2>
        
        <div className="space-y-3">
          {filteredEvents.map((event) => (
            <div
              key={event.id}
              className={`border rounded-lg transition-all duration-200 ${
                selectedEvent?.id === event.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              {/* Header de l'événement */}
              <div
                className="p-4 cursor-pointer"
                onClick={() => onEventSelect(event)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-cabin font-semibold text-gray-900 line-clamp-1">
                        {event.title}
                      </h3>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedEvent(expandedEvent === event.id ? null : event.id);
                        }}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <ChevronDown
                          className={`w-5 h-5 transform transition-transform ${
                            expandedEvent === event.id ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>
                    
                    <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                      {event.description}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">
                        {event.startDate} → {event.endDate}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded-full font-cabin ${getStatusColor(event.status)}`}>
                        {event.status === 'upcoming' && 'À venir'}
                        {event.status === 'ongoing' && 'En cours'}
                        {event.status === 'completed' && 'Terminé'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Détails supplémentaires (dropdown) */}
              {expandedEvent === event.id && (
                <div className="px-4 pb-4 border-t border-gray-200 pt-4">
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center text-gray-600">
                      <span className="font-cabin font-medium mr-2">Lieu:</span>
                      <span>{event.location}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <span className="font-cabin font-medium mr-2">Organisateur:</span>
                      <span>{event.organizer}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <span className="font-cabin font-medium mr-2">Catégorie:</span>
                      <span className="px-2 py-1 bg-gray-100 rounded text-gray-800">
                        {event.category}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {filteredEvents.length === 0 && (
          <div className="text-center py-8">
            <div className="text-gray-400 mb-3">
              <Search className="w-12 h-12 mx-auto" />
            </div>
            <p className="text-gray-600">Aucun événement trouvé</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span className="font-cabin">Total: {events.length} événements</span>
          <Link
            href="/events/new"
            className="text-blue-600 hover:text-blue-800 font-cabin font-medium"
          >
            + Nouvel événement
          </Link>
        </div>
      </div>
    </div>
  );
}