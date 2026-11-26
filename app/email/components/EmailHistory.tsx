'use client';

import { useState } from 'react';
import { Email } from '../types';
import { Mail, Clock, CheckCircle, XCircle, FileText, Trash2, ChevronDown, RefreshCcw } from 'lucide-react';

interface EmailHistoryProps {
  emails: Email[];
  onReuse?: (email: Email) => void;
  onDelete?: (emailId: string) => void;
}

type HistoryFilter = 'all' | 'sent' | 'draft' | 'failed';

export default function EmailHistory({ emails, onReuse, onDelete }: EmailHistoryProps) {
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredEmails = filter === 'all' ? emails : emails.filter((email) => email.status === filter);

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

  const filters: { value: HistoryFilter; label: string }[] = [
    { value: 'all', label: 'Tous' },
    { value: 'sent', label: 'Envoyés' },
    { value: 'draft', label: 'Brouillons' },
    { value: 'failed', label: 'Échoués' },
  ];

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
        <div className="flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item.value}
              onClick={() => setFilter(item.value)}
              className={`px-3 py-1.5 text-sm rounded-full font-cabin transition-colors ${
                filter === item.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Liste des emails */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-4">
          {filteredEmails.map((email) => {
            const isExpanded = expandedId === email.id;
            return (
              <div
                key={email.id}
                className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors"
              >
                <div className="flex items-start justify-between mb-3 gap-2">
                  <div className="flex items-start space-x-3 min-w-0">
                    {getStatusIcon(email.status)}
                    <div className="min-w-0">
                      <h4 className="font-cabin font-medium text-gray-900 line-clamp-2">
                        {email.subject}
                      </h4>
                      <p className="text-sm font-nunito text-gray-600 mt-1 truncate">
                        De : {email.sender}
                      </p>
                    </div>
                  </div>
                  {email.category && (
                    <span className={`text-xs px-2 py-1 rounded-full shrink-0 ${getCategoryColor(email.category)}`}>
                      {email.category === 'notification' && 'Notification'}
                      {email.category === 'reminder' && 'Rappel'}
                      {email.category === 'marketing' && 'Marketing'}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between text-sm text-gray-600">
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    <span className="font-nunito">
                      {new Date(email.sentAt).toLocaleDateString('fr-FR')}
                    </span>
                    <span className="mx-2 font-nunito">•</span>
                    <span className="font-nunito">
                      {new Date(email.sentAt).toLocaleTimeString('fr-FR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <span className="font-cabin font-medium">
                    {email.recipients.length} destinataire(s)
                  </span>
                </div>

                {email.status === 'failed' && email.error && (
                  <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                    {email.error}
                  </p>
                )}

                {isExpanded && (
                  <div className="mt-4 space-y-3 border-t border-gray-100 pt-3">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">Message</p>
                      <p className="whitespace-pre-wrap text-sm text-gray-700">{email.content}</p>
                    </div>
                    {email.recipients.length > 0 && (
                      <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">Destinataires</p>
                        <p className="text-sm text-gray-700 break-words">{email.recipients.join(', ')}</p>
                      </div>
                    )}
                    {email.links && email.links.length > 0 && (
                      <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">Liens</p>
                        <ul className="space-y-1">
                          {email.links.map((link) => (
                            <li key={link}>
                              <a href={link} target="_blank" rel="noreferrer" className="text-sm text-blue-600 underline break-all">
                                {link}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {email.attachments && email.attachments.length > 0 && (
                      <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">Pièces jointes</p>
                        <ul className="space-y-1">
                          {email.attachments.map((attachment) => (
                            <li key={attachment}>
                              <a
                                href={attachment}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-2 text-sm text-blue-600 underline break-all"
                              >
                                <FileText className="w-4 h-4 shrink-0" />
                                {attachment.split('/').pop()}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : email.id)}
                    className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 font-cabin font-medium"
                  >
                    {isExpanded ? 'Masquer' : 'Voir détails'}
                    <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  </button>
                  {onReuse && (
                    <button
                      onClick={() => onReuse(email)}
                      className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-800 font-cabin font-medium"
                    >
                      <RefreshCcw className="w-3.5 h-3.5" />
                      Réutiliser
                    </button>
                  )}
                  {onDelete && (
                    <button
                      onClick={() => onDelete(email.id)}
                      className="inline-flex items-center gap-1 text-sm text-red-600 hover:text-red-800 font-cabin font-medium"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Supprimer
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {filteredEmails.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <Mail className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-lg font-oxanium font-medium text-gray-900 mb-2">
              Aucun email
            </h3>
            <p className="text-gray-600 font-nunito">
              Aucun email ne correspond à ce filtre pour cet événement.
            </p>
          </div>
        )}
      </div>

      {/* Statistiques */}
      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-lg font-oxanium font-semibold text-gray-900">
              {emails.filter((email) => email.status === 'sent').length}
            </div>
            <div className="text-sm font-nunito text-gray-600">Envoyés</div>
          </div>
          <div>
            <div className="text-lg font-oxanium font-semibold text-gray-900">
              {emails.filter((email) => email.status === 'draft').length}
            </div>
            <div className="text-sm font-nunito text-gray-600">Brouillons</div>
          </div>
          <div>
            <div className="text-lg font-oxanium font-semibold text-gray-900">
              {emails.filter((email) => email.status === 'failed').length}
            </div>
            <div className="text-sm font-nunito text-gray-600">Échoués</div>
          </div>
        </div>
      </div>
    </div>
  );
}
