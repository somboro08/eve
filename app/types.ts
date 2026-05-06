import { Staff, Sponsor, Provider, Event, User, RecruitmentRequest } from '@prisma/client';

export type EventStatus = 'upcoming' | 'ongoing' | 'completed';
export interface StaffWithDetails extends Staff {
  event?: Event & {
    organizer: User;
  };
  recruitmentRequests?: RecruitmentRequest[];
}

export interface SponsorWithDetails extends Sponsor {
  event?: Event & {
    organizer: User;
  };
  recruitmentRequests?: RecruitmentRequest[];
}

export interface ProviderWithDetails extends Provider {
  event?: Event & {
    organizer: User;
  };
  recruitmentRequests?: RecruitmentRequest[];
}

export interface RecruitmentRequestWithDetails extends RecruitmentRequest {
  sender: {
    name: string;
    email: string;
    avatar?: string | null;
  };
  targetDetails: any; // This will hold the specific details of Staff, Sponsor, or Provider
  event?: Event;
}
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

export type ParticipantRole = 'admin' | 'staff' | 'speaker' | 'sponsor' | 'vendor' | 'company' | 'government';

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
  sentAt: string;
  status: 'sent' | 'draft' | 'failed';
  category?: 'notification' | 'reminder' | 'marketing';
}