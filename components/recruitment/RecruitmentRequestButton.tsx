'use client';

import { useState } from 'react';
import SendRecruitmentRequest from './SendRecruitmentRequest';

interface RecruitmentRequestButtonProps {
  eventId: string;
  targetType: 'STAFF' | 'SPONSOR' | 'PROVIDER';
  targetId: string;
  targetName: string;
  label?: string;
  className?: string;
}

const defaultClassName =
  'inline-flex items-center justify-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm';

export default function RecruitmentRequestButton({
  eventId,
  targetType,
  targetId,
  targetName,
  label = 'Envoyer une demande de recrutement',
  className = defaultClassName,
}: RecruitmentRequestButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)} className={className}>
        {label}
      </button>
      <SendRecruitmentRequest
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        targetType={targetType}
        targetId={targetId}
        targetName={targetName}
        eventId={eventId}
      />
    </>
  );
}
