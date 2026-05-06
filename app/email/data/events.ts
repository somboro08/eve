import { Event } from '../types';

export const mockEvents: Event[] = [
  {
    id: '1',
    title: 'Conférence Tech 2024',
    description: 'Conférence annuelle sur les dernières technologies',
    startDate: '2024-10-15',
    endDate: '2024-10-17',
    status: 'upcoming',
    organizer: 'Jean Dupont',
    location: 'Paris Expo, Porte de Versailles',
    category: 'Conférence'
  },
  {
    id: '2',
    title: 'Formation React Avancée',
    description: 'Workshop intensif sur React 18 et Next.js 14',
    startDate: '2024-09-20',
    endDate: '2024-09-21',
    status: 'ongoing',
    organizer: 'Marie Martin',
    location: 'Remote',
    category: 'Formation'
  },
  {
    id: '3',
    title: 'Sommet IA & Innovation',
    description: 'Événement sur l\'intelligence artificielle et l\'innovation',
    startDate: '2024-08-10',
    endDate: '2024-08-12',
    status: 'completed',
    organizer: 'Tech Solutions Inc.',
    location: 'Station F, Paris',
    category: 'Sommet'
  },
  {
    id: '4',
    title: 'Atelier Design Thinking',
    description: 'Session pratique sur les méthodologies de design',
    startDate: '2024-11-05',
    endDate: '2024-11-05',
    status: 'upcoming',
    organizer: 'Sarah Chen',
    location: 'Espace créatif, Lyon',
    category: 'Atelier'
  }
];