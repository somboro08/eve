'use client';

import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Event, Participant } from '../types';
import { Paperclip, Link, Send, User, X, FileText } from 'lucide-react';

export interface EmailDraft {
  subject: string;
  content: string;
  attachments: string[];
  links: string[];
  category: 'notification' | 'reminder' | 'marketing';
}

export interface ComposerSeed {
  key: string;
  subject: string;
  content: string;
  links?: string[];
  attachments?: string[];
  category?: 'notification' | 'reminder' | 'marketing';
}

interface EmailComposerProps {
  event: Event;
  selectedParticipants: Participant[];
  externalRecipients: { name: string; email: string }[];
  onSend: (emailData: EmailDraft) => Promise<{ ok: boolean; message?: string }>;
  onSaveDraft: (emailData: EmailDraft) => Promise<{ ok: boolean; message?: string }>;
  onRemoveParticipant: (participantId: string) => void;
  onRemoveExternalRecipient: (email: string) => void;
  seed?: ComposerSeed | null;
}

const CATEGORY_OPTIONS: { value: EmailDraft['category']; label: string }[] = [
  { value: 'notification', label: 'Notification' },
  { value: 'reminder', label: 'Rappel' },
  { value: 'marketing', label: 'Marketing' },
];

function fileNameFromUrl(url: string) {
  try {
    return decodeURIComponent(url.split('/').pop() || url);
  } catch {
    return url;
  }
}

export default function EmailComposer({
  event,
  selectedParticipants,
  externalRecipients,
  onSend,
  onSaveDraft,
  onRemoveParticipant,
  onRemoveExternalRecipient,
  seed,
}: EmailComposerProps) {
  const [subject, setSubject] = useState(`Mise à jour - ${event.title}`);
  const [content, setContent] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);
  const [links, setLinks] = useState<string[]>(['']);
  const [category, setCategory] = useState<EmailDraft['category']>('notification');
  const [isLoading, setIsLoading] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const totalRecipients = selectedParticipants.length + externalRecipients.length;

  useEffect(() => {
    setSubject(`Mise à jour - ${event.title}`);
  }, [event.id, event.title]);

  useEffect(() => {
    if (!seed) return;
    setSubject(seed.subject);
    setContent(seed.content);
    setLinks(seed.links && seed.links.length > 0 ? seed.links : ['']);
    setAttachments(seed.attachments ?? []);
    setCategory(seed.category ?? 'notification');
  }, [seed?.key]);

  const handleAddLink = () => {
    setLinks([...links, '']);
  };

  const handleLinkChange = (index: number, value: string) => {
    const newLinks = [...links];
    newLinks[index] = value;
    setLinks(newLinks.filter((link, linkIndex) => link || linkIndex === 0));
  };

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append('file', file);
        const response = await fetch('/api/upload', { method: 'POST', body: formData });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.url) {
          throw new Error(data.error || `Téléversement impossible pour ${file.name}.`);
        }
        const absoluteUrl = String(data.url).startsWith('http')
          ? data.url
          : `${window.location.origin}${data.url}`;
        setAttachments((current) => [...current, absoluteUrl]);
      }
      toast.success('Pièce(s) jointe(s) ajoutée(s).');
    } catch (uploadError: any) {
      toast.error(uploadError?.message || 'Téléversement impossible.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const buildDraft = (): EmailDraft => ({
    subject: subject.trim(),
    content: content.trim(),
    attachments,
    links: links.filter((link) => link.trim()),
    category,
  });

  const validate = () => {
    if (!subject.trim() || !content.trim()) {
      toast.error('Veuillez renseigner le sujet et le contenu.');
      return false;
    }
    if (totalRecipients === 0) {
      toast.error('Veuillez sélectionner au moins un destinataire.');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validate() || isLoading) return;
    setIsLoading(true);
    try {
      const result = await onSend(buildDraft());
      if (result.ok) {
        setContent('');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!subject.trim() || !content.trim()) {
      toast.error('Renseignez le sujet et le contenu avant d’enregistrer.');
      return;
    }
    setIsSavingDraft(true);
    try {
      await onSaveDraft(buildDraft());
    } finally {
      setIsSavingDraft(false);
    }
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
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center">
            <User className="w-5 h-5 text-blue-600 mr-2" />
            <span className="text-sm font-cabin font-medium text-gray-700">Destinataires :</span>
            <span className="ml-2 text-sm text-blue-700 font-cabin font-semibold">
              {totalRecipients} sélectionné(s)
            </span>
          </div>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value as EmailDraft['category'])}
            className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm"
          >
            {CATEGORY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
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
            <div className="text-sm text-gray-500 italic">Aucun destinataire sélectionné.</div>
          )}
        </div>
      </div>

      {/* Formulaire */}
      <div className="p-6 space-y-6">
        {/* Sujet */}
        <div>
          <label className="block text-sm font-cabin font-medium text-gray-700 mb-2">
            Sujet de l&apos;email *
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
            <label className="text-sm text-blue-600 hover:text-blue-800 font-medium cursor-pointer">
              {isUploading ? 'Téléversement...' : '+ Ajouter un fichier'}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className="hidden"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg,.webp"
                onChange={(event) => handleFileUpload(event.target.files)}
              />
            </label>
          </div>

          {attachments.length > 0 ? (
            <div className="space-y-2">
              {attachments.map((file, index) => (
                <div key={`${file}-${index}`} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="flex items-center gap-2 text-sm text-gray-700 min-w-0">
                    <FileText className="w-4 h-4 shrink-0 text-gray-500" />
                    <span className="truncate">{fileNameFromUrl(file)}</span>
                  </span>
                  <button
                    onClick={() => setAttachments((current) => current.filter((_, i) => i !== index))}
                    className="text-red-500 hover:text-red-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 border-2 border-dashed border-gray-300 rounded-lg">
              <Paperclip className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600">
                Ajoutez des fichiers depuis votre ordinateur
              </p>
              <p className="text-xs text-gray-500 mt-1">PDF, Word, Excel, Images</p>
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
        <div className="flex flex-wrap justify-end gap-3 pt-6 border-t border-gray-200">
          <button
            onClick={handleSaveDraft}
            disabled={isSavingDraft || isLoading}
            className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            {isSavingDraft ? 'Enregistrement...' : 'Enregistrer comme brouillon'}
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
                Envoyer l&apos;email
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
