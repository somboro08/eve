'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useSession } from 'next-auth/react';
import { BarChart3, CheckCircle2, ExternalLink, FileText, Loader2, MessageSquare, Send, Sparkles, X } from 'lucide-react';
import type { FormConfig } from '@/app/formbuilder/types/form-types';
import { normalizeGeneratedFormConfig } from '@/app/formbuilder/utils/ai-form-config';

type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  formConfig?: FormConfig;
  formId?: string;
  draftRevision?: number;
};

type AssistantReply = {
  intent: 'general' | 'form_proposal' | 'form_update';
  message: string;
  formConfig: FormConfig | null;
};

const welcomeMessage: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content: "Bonjour ! Je suis l'assistant EventFlow. Pose-moi une question ou explique-moi le formulaire que tu veux créer. Nous pourrons ajuster ses champs ensemble avant que tu confirmes sa création.",
  timestamp: new Date().toISOString(),
};

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

function isExplicitCreationConfirmation(value: string) {
  const normalized = value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ').replace(/[.,!?]/g, ' ').replace(/\s+/g, ' ').trim();
  return /^(oui( je)? (valide|confirme|cree( le| ce)? formulaire)|ok(ay)?( je)? (valide|confirme|cree( le| ce)? formulaire)|je (valide|confirme)|creer (le|ce) formulaire|c est bon( je)? (valide|confirme|cree (le|ce) formulaire))$/.test(normalized);
}

export default function AISidebar({ onClose }: { onClose?: () => void }) {
  const { status } = useSession();
  const [messages, setMessages] = useState<ChatMessage[]>([welcomeMessage]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [draft, setDraft] = useState<FormConfig | null>(null);
  const [draftRevision, setDraftRevision] = useState<number | null>(null);
  const [error, setError] = useState('');
  const conversationRef = useRef<HTMLDivElement>(null);
  const draftRevisionCounter = useRef(0);

  useEffect(() => {
    conversationRef.current?.scrollTo({ top: conversationRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isTyping]);

  const appendAssistant = (message: Omit<ChatMessage, 'id' | 'timestamp' | 'role'>) => {
    setMessages((current) => [...current, {
      id: crypto.randomUUID(),
      role: 'assistant',
      timestamp: new Date().toISOString(),
      ...message,
    }]);
  };

  const createConfirmedForm = async () => {
    if (!draft || isCreating || status !== 'authenticated') return;
    setIsCreating(true);
    setError('');
    try {
      const response = await fetch('/api/forms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: draft.title, content: draft }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || payload.message || 'Le formulaire n’a pas pu être créé.');

      const createdId = String(payload.id || '');
      if (!createdId) throw new Error('Le serveur n’a pas renvoyé l’identifiant du formulaire.');
      const title = draft.title;
      setDraft(null);
      setDraftRevision(null);
      appendAssistant({
        content: `C’est prêt : « ${title} » a été créé en brouillon. Tu peux le publier depuis le builder avant de partager le lien aux répondants.`,
        formId: createdId,
      });
    } catch (creationError) {
      setError(creationError instanceof Error ? creationError.message : 'Une erreur est survenue pendant la création.');
    } finally {
      setIsCreating(false);
    }
  };

  const sendMessage = async (rawContent: string) => {
    const content = rawContent.trim();
    if (!content || isTyping || isCreating) return;
    if (status === 'loading') return;
    if (status !== 'authenticated') {
      setError('Connecte-toi pour discuter avec l’assistant et créer des formulaires.');
      return;
    }

    setInput('');
    setError('');
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    if (draft && isExplicitCreationConfirmation(content)) {
      void createConfirmedForm();
      return;
    }
    setIsTyping(true);

    try {
      const response = await fetch('/api/ai/generate-form', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages.slice(-16).map(({ role, content: messageContent }) => ({ role, content: messageContent })),
          currentDraft: draft,
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || 'L’assistant n’a pas pu répondre. Réessaie.');

      const reply = payload as AssistantReply;
      let proposedForm: FormConfig | undefined;
      let revision: number | undefined;
      if (reply.formConfig && (reply.intent === 'form_proposal' || reply.intent === 'form_update')) {
        proposedForm = normalizeGeneratedFormConfig(reply.formConfig);
        revision = ++draftRevisionCounter.current;
        setDraft(proposedForm);
        setDraftRevision(revision);
      }
      appendAssistant({
        content: typeof reply.message === 'string' ? reply.message : 'Voici ce que je te propose. Qu’aimerais-tu ajuster ?',
        ...(proposedForm ? { formConfig: proposedForm, draftRevision: revision } : {}),
      });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Impossible de joindre l’assistant.');
    } finally {
      setIsTyping(false);
    }
  };

  const publicBaseUrl = typeof window === 'undefined' ? '' : window.location.origin;

  return (
    <aside className="fixed right-0 top-0 z-[100] flex h-dvh w-full max-w-[440px] flex-col border-l border-border-tertiary bg-background-primary shadow-xl" aria-label="Assistant IA EventFlow">
      <header className="flex items-center justify-between border-b border-border-tertiary px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><Sparkles size={20} aria-hidden /></span>
          <div className="min-w-0"><h2 className="font-semibold text-text-primary">Assistant EventFlow</h2><p className="text-xs text-text-secondary">Discussion et création de formulaires</p></div>
        </div>
        <button type="button" onClick={onClose} className="rounded-lg p-2 text-text-tertiary hover:bg-background-secondary hover:text-text-primary" aria-label="Fermer l’assistant"><X size={19} /></button>
      </header>

      <div ref={conversationRef} className="flex-1 space-y-5 overflow-y-auto px-4 py-5" aria-live="polite">
        {messages.map((message) => {
          const isUser = message.role === 'user';
          const isCurrentProposal = Boolean(message.formConfig && message.draftRevision === draftRevision);
          return (
            <article key={message.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
              <div className={`w-full max-w-[94%] rounded-2xl px-4 py-3 ${isUser ? 'bg-brand-700 text-white' : 'border border-border-tertiary bg-background-secondary text-text-primary'}`}>
                <p className="whitespace-pre-wrap text-sm leading-6">{message.content}</p>

                {message.formConfig && (
                  <div className="mt-3 space-y-3 rounded-xl border border-border-tertiary bg-background-primary p-3">
                    <div className="flex items-start gap-2"><FileText size={17} className="mt-0.5 shrink-0 text-brand-700" /><div><h3 className="font-semibold text-text-primary">{message.formConfig.title}</h3>{message.formConfig.description && <p className="mt-1 text-xs leading-5 text-text-secondary">{message.formConfig.description}</p>}</div></div>
                    {message.formConfig.sections.map((section) => (
                      <section key={section.id} className="rounded-lg bg-background-secondary p-2.5">
                        <h4 className="text-xs font-semibold text-text-primary">{section.title}</h4>
                        <ul className="mt-2 space-y-2">
                          {section.fields.map((field) => (
                            <li key={field.id} className="text-xs leading-5 text-text-secondary">
                              <span className="font-medium text-text-primary">{field.label}</span>{field.required ? ' · Obligatoire' : ''}
                              {field.options?.length ? <span className="block text-text-tertiary">Choix : {field.options.map((option) => option.label).join(' · ')}</span> : null}
                              {field.logic?.enabled && <span className="block text-brand-700">Affichée si {field.logic.rules.map((rule) => {
                                const source = message.formConfig?.sections.flatMap((item) => item.fields).find((candidate) => candidate.id === rule.fieldId);
                                return `${source?.label || 'la réponse précédente'} ${rule.operator === 'notEquals' ? 'est différente de' : rule.operator === 'contains' ? 'contient' : rule.operator === 'greaterThan' ? 'est supérieure à' : rule.operator === 'lessThan' ? 'est inférieure à' : 'est'} « ${String(rule.value)} »`;
                              }).join(message.formConfig && field.logic.strategy === 'any' ? ' ou ' : ' et ')}</span>}
                            </li>
                          ))}
                        </ul>
                      </section>
                    ))}
                    {isCurrentProposal && (
                      <div className="space-y-2 border-t border-border-tertiary pt-3">
                        <button type="button" onClick={() => void createConfirmedForm()} disabled={isCreating} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-700 px-3 py-2.5 text-sm font-semibold text-white hover:bg-brand-800 disabled:cursor-wait disabled:opacity-60">
                          {isCreating ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                          {isCreating ? 'Création du formulaire…' : 'Confirmer et créer ce formulaire'}
                        </button>
                        <p className="text-center text-[11px] text-text-tertiary">Tu peux aussi demander une modification avant de confirmer.</p>
                      </div>
                    )}
                  </div>
                )}

                {message.formId && (
                  <div className="mt-3 grid gap-2">
                    <Link href={`/f/${message.formId}`} target="_blank" rel="noreferrer" className="inline-flex items-center justify-between gap-2 rounded-lg border border-border-tertiary bg-background-primary px-3 py-2 text-xs font-semibold text-text-primary hover:border-brand-600">
                      <span>Lien direct du formulaire <span className="block break-all font-normal text-text-tertiary">{publicBaseUrl}/f/{message.formId}</span></span><ExternalLink size={15} className="shrink-0" />
                    </Link>
                    <Link href={`/forms/${message.formId}/dashboard`} onClick={onClose} className="inline-flex items-center gap-2 rounded-lg border border-border-tertiary bg-background-primary px-3 py-2 text-xs font-semibold text-text-primary hover:border-brand-600"><BarChart3 size={15} />Voir les réponses</Link>
                    <Link href={`/formbuilder?id=${message.formId}`} onClick={onClose} className="inline-flex items-center gap-2 rounded-lg border border-border-tertiary bg-background-primary px-3 py-2 text-xs font-semibold text-text-primary hover:border-brand-600"><ExternalLink size={15} />Éditer dans le Form Builder</Link>
                  </div>
                )}
                <time className={`mt-2 block text-[10px] ${isUser ? 'text-white/70' : 'text-text-tertiary'}`}>{formatTime(message.timestamp)}</time>
              </div>
            </article>
          );
        })}

        {isTyping && <div className="flex items-center gap-2 text-sm text-text-secondary"><Loader2 size={16} className="animate-spin" />Je réfléchis à ta demande…</div>}
        {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}{status === 'unauthenticated' && <Link href="/auth/signin?callbackUrl=%2F" onClick={onClose} className="ml-1 font-semibold underline">Se connecter</Link>}</div>}
      </div>

      <form onSubmit={(event) => { event.preventDefault(); void sendMessage(input); }} className="border-t border-border-tertiary bg-background-primary p-4">
        {draft && <div className="mb-3 flex items-center gap-2 rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-800"><FileText size={15} />Brouillon actif : <strong className="truncate">{draft.title}</strong></div>}
        <div className="flex items-end gap-2">
          <textarea value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); void sendMessage(input); } }} rows={2} maxLength={4000} placeholder={draft ? 'Demande une modification ou pose une question…' : 'Pose une question ou décris ton formulaire…'} className="min-h-11 flex-1 resize-none rounded-xl border border-border-tertiary bg-background-secondary px-3 py-2.5 text-sm text-text-primary outline-none focus:border-brand-600" aria-label="Message à l’assistant" disabled={isTyping || isCreating || status === 'loading'} />
          <button type="submit" disabled={!input.trim() || isTyping || isCreating || status === 'loading'} className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-700 px-3 text-sm font-semibold text-white hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-50" aria-label="Envoyer le message"><Send size={16} /><span className="hidden sm:inline">Envoyer</span></button>
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-[10px] text-text-tertiary"><MessageSquare size={12} />Entrée pour envoyer · Maj + Entrée pour aller à la ligne</p>
      </form>
    </aside>
  );
}
