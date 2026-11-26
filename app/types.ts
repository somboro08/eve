import { Staff, Sponsor, Provider, Event as PrismaEvent, User, RecruitmentRequest } from '@prisma/client';

export interface StaffWithDetails extends Staff {
  event?: any;
  recruitmentRequests?: any[];
  user?: { email: string | null } | null;
}

export interface SponsorWithDetails extends Sponsor {
  event?: any;
  recruitmentRequests?: any[];
  user?: { email: string | null } | null;
}

export interface ProviderWithDetails extends Provider {
  event?: any;
  recruitmentRequests?: any[];
  user?: { email: string | null } | null;
}

export interface RecruitmentRequestWithDetails extends Omit<RecruitmentRequest, 'status'> {
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  sender: {
    name: string | null;
    email: string | null;
    avatar?: string | null;
  };
  targetDetails: any; // This will hold the specific details of Staff, Sponsor, or Provider
  event?: PrismaEvent;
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
