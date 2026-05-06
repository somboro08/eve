'use client';

import { StaffWithDetails } from '@/app/types';

interface StaffProfileProps {
  staff: StaffWithDetails;
  eventId: string;
}

export default function StaffProfile({ staff, eventId }: StaffProfileProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Profil de {staff.name}</h2>
      <p className="text-gray-600">Ici seront affichées les informations détaillées du profil du membre du staff.</p>
      {/* TODO: Add more details about the staff member */}
    </div>
  );
}
