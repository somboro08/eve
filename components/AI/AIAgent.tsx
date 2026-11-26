'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { 
  Users, 
  MessageSquare, 
  Loader2, 
  Mic, 
  CheckCircle2,
  Zap,
  Sparkles,
  Calendar,
  CalendarDays,
  Trash2,
  Eye,
  ExternalLink,
  X,
  Send
} from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  metadata?: {
    type?: 'form-creation' | 'recruitment' | 'general';
    formConfig?: any;
  };
}

interface AIResponse {
  success: boolean;
  message: string;
  formConfig?: any;
  action?: 'create-form' | 'continue' | 'redirect';
}

const SYSTEM_PROMPT = `Tu es un assistant IA intelligent pour EventFlow Pro, une plateforme de gestion d'événements. Tu aides les utilisateurs à créer des événements, des formulaires, des campagnes de recrutement, etc.

Règles importantes :
1. Réponds en français de manière fluide et naturelle
2. Si l'utilisateur demande de créer un formulaire, tu dois proposer d'utiliser le formulaire builder
3. Tu peux proposer de créer différents types de formulaires : inscription événementielle, formulaire de contact, questionnaire de évaluation, etc.
4. Garde le contexte de la conversation
5. Sois utile et orienté action

Ton style : amical, professionnel, efficace. Utilise des émojis modérément.
`;

const mockResponses: Message[] = [
  { id: '1', role: 'assistant', content: "Bonjour ! 👋 Je m'appelle Nemotron. Je peux t'aider à gérer ton écosystème événementiel : créer des événements, des formulaires, des campagnes de recrutement ou trouver des talents. Comment puis-je t'aider aujourd'hui ?", timestamp: new Date().toISOString() },
];

export default function AIAgent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>(mockResponses);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(false);

  // Send message to AI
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
    };
    
    setMessages(prev => [...prev, newMessage]);
    
    try {
      // Simuler un délai de réponse IA
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const response = await handleUserMessage(content);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: response.message,
        timestamp: new Date().toISOString(),
        metadata: { type: response.action === 'create-form' ? 'form-creation' : 'general', formConfig: response.formConfig },
      }]);
    } catch (error) {
      console.error('Erreur IA:', error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: "Désolé, j'ai rencontré une erreur. Réessayons.",
        timestamp: new Date().toISOString(),
      }]);
    } finally {
      setIsTyping(false);
      setLoading(false);
    }
  }, [isTyping]);

  // Handle user message and determine action
  const handleUserMessage = async (content: string): Promise<AIResponse> => {
    const lower = content.toLowerCase();
    
    // Détecter si l'utilisateur veut créer un formulaire
    const formKeywords = ['formulaire', 'form', 'créer un formulaire', 'champ', 'inscription'];
    const hasFormRequest = formKeywords.some(kw => lower.includes(kw));
    
    // Détecter les types de formulaires possibles
    const formTypeMap: Record<string, string> = {
      'inscription': 'inscription événementielle',
      'contact': 'formulaire de contact',
      'évaluation': 'questionnaire d\'évaluation',
      'recrutement': 'formulaire de recrutement',
      'feedback': 'formulaire de feedback',
    };
    
    // Vérifier quel type de formulaire l'utilisateur veut
    let detectedFormType = null;
    for (const [keyword, type] of Object.entries(formTypeMap)) {
      if (lower.includes(keyword)) {
        detectedFormType = type;
        break;
      }
    }
    
    if (hasFormRequest || detectedFormType) {
      const formType = detectedFormType || 'inscription événementielle';
      
      // Générer une configuration de formulaire basée sur le type
      const formConfig = generateFormConfig(formType);
      
      return {
        success: true,
        message: `Super ! Je t'aide à créer un formulaire ${formType}. Je vais l'ouvrir dans le formulaire builder avec une configuration adaptée.`,
        formConfig,
        action: 'create-form'
      };
    }
    
    // Réponses générales selon le contexte
    if (lower.includes('événement') || lower.includes('event')) {
      return {
        success: true,
        message: "Les événements sont notre spécialité ! Je peux t'aider à créer un événement, gérer un programme ou organiser une campagne de recrutement. Qu'est-ce qui t'intéresse ?",
      };
    }
    
    if (lower.includes('recruter') || lower.includes('talent')) {
      return {
        success: true,
        message: "Le recrutement est facile avec EventFlow ! Je peux t'aider à publier une campagne, chercher des talents sur la marketplace ou créer un formulaire de candidature. À toi de choisir !",
      };
    }
    
    // Réponse par défaut
    return {
      success: true,
      message: "C'est une excellente question ! EventFlow Pro offre plein de possibilités : création d'événements, gestion de programmes, formulaires sur mesure, marketplace de talents... Qu'est-ce qui te passionne le plus ?",
    };
  };

  // Generate form config based on type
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
        padding: '24px',
      },
      sections: [],
    };
    
    // Add preset fields based on type
    const presetFields: Record<string, any[]> = {
      'inscription événementielle': [
        { label: 'Nom complet', name: 'nom', placeholder: 'Votre nom complet', type: 'text' },
        { label: 'Email', name: 'email', placeholder: 'vous@exemple.com', type: 'email' },
        { label: 'Téléphone', name: 'telephone', placeholder: '+225 07 00 00 00 00', type: 'phone' },
        { label: 'Structure', name: 'structure', placeholder: 'Nom de votre organisation' },
        { label: 'Poste', name: 'poste', placeholder: 'Votre poste' },
      ],
      'formulaire de contact': [
        { label: 'Nom', name: 'nom', placeholder: 'Votre nom', type: 'text' },
        { label: 'Email', name: 'email', placeholder: 'vous@exemple.com', type: 'email' },
        { label: 'Sujet', name: 'sujet', placeholder: 'Sujet de votre message' },
        { label: 'Message', name: 'message', placeholder: 'Votre message...', type: 'textarea', advanced: { rows: 5 } },
      ],
      'questionnaire d\'évaluation': [
        { label: 'Nom', name: 'nom', placeholder: 'Nom du candidat', type: 'text' },
        { label: 'Email', name: 'email', placeholder: 'email@exemple.com', type: 'email' },
        { label: 'Note sur 10', name: 'note', placeholder: '8', type: 'number', advanced: { min: 0, max: 10 } },
        { label: 'Commentaires', name: 'commentaires', placeholder: 'Vos remarques', type: 'textarea', advanced: { rows: 4 } },
      ],
      'formulaire de recrutement': [
        { label: 'Nom', name: 'nom', placeholder: 'Nom du candidat', type: 'text' },
        { label: 'Email', name: 'email', placeholder: 'email@exemple.com', type: 'email' },
        { label: 'Téléphone', name: 'telephone', placeholder: '+225 07 00 00 00 00', type: 'phone' },
        { label: 'Poste visé', name: 'poste', placeholder: 'Intitulé du poste' },
        { label: 'Motivation', name: 'motivation', placeholder: 'Pourquoi ce poste ?', type: 'textarea', advanced: { rows: 4 } },
      ],
    };
    
    return {
      ...baseConfig,
      title: `Formulaire ${formType}`,
      sections: [{
        id: 'section_1',
        title: 'Informations',
        fields: presetFields[formType] || presetFields['inscription événementielle'],
        collapsed: false,
      }],
    };
  };

  // Close button handler
  const closeChat = () => {
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12">
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xl w-full max-w-2xl mx-4 max-h-[80vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div style={{
          background: 'var(--color-background-primary)',
          padding: '1rem 1.5rem',
          borderBottom: '0.5px solid var(--color-border-tertiary)',
        }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <MessageSquare className="w-6 h-6 text-blue-600" />
              <span className="font-medium text-gray-900">Assistant IA EventFlow</span>
            </div>
            <button
              onClick={closeChat}
              style={{
                padding: '6px',
                background: 'transparent',
                border: 'none',
                color: 'var(--color-text-tertiary)',
                cursor: 'pointer',
                fontSize: '18px',
                transition: 'color 0.2s',
              }}
              aria-label="Fermer l'assistant"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4" style={{
          maxHeight: '70vh',
        }}>
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            const bgClass = isUser ? 'bg-blue-500/20' : 'bg-gray-50';
            const textClass = isUser ? 'text-blue-400' : 'text-gray-900';
            
            return (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  justifyContent: isUser ? 'flex-end' : 'flex-start',
                  marginBottom: '1rem',
                  width: '100%',
                }}
              >
                <div style={{
                  maxWidth: '80%',
                  padding: isUser ? '10px 14px' : '10px 14px',
                  background: bgClass,
                  color: isUser ? 'var(--color-text-primary)' : 'var(--color-text-primary)',
                  borderRadius: 'var(--border-radius-md)',
                  fontSize: '14px',
                  lineHeight: '1.5',
                  backdropFilter: 'blur(10px)',
                }}>
                  {msg.content}
                  <div style={{
                    marginTop: '4px',
                    fontSize: '10px',
                    opacity: 0.8,
                  }}>
                    {new Date(msg.timestamp).toLocaleTimeString('fr-FR', {
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              </div>
            );
          })}

          {isTyping && messages.length > 0 && (
            <div style={{ padding: '10px 14px', background: 'var(--color-background-secondary)', borderRadius: 'var(--border-radius-md)', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Loader2 size={14} className="animate-spin mr-2" />
                <span style={{ color: 'var(--color-text-tertiary)' }}>L'assistant réfléchit...</span>
              </div>
            </div>
          )}

          {/* Empty state */}
          {messages.length === 1 && !isTyping && (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-tertiary)' }}>
              <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <p>Bienvenue ! Écrivez un message ci-dessous pour commencer.</p>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div style={{
          padding: '1rem 1.5rem',
          background: 'var(--color-background-primary)',
          borderTop: '0.5px solid var(--color-border-tertiary)',
        }}>
          <div className="flex items-center gap-3">
            <div style={{
              flex: 1,
              maxWidth: '80%',
              position: 'relative',
            }}>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage(input)}
                placeholder="Écrire un message..."
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  background: 'var(--color-background-secondary)',
                  border: '0.5px solid var(--color-border-tertiary)',
                  borderRadius: 'var(--border-radius-md)',
                  fontSize: '14px',
                  color: 'var(--color-text-primary)',
                  outline: 'none',
                  transition: 'border-color 0.2s',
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
                fontSize: '13px',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'background 0.2s',
                whiteSpace: 'nowrap',
              }}
              disabled={isTyping || loading}
              title="Envoyer"
            >
              <Send className="w-5 h-5" />
              Envoyer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
