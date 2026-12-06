'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { Users, MessageSquare, Loader2, X, CheckCircle2, Zap, Sparkles, Calendar, FileText, Send, Mic, Trash2, Eye, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { normalizeGeneratedFormConfig, parseGeneratedForm } from '@/app/formbuilder/utils/ai-form-config';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  status?: 'pending' | 'processing' | 'completed' | 'error';
  metadata?: {
    type?: 'form-creation' | 'recruitment' | 'general';
    formConfig?: any;
    formId?: string;
    progress?: number;
    step?: 'thinking' | 'verifying' | 'creating' | 'completed' | 'error';
    message?: string;
  };
}

interface AIResponse {
  success: boolean;
  message: string;
  formConfig?: any;
  action?: 'create-form' | 'continue' | 'redirect';
  formId?: string;
  progress?: number;
  step?: string;
}

const SYSTEM_PROMPT = `Tu es Nemotron, un assistant IA intelligent pour EventFlow Pro. Tu aides les utilisateurs à créer des événements, des formulaires, des campagnes de recrutement, etc.

Règles importantes :
1. Réponds en français de manière fluide et naturelle
2. Si l'utilisateur demande de créer un formulaire, tu dois proposer d'utiliser le formulaire builder
3. Tu peux proposer de créer différents types de formulaires : inscription événementielle, formulaire de contact, questionnaire d'évaluation, etc.
4. Garde le contexte de la conversation
5. Sois utile et orienté action

Ton style : amical, professionnel, efficace. Utilise des émojis modérément.`;

export default function AISidebar({ onClose }: { onClose?: () => void }) {
  const { data: session, status } = useSession();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(false);

  // Initialiser avec un message de bienvenue
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([{
        id: '1',
        role: 'assistant',
        content: "Bonjour ! Je m'appelle Nemotron. Je peux t'aider à gérer ton écosystème événementiel : créer des événements, des formulaires, des campagnes de recrutement ou trouver des talents. Comment puis-je t'aider aujourd'hui ?",
        timestamp: new Date().toISOString(),
        status: 'completed'
      }]);
    }
  }, [messages.length]);

  // Envoyer message à l'IA
  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isTyping) return;

    setInput('');
    setIsTyping(true);
    setLoading(true);

    const newMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
      status: 'completed'
    };

    setMessages(prev => [...prev, newMessage]);

    try {
      // Montrer l'état de réflexion
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Traiter le message utilisateur
      const response = await handleUserMessage(content);

      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: response.message,
        timestamp: new Date().toISOString(),
        status: 'completed',
        metadata: { type: response.action === 'create-form' ? 'form-creation' : 'general', formConfig: response.formConfig, formId: response.formId },
      }]);
    } catch (error) {
      console.error('Erreur IA:', error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: "Désolé, j'ai rencontré une erreur. Réessayons.",
        timestamp: new Date().toISOString(),
        status: 'error'
      }]);
    } finally {
      setIsTyping(false);
      setLoading(false);
    }
  }, [isTyping, loading]);

  // Gérer le message utilisateur
  const handleUserMessage = async (content: string): Promise<AIResponse> => {
    const lower = content.toLowerCase();

    // Détecter si l'utilisateur veut créer un formulaire
    const formKeywords = ['formulaire', 'form', 'créer un formulaire', 'champ', 'inscription', 'option', 'condition', 'logique', 'checkbox', 'case a cocher', 'cases à cocher'];
    const hasFormRequest = formKeywords.some(kw => lower.includes(kw));

    // Détecter les types de formulaires possibles
    const formTypeMap: Record<string, string> = {
      'inscription': 'inscription événementielle',
      'contact': 'formulaire de contact',
      'évaluation': 'questionnaire d\'évaluation',
      'recrutement': 'formulaire de recrutement',
      'feedback': 'formulaire de feedback'
    };

    // Vérifier quel type de formulaire l'utilisateur veut
    let detectedFormType: string | null = null;
    for (const [keyword, type] of Object.entries(formTypeMap)) {
      if (lower.includes(keyword)) {
        detectedFormType = type;
        break;
      }
    }

    if (hasFormRequest || detectedFormType) {
      const formType = detectedFormType || 'inscription événementielle';

      // Générer une configuration de formulaire basée sur le type
      const generated = await fetch('/api/ai/generate-form', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: content }),
      });
      const generatedPayload = await generated.json().catch(() => ({}));
      if (!generated.ok) throw new Error(generatedPayload.error || 'La generation du formulaire a echoue.');
      const formConfig = normalizeGeneratedFormConfig(parseGeneratedForm(generatedPayload.text));
      const createResponse = await fetch('/api/forms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: formConfig.title }),
      });
      const created = await createResponse.json().catch(() => ({}));
      if (!createResponse.ok) throw new Error(created.error || 'Impossible de creer le formulaire.');
      const saveResponse = await fetch(`/api/forms/${created.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: formConfig.title, content: { ...formConfig, id: created.id } }),
      });
      if (!saveResponse.ok) throw new Error('La configuration generee n’a pas pu etre enregistree.');

      return {
        success: true,
        message: `Le formulaire « ${formConfig.title} » est prêt avec ses ${formConfig.sections.reduce((total, section) => total + section.fields.length, 0)} champs. Il est enregistré en brouillon avec ses choix et règles logiques.`,
        formConfig,
        action: 'create-form',
        formId: created.id,
      };
    }

    // Réponses générales selon le contexte
    if (lower.includes('événement') || lower.includes('event')) {
      return {
        success: true,
        message: "Les événements sont notre spécialité ! Je peux t'aider à créer un événement, gérer un programme ou organiser une campagne de recrutement. Qu'est-ce qui t'intéresse ?"
      };
    }

    if (lower.includes('recruter') || lower.includes('talent')) {
      return {
        success: true,
        message: "Le recrutement est facile avec EventFlow ! Je peux t'aider à publier une campagne, chercher des talents sur la marketplace ou créer un formulaire de candidature. À toi de choisir !"
      };
    }

    // Réponse par défaut
    return {
      success: true,
      message: "C'est une excellente question ! EventFlow Pro offre plein de possibilités : création d'événements, gestion de programmes, formulaires sur mesure, marketplace de talents... Qu'est-ce qui te passionne le plus ?"
    };
  };

  // Générer config de formulaire selon le type
  const generateFormConfig = (formType: string) => {
    const baseConfig = {
      title: `Formulaire ${formType}`,
      description: `Formulaire ${formType} créé avec l'aide de l'assistant IA`,
      status: 'draft' as const,
      style: {
        primaryColor: '#3b82f6',
        secondaryColor: '#1e40af',
        backgroundColor: '#ffffff',
        textColor: '#1e293b',
        borderColor: '#e2e8f0',
        borderRadius: 'var(--border-radius-md)',
        fontFamily: 'Inter',
        fontSize: '16px',
        spacing: '16px',
        padding: '24px'
      },
      sections: []
    };

    // Ajouter des champs prédéfinis selon le type
    const presetFields: Record<string, any[]> = {
      'inscription événementielle': [
        { label: 'Nom complet', name: 'nom', placeholder: 'Votre nom complet', type: 'text' },
        { label: 'Email', name: 'email', placeholder: 'vous@exemple.com', type: 'email' },
        { label: 'Téléphone', name: 'telephone', placeholder: '+225 07 00 00 00 00', type: 'phone' },
        { label: 'Structure', name: 'structure', placeholder: 'Nom de votre organisation' },
        { label: 'Poste', name: 'poste', placeholder: 'Votre poste' }
      ],
      'formulaire de contact': [
        { label: 'Nom', name: 'nom', placeholder: 'Votre nom', type: 'text' },
        { label: 'Email', name: 'email', placeholder: 'vous@exemple.com', type: 'email' },
        { label: 'Sujet', name: 'sujet', placeholder: 'Sujet de votre message' },
        { label: 'Message', name: 'message', placeholder: 'Votre message...', type: 'textarea', advanced: { rows: 5 } }
      ],
      'questionnaire d\'évaluation': [
        { label: 'Nom', name: 'nom', placeholder: 'Nom du candidat', type: 'text' },
        { label: 'Email', name: 'email', placeholder: 'email@exemple.com', type: 'email' },
        { label: 'Note sur 10', name: 'note', placeholder: '8', type: 'number', advanced: { min: 0, max: 10 } },
        { label: 'Commentaires', name: 'commentaires', placeholder: 'Vos remarques', type: 'textarea', advanced: { rows: 4 } }
      ],
      'formulaire de recrutement': [
        { label: 'Nom', name: 'nom', placeholder: 'Nom du candidat', type: 'text' },
        { label: 'Email', name: 'email', placeholder: 'email@exemple.com', type: 'email' },
        { label: 'Téléphone', name: 'telephone', placeholder: '+225 07 00 00 00 00', type: 'phone' },
        { label: 'Poste visé', name: 'poste', placeholder: 'Intitulé du poste' },
        { label: 'Motivation', name: 'motivation', placeholder: 'Pourquoi ce poste ?', type: 'textarea', advanced: { rows: 4 } }
      ]
    };

    return {
      ...baseConfig,
      title: `Formulaire ${formType}`,
      sections: [{
        id: 'section_1',
        title: 'Informations',
        fields: presetFields[formType] || presetFields['inscription événementielle'],
        collapsed: false
      }]
    };
  };

  // Gérer la fermeture du chat
  const closeChat = () => {
    onClose?.();
  };

  return (
    <div className="fixed right-0 top-0 h-full w-80 max-w-[90vw] bg-white shadow-lg border-l border-gray-200 transform translate-x-0 transition-transform duration-300 z-50 flex flex-col" aria-label="Sidebar IA">
      {/* Header */}
      <div className="flex border-b border-gray-200 px-6 py-4 flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <MessageSquare className="w-6 h-6 text-purple-600" />
          <span className="font-medium text-gray-900 text-sm">Assistant IA EventFlow</span>
        </div>
        <button
          onClick={closeChat}
          className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="Fermer l'assistant"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 h-[500px] overflow-y-auto p-6 space-y-4" style={{ maxHeight: 'calc(100vh - 200px)' }}>
        {messages.map((msg) => {
          const isUser = msg.role === 'user';

          return (
            <div
              key={msg.id}
              className={`flex ${isUser ? 'items-end' : 'items-start'} space-x-3`}
            >
              {/* Bubble */}
              <div className={`max-w-[80%] rounded-2xl px-4 py-2 ${isUser ? 'bg-purple-600 text-white text-right' : 'bg-gray-100 text-gray-900 text-left'}`}>
                <p className={`text-sm line-clamp-4 font-medium ${isUser ? 'text-white' : 'text-gray-800'}`}>
                  {msg.content}
                </p>
                {!isUser && msg.metadata?.formId && (
                  <Link href={`/formbuilder?id=${msg.metadata.formId}`} onClick={onClose} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">
                    Ouvrir dans l’éditeur <ExternalLink size={14} aria-hidden />
                  </Link>
                )}
                {msg.status !== 'completed' && (
                  <p className="text-xs mt-1 opacity-80 {isUser ? 'text-white' : 'text-gray-500'}">
                    {new Date(msg.timestamp).toLocaleTimeString('fr-FR', { hour: 'numeric', minute: '2-digit' })}
                  </p>
                )}
              </div>

              {/* Avatar */}
              <div className={`w-8 h-8 rounded-full flex-shrink-0 ${isUser ? 'bg-purple-600' : 'bg-gray-300'}`}>
                {isUser ? 'U' : 'AI'}
              </div>
            </div>
          );
        })}

        {/* Indicateur de typing */}
        {isTyping && (
          <div className="flex items-end space-x-3">
            <div className="w-8 h-8 rounded-full bg-gray-300 flex-shrink-0"></div>
            <div className="flex gap-2">
              <div className="w-2.5 h-2.5 bg-gray-400 rounded-full animate-bounce" />
            </div>
          </div>
        )}
      </div>

      {/* Zone d'entrée */}
      <div className="p-6 border-t border-gray-200 bg-gray-50">
        <div className="flex items-gap-3">
          <div style={{ flex: 1, maxWidth: '80%' }}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage(input)}
              placeholder="Écrire un message..."
              style={{
                width: '100%',
                padding: '10px 14px',
                background: 'var(--color-background-secondary)',
                border: '0.5px solid var(--color-border-tertiary)',
                borderRadius: 'var(--border-radius-md)',
                fontSize: '16px',
                color: 'var(--color-text-primary)',
                outline: 'none',
                transition: 'border-color 0.2s'
              }}
              aria-label="Message"
              disabled={loading}
            />
          </div>
          <button
            onClick={() => sendMessage(input)}
            style={{
              padding: '10px 18px',
              background: 'var(--c-purple-600)',
              color: '#ffffff',
              border: 'none',
              borderRadius: 'var(--border-radius-md)',
              fontSize: '15px',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'background 0.2s',
              whiteSpace: 'nowrap'
            }}
            disabled={isTyping || loading}
            title="Envoyer"
          >
            <Send className="w-5 h-5 mr-2" /> Envoyer
          </button>
        </div>
      </div>
    </div>
  );
}
