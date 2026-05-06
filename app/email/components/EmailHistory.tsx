'use client';

import { Email } from '../types';
import { Mail, Clock, CheckCircle, XCircle, FileText } from 'lucide-react';

interface EmailHistoryProps {
  emails: Email[];
}

export default function EmailHistory({ emails }: EmailHistoryProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'draft':
        return <FileText className="w-5 h-5 text-gray-500" />;
      default:
        return <Mail className="w-5 h-5 text-gray-500" />;
    }
  };

  const getCategoryColor = (category?: string) => {
    switch (category) {
      case 'notification':
        return 'bg-blue-100 text-blue-800';
      case 'reminder':
        return 'bg-yellow-100 text-yellow-800';
      case 'marketing':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Mail className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-lg font-oxanium font-semibold text-gray-900">Historique des Emails</h2>
            <p className="text-sm font-nunito text-gray-600 mt-1">
              Communications envoyées pour cet événement
            </p>
          </div>
        </div>
      </div>

      {/* Filtres */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex space-x-2">
          {['all', 'sent', 'draft', 'failed'].map((filter) => (
            <button
              key={filter}
              className="px-3 py-1.5 text-sm rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 font-cabin"
            >
              {filter === 'all' && 'Tous'}
              {filter === 'sent' && 'Envoyés'}
              {filter === 'draft' && 'Brouillons'}
              {filter === 'failed' && 'Échoués'}
            </button>
          ))}
        </div>
      </div>

      {/* Liste des emails */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-4">
          {emails.map((email) => (
            <div
              key={email.id}
              className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-start space-x-3">
                  {getStatusIcon(email.status)}
                  <div>
                    <h4 className="font-cabin font-medium text-gray-900 line-clamp-1">
                      {email.subject}
                    </h4>
                    <p className="text-sm font-nunito text-gray-600 mt-1">
                      De: {email.sender}
                    </p>
                  </div>
                </div>
                {email.category && (
                  <span className={`text-xs px-2 py-1 rounded-full ${getCategoryColor(email.category)}`}>
                    {email.category === 'notification' && 'Notification'}
                    {email.category === 'reminder' && 'Rappel'}
                    {email.category === 'marketing' && 'Marketing'}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between text-sm text-gray-600">
                <div className="flex items-center">
                  <Clock className="w-4 h-4 mr-1" />
                  <span className="font-nunito">{new Date(email.sentAt).toLocaleDateString('fr-FR')}</span>
                  <span className="mx-2 font-nunito">•</span>
                  <span className="font-nunito">{new Date(email.sentAt).toLocaleTimeString('fr-FR', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}</span>
                </div>
                <span className="font-cabin font-medium">
                  {email.recipients.length} destinataire(s)
                </span>
              </div>

              {email.attachments && email.attachments.length > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <div className="flex items-center text-sm font-nunito text-gray-600">
                    <FileText className="w-4 h-4 mr-2" />
                    <span>{email.attachments.length} pièce(s) jointe(s)</span>
                  </div>
                </div>
              )}

              <div className="mt-4 flex space-x-2">
                <button className="text-sm text-blue-600 hover:text-blue-800 font-cabin font-medium">
                  Voir détails
                </button>
                <button className="text-sm text-gray-600 hover:text-gray-800 font-cabin font-medium">
                  Réutiliser
                </button>
              </div>
            </div>
          ))}
        </div>

        {emails.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <Mail className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-lg font-oxanium font-medium text-gray-900 mb-2">
              Aucun email envoyé
            </h3>
            <p className="text-gray-600 font-nunito">
              Aucun email n'a été envoyé pour cet événement
            </p>
          </div>
        )}
      </div>

      {/* Statistiques */}
      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-lg font-oxanium font-semibold text-gray-900">
              {emails.filter(e => e.status === 'sent').length}
            </div>
            <div className="text-sm font-nunito text-gray-600">Envoyés</div>
          </div>
          <div>
            <div className="text-lg font-oxanium font-semibold text-gray-900">
              {emails.filter(e => e.status === 'draft').length}
            </div>
            <div className="text-sm font-nunito text-gray-600">Brouillons</div>
          </div>
          <div>
            <div className="text-lg font-oxanium font-semibold text-gray-900">
              {emails.filter(e => e.status === 'failed').length}
            </div>
            <div className="text-sm font-nunito text-gray-600">Échoués</div>
          </div>
        </div>
      </div>
    </div>
  );
}