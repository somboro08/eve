import { Participant } from '../types';

export const mockParticipants: Participant[] = [
  {
    id: 'p-1',
    name: 'Alice Smith',
    email: 'alice.smith@example.com',
    title: 'Développeur Senior',
    role: 'speaker',
    avatar: 'https://i.pravatar.cc/150?img=1',
    company: 'Tech Solutions Inc.',
    eventId: '1', // Conférence Tech 2024
  },
  {
    id: 'p-2',
    name: 'Bob Johnson',
    email: 'bob.johnson@example.com',
    title: 'Chef de Projet',
    role: 'staff',
    avatar: 'https://i.pravatar.cc/150?img=2',
    company: 'EventFlow Pro',
    eventId: '1', // Conférence Tech 2024
  },
  {
    id: 'p-3',
    name: 'Charlie Brown',
    email: 'charlie.brown@example.com',
    title: 'Étudiant',
    role: 'company',
    avatar: 'https://i.pravatar.cc/150?img=3',
    eventId: '2', // Formation React Avancée
  },
  {
    id: 'p-4',
    name: 'Diana Prince',
    email: 'diana.prince@example.com',
    title: 'Designer UI/UX',
    role: 'vendor',
    avatar: 'https://i.pravatar.cc/150?img=4',
    company: 'Creative Designs',
    eventId: '2', // Formation React Avancée
  },
  {
    id: 'p-5',
    name: 'Eve Adams',
    email: 'eve.adams@example.com',
    title: 'Organisateur d\'événements',
    role: 'admin',
    avatar: 'https://i.pravatar.cc/150?img=5',
    company: 'EventFlow Pro',
    eventId: '3', // Sommet IA & Innovation
  },
];
