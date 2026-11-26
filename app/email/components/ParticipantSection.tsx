'use client';

import { Participant } from '../types';
import { Check, Mail, Building, Briefcase, Users, Award, Globe, ChevronDown, UserPlus, X } from 'lucide-react';
import { useState } from 'react';

interface ParticipantSectionProps {
  participants: Participant[];
  selectedParticipants: Participant[];
  onParticipantSelect: (participant: Participant) => void;
  externalRecipients: { name: string; email: string }[];
  onExternalRecipientsChange: (recipients: { name: string; email: string }[]) => void;
}

const roleConfig = {
  participant: { label: 'Participants', icon: Users, color: 'bg-teal-100 text-teal-800' },
  admin: { label: 'Administrateurs', icon: Users, color: 'bg-red-100 text-red-800' },
  staff: { label: 'Staff & Équipe', icon: Users, color: 'bg-blue-100 text-blue-800' },
  speaker: { label: 'Intervenants', icon: Award, color: 'bg-purple-100 text-purple-800' },
  sponsor: { label: 'Sponsors', icon: Briefcase, color: 'bg-green-100 text-green-800' },
  vendor: { label: 'Prestataires', icon: Building, color: 'bg-yellow-100 text-yellow-800' },
  company: { label: 'Sociétés & Entreprises', icon: Building, color: 'bg-indigo-100 text-indigo-800' },
  government: { label: 'Ministères & Gouvernement', icon: Globe, color: 'bg-gray-100 text-gray-800' },
};

export default function ParticipantSection({
  participants,
  selectedParticipants,
  onParticipantSelect,
  externalRecipients,
  onExternalRecipientsChange,
}: ParticipantSectionProps) {
  const [isSectionOpen, setIsSectionOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<string[]>(['participant', 'admin', 'staff']);
  const [isAddRecipientOpen, setIsAddRecipientOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');

  const toggleCategory = (role: string) => {
    setExpandedCategories(prev =>
      prev.includes(role)
        ? prev.filter(r => r !== role)
        : [...prev, role]
    );
  };

  const handleAddRecipient = () => {
    if (newName && newEmail && !externalRecipients.some(r => r.email === newEmail)) {
      onExternalRecipientsChange([...externalRecipients, { name: newName, email: newEmail }]);
      setNewName('');
      setNewEmail('');
    }
  };

  const handleRemoveRecipient = (email: string) => {
    onExternalRecipientsChange(externalRecipients.filter(r => r.email !== email));
  };

  const filteredParticipants = participants.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.company?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const groupedParticipants = filteredParticipants.reduce((acc, participant) => {
    if (!acc[participant.role]) {
      acc[participant.role] = [];
    }
    acc[participant.role].push(participant);
    return acc;
  }, {} as Record<string, Participant[]>);

  const isParticipantSelected = (participantId: string) => {
    return selectedParticipants.some(p => p.id === participantId);
  };
  
  const totalSelected = selectedParticipants.length + externalRecipients.length;

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
      {/* Header */}
      <button
        onClick={() => setIsSectionOpen(!isSectionOpen)}
        className="w-full border-b border-gray-200 px-6 py-4 text-left"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-oxanium font-semibold text-gray-900">Participants</h2>
            <p className="text-sm font-nunito text-gray-600 mt-1">
              Sélectionnez les destinataires pour votre email
            </p>
          </div>
          <div className="flex items-center">
            <div className="w-full sm:w-64">
              <input
                type="text"
                placeholder="Rechercher un participant..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onClick={(e) => e.stopPropagation()} // Prevent closing when clicking input
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>
            <ChevronDown
              className={`ml-4 w-5 h-5 text-gray-400 transform transition-transform ${
                isSectionOpen ? 'rotate-180' : ''
              }`}
            />
          </div>
        </div>
      </button>

      {isSectionOpen && (
        <>
          {/* Liste des catégories */}
          <div className="p-6">
            <div className="space-y-6">
              {Object.entries(roleConfig).map(([role, config]) => {
                const roleParticipants = groupedParticipants[role] || [];
                const Icon = config.icon;
                const isExpanded = expandedCategories.includes(role);
                const selectedCount = roleParticipants.filter(p => 
                  isParticipantSelected(p.id)
                ).length;

                if (roleParticipants.length === 0) return null;

                return (
                  <div key={role} className="border border-gray-200 rounded-lg overflow-hidden">
                    {/* Header de catégorie */}
                    <button
                      onClick={() => toggleCategory(role)}
                      className="w-full px-5 py-4 bg-gray-50 hover:bg-gray-100 transition-colors flex items-center justify-between"
                    >
                      <div className="flex items-center">
                        <div className={`p-2 rounded-lg ${config.color}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="ml-4 text-left">
                          <h3 className="font-cabin font-semibold text-gray-900">{config.label}</h3>
                          <p className="text-sm text-gray-600">
                            {roleParticipants.length} participant(s) • {selectedCount} sélectionné(s)
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center">
                        {selectedCount > 0 && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mr-3">
                            {selectedCount} sélectionné(s)
                          </span>
                        )}
                        <svg
                          className={`w-5 h-5 text-gray-400 transform transition-transform ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </button>

                    {/* Liste des participants */}
                    {isExpanded && (
                      <div className="p-5 bg-white">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {roleParticipants.map((participant) => {
                            const isSelected = isParticipantSelected(participant.id);
                            
                            return (
                              <div
                                key={participant.id}
                                className={`border rounded-lg p-4 cursor-pointer transition-all ${
                                  isSelected
                                    ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-100'
                                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                }`}
                                onClick={() => onParticipantSelect(participant)}
                              >
                                <div className="flex items-start justify-between">
                                  <div className="flex items-start">
                                    <div className="relative">
                                      <img
                                        src={participant.avatar}
                                        alt={participant.name}
                                        className="w-12 h-12 rounded-lg object-cover"
                                      />
                                      {isSelected && (
                                        <div className="absolute -top-1 -right-1 bg-blue-600 rounded-full p-1">
                                          <Check className="w-3 h-3 text-white" />
                                        </div>
                                      )}
                                    </div>
                                    <div className="ml-4">
                                      <h4 className="font-medium text-gray-900">{participant.name}</h4>
                                      <p className="text-sm text-gray-600">{participant.title}</p>
                                      {participant.company && (
                                        <p className="text-sm text-gray-500">{participant.company}</p>
                                      )}
                                      <div className="flex items-center mt-2 text-sm text-gray-500">
                                        <Mail className="w-4 h-4 mr-1" />
                                        <span className="truncate">{participant.email}</span>
                                      </div>
                                    </div>
                                  </div>
                                  
                                  <div className="flex items-center">
                                    <div className={`text-xs px-2 py-1 rounded-full ${config.color}`}>
                                      {config.label.split(' ')[0]}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {filteredParticipants.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <Users className="w-16 h-16 mx-auto" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Aucun participant trouvé
                </h3>
                <p className="text-gray-600">
                  {searchTerm
                    ? 'Aucun participant ne correspond à votre recherche'
                    : 'Aucun participant dans cet événement'}
                </p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-gray-200 px-6 py-4 bg-gray-50">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                <span className="font-medium">{totalSelected}</span> destinataire(s) sélectionné(s)
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    // This needs adjustment to not select external recipients
                  }}
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                  Tout sélectionner
                </button>
                <button
                  onClick={() => {
                    // This needs adjustment to not deselect external recipients
                    selectedParticipants.forEach(onParticipantSelect);
                  }}
                  className="text-sm text-gray-600 hover:text-gray-800 font-medium"
                >
                  Tout désélectionner
                </button>
              </div>
            </div>
            
            {/* Add Recipient Section */}
            <div className="mt-4 pt-4 border-t border-gray-200">
              <button
                onClick={() => setIsAddRecipientOpen(!isAddRecipientOpen)}
                className="w-full flex items-center justify-between text-sm font-medium text-gray-700 hover:text-black"
              >
                <div className="flex items-center">
                  <UserPlus className="w-4 h-4 mr-2" />
                  <span>Ajouter un destinataire externe</span>
                </div>
                <ChevronDown className={`w-4 h-4 transform transition-transform ${isAddRecipientOpen ? 'rotate-180' : ''}`} />
              </button>

              {isAddRecipientOpen && (
                <div className="mt-4 space-y-4">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Nom du destinataire"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      className="flex-1 w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <input
                      type="email"
                      placeholder="email@example.com"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      className="flex-1 w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <button
                      onClick={handleAddRecipient}
                      className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      Ajouter
                    </button>
                  </div>

                  {externalRecipients.length > 0 && (
                    <div className="p-3 bg-gray-100 rounded-md">
                      <h4 className="text-xs font-cabin font-semibold text-gray-600 uppercase mb-2">Destinataires Externes</h4>
                      <ul className="space-y-2">
                        {externalRecipients.map((recipient) => (
                          <li key={recipient.email} className="flex items-center justify-between bg-white p-2 rounded-md border border-gray-200">
                            <div>
                              <p className="text-sm font-medium text-gray-800">{recipient.name}</p>
                              <p className="text-xs text-gray-500">{recipient.email}</p>
                            </div>
                            <button onClick={() => handleRemoveRecipient(recipient.email)} className="p-1 text-gray-400 hover:text-red-600 rounded-full hover:bg-red-50">
                              <X className="w-4 h-4" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}