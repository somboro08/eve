import { FormConfig } from '../types/form-types';

export const initialFormConfig: FormConfig = {
  id: 'form_' + Date.now(),
  title: 'Nouveau Formulaire',
  header: [
    {
      id: 'header_title',
      type: 'title',
      content: 'Titre du formulaire',
      style: { textAlign: 'center', fontWeight: 'bold' }
    }
  ],
  intro: {
    show: true,
    images: [],
    title: 'Bienvenue sur notre formulaire',
    description: 'Veuillez remplir les informations suivantes pour participer.',
    content: '<h1>Bienvenue !</h1><p>Nous sommes ravis de vous compter parmi nous.</p>',
    buttonText: 'Commencer'
  },
  theme: 'modern',
  type: 'event',
  contactEmail: 'contact@example.com',
  deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
  maxResponses: 100,
  allowMultiple: false,
  showProgress: true,
  redirectUrl: '',
  thankYouMessage: 'Merci pour votre soumission !',
  sections: [
    {
      id: 'section_1',
      title: 'Première section',
      description: 'Veuillez renseigner vos informations de base.',
      fields: [],
      collapsed: false
    }
  ],
  style: {
    primaryColor: '#3b82f6',
    secondaryColor: '#f3f4f6',
    backgroundColor: '#f4f6fb',
    headerBackgroundColor: '#f9fafb',
    textColor: '#1f2937',
    borderColor: '#e5e7eb',
    borderRadius: '12px',
    fontFamily: 'system-ui, sans-serif',
    fontSize: '16px',
    spacing: '1.5rem',
    padding: '2rem'
  },
  created: new Date().toISOString(),
  updated: new Date().toISOString(),
  status: 'draft'
};

// Clean up the rest of the file which references the old structure
// NOTE: This will simplify the templates for now. They can be expanded later.
export const formTemplates = [
  {
    id: 'template_event',
    name: 'Inscription à événement',
    description: 'Formulaire complet pour l\'inscription à un événement',
    icon: '🎪',
    category: 'event',
    config: {
      ...initialFormConfig,
      header: [{ id: 'h1', type: 'title', content: 'Inscription à l\'événement', style: { textAlign: 'center' } }]
    }
  },
  {
    id: 'template_survey',
    name: 'Enquête de satisfaction',
    description: 'Collecter des retours d\'expérience',
    icon: '📊',
    category: 'survey',
    config: {
      ...initialFormConfig,
      type: 'survey',
      header: [{ id: 'h1', type: 'title', content: 'Enquête de satisfaction', style: { textAlign: 'center' } }]
    }
  },
  {
    id: 'template_job',
    name: 'Candidature à un emploi',
    description: 'Formulaire de recrutement',
    icon: '💼',
    category: 'application',
    config: {
      ...initialFormConfig,
      type: 'application',
      header: [{ id: 'h1', type: 'title', content: 'Candidature spontanée', style: { textAlign: 'center' } }]
    }
  },
  {
    id: 'template_contact',
    name: 'Formulaire de contact',
    description: 'Simple formulaire de contact',
    icon: '📞',
    category: 'contact',
    config: {
      ...initialFormConfig,
      type: 'contact',
      header: [{ id: 'h1', type: 'title', content: 'Contactez-nous', style: { textAlign: 'center' } }]
    }
  }
];
