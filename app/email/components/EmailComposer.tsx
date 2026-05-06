'use client';

import { useState } from 'react';
import { Event, Participant } from '../types';
import { Paperclip, Link, Send, User, X } from 'lucide-react';

interface EmailComposerProps {
  event: Event;
  selectedParticipants: Participant[];
  externalRecipients: { name: string; email: string }[];
  onSend: (emailData: any) => void;
  onRemoveParticipant: (participantId: string) => void;
  onRemoveExternalRecipient: (email: string) => void;
}

export default function EmailComposer({ 
  event, 
  selectedParticipants, 
  externalRecipients,
  onSend,
  onRemoveParticipant,
  onRemoveExternalRecipient
}: EmailComposerProps) {
  const [subject, setSubject] = useState(`Mise à jour - ${event.title}`);
  const [content, setContent] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);
  const [links, setLinks] = useState<string[]>(['']);
  const [isLoading, setIsLoading] = useState(false);

  const totalRecipients = selectedParticipants.length + externalRecipients.length;

  const handleAddLink = () => {
    setLinks([...links, '']);
  };

  const handleLinkChange = (index: number, value: string) => {
    const newLinks = [...links];
    newLinks[index] = value;
    setLinks(newLinks.filter(link => link || index === 0));
  };

  const handleSubmit = () => {
    if (!subject.trim() || !content.trim()) {
      alert('Veuillez remplir le sujet et le contenu');
      return;
    }

    if (totalRecipients === 0) {
      alert('Veuillez sélectionner au moins un destinataire');
      return;
    }

    setIsLoading(true);
    onSend({
      subject,
      content,
      attachments,
      links: links.filter(link => link.trim()),
    });

    setTimeout(() => setIsLoading(false), 1000);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
      {/* Header */}
      <div className="border-b border-gray-200 px-6 py-4">
        <h2 className="text-lg font-oxanium font-semibold text-gray-900">Composer un email</h2>
        <p className="text-sm text-gray-600 mt-1">
          Rédigez votre message pour les participants sélectionnés
        </p>
      </div>

      {/* Destinataires */}
      <div className="px-6 py-4 border-b border-gray-200 bg-blue-50">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center">
            <User className="w-5 h-5 text-blue-600 mr-2" />
            <span className="text-sm font-cabin font-medium text-gray-700">Destinataires:</span>
            <span className="ml-2 text-sm text-blue-700 font-cabin font-semibold">
              {totalRecipients} destinataire(s) sélectionné(s)
            </span>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {selectedParticipants.map((participant) => (
            <div
              key={participant.id}
              className="flex items-center bg-white border border-gray-300 rounded-full px-3 py-1"
            >
              <img
                src={participant.avatar}
                alt={participant.name}
                className="w-6 h-6 rounded-full mr-2"
              />
              <span className="text-sm font-nunito text-gray-700">{participant.name}</span>
              <button
                onClick={() => onRemoveParticipant(participant.id)}
                className="ml-2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}

          {externalRecipients.map((recipient) => (
            <div
              key={recipient.email}
              className="flex items-center bg-white border border-dashed border-gray-400 rounded-full px-3 py-1"
            >
              <User className="w-6 h-6 rounded-full mr-2 p-1 bg-gray-200 text-gray-500" />
              <span className="text-sm font-nunito text-gray-700">{recipient.name}</span>
              <button
                onClick={() => onRemoveExternalRecipient(recipient.email)}
                className="ml-2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
          
          {totalRecipients === 0 && (
            <div className="text-sm text-gray-500 italic">
              Aucun destinataire sélectionné.
            </div>
          )}
        </div>
      </div>

      {/* Formulaire */}
      <div className="p-6 space-y-6">
        {/* Sujet */}
        <div>
          <label className="block text-sm font-cabin font-medium text-gray-700 mb-2">
            Sujet de l'email *
          </label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            placeholder="Entrez le sujet de votre email..."
          />
        </div>

        {/* Contenu */}
        <div>
          <label className="block text-sm font-cabin font-medium text-gray-700 mb-2">
            Contenu du message *
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={8}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
            placeholder="Rédigez votre message ici..."
          />
        </div>

        {/* Pièces jointes */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="flex items-center text-sm font-cabin font-medium text-gray-700">
              <Paperclip className="w-4 h-4 mr-2" />
              Pièces jointes
            </label>
            <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
              + Ajouter un fichier
            </button>
          </div>
          
          {attachments.length > 0 ? (
            <div className="space-y-2">
              {attachments.map((file, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-700">{file}</span>
                  <button className="text-red-500 hover:text-red-700">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 border-2 border-dashed border-gray-300 rounded-lg">
              <Paperclip className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600">
                Glissez-déposez des fichiers ou cliquez pour télécharger
              </p>
              <p className="text-xs text-gray-500 mt-1">PDF, Word, Excel, Images (max. 10MB)</p>
            </div>
          )}
        </div>

        {/* Liens */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="flex items-center text-sm font-cabin font-medium text-gray-700">
              <Link className="w-4 h-4 mr-2" />
              Liens à inclure
            </label>
            <button
              onClick={handleAddLink}
              className="text-sm text-blue-600 hover:text-blue-800 font-medium"
            >
              + Ajouter un lien
            </button>
          </div>
          
          <div className="space-y-3">
            {links.map((link, index) => (
              <div key={index} className="flex items-center">
                <input
                  type="url"
                  value={link}
                  onChange={(e) => handleLinkChange(index, e.target.value)}
                  placeholder="https://exemple.com"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
                {index > 0 && (
                  <button
                    onClick={() => handleLinkChange(index, '')}
                    className="ml-2 text-red-500 hover:text-red-700"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
          <button className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
            Enregistrer comme brouillon
          </button>
          <button
            onClick={handleSubmit}
            disabled={isLoading || totalRecipients === 0}
            className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Envoi en cours...
              </>
            ) : (
              <>
                <Send className="w-5 h-5 mr-2" />
                Envoyer l'email
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}