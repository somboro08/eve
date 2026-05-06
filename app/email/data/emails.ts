import { Email } from '../types';

export const mockEmails: Email[] = [
  {
    id: 'email-1',
    eventId: '1',
    subject: 'Rappel : Conférence Tech 2024 dans une semaine !',
    content: '<p>Bonjour,</p><p>Ceci est un rappel que la <strong>Conférence Tech 2024</strong> commence dans une semaine. Préparez-vous pour 3 jours de contenu incroyable !</p><p>Cordialement,<br>L\'équipe d\'organisation</p>',
    sender: 'contact@techconf.com',
    recipients: ['participant1@example.com', 'participant2@example.com'],
    sentAt: '2024-10-08T10:00:00Z',
    status: 'sent',
    category: 'reminder',
  },
  {
    id: 'email-2',
    eventId: '2',
    subject: 'Informations de connexion pour la Formation React Avancée',
    content: '<p>Bonjour,</p><p>Voici les informations pour vous connecter à la formation React qui débute demain.</p><p>Lien Zoom : [Lien]</p><p>Merci,<br>Marie Martin</p>',
    sender: 'marie.martin@example.com',
    recipients: ['participant3@example.com'],
    sentAt: '2024-09-19T15:30:00Z',
    status: 'sent',
    category: 'notification',
  },
  {
    id: 'email-3',
    eventId: '1',
    subject: 'Annonce des intervenants principaux',
    content: '<p>Nous sommes ravis d\'annoncer nos intervenants principaux pour la Conférence Tech 2024 !</p>',
    sender: 'contact@techconf.com',
    recipients: [],
    sentAt: '2024-09-15T11:00:00Z',
    status: 'draft',
    category: 'marketing',
  },
    {
    id: 'email-4',
    eventId: '3',
    subject: 'Merci d\'avoir participé au Sommet IA & Innovation',
    content: '<p>Bonjour,</p><p>Merci pour votre participation active à notre sommet sur l\'IA. Nous espérons vous revoir l\'année prochaine.</p><p>Cordialement,<br>Tech Solutions Inc.</p>',
    sender: 'events@techsolutions.com',
    recipients: ['participant4@example.com', 'participant5@example.com'],
    sentAt: '2024-08-13T09:00:00Z',
    status: 'sent',
    category: 'notification',
  }
];
