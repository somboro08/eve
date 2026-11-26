export type EventStatus = 'upcoming' | 'ongoing' | 'completed';

export interface Event {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  status: EventStatus;
  organizer: string;
  location: string;
  category: string;
}

export type ParticipantRole = 'admin' | 'staff' | 'speaker' | 'sponsor' | 'vendor' | 'company' | 'government' | 'participant';

export interface Participant {
  id: string;
  name: string;
  email: string;
  title: string;
  role: ParticipantRole;
  avatar: string;
  company?: string;
  phone?: string;
  eventId: string;
}

export interface Email {
  id: string;
  eventId: string;
  subject: string;
  content: string;
  sender: string;
  recipients: string[];
  attachments?: string[];
  links?: string[];
  sentAt: string;
  status: 'sent' | 'draft' | 'failed';
  category?: 'notification' | 'reminder' | 'marketing';
  error?: string | null;
}