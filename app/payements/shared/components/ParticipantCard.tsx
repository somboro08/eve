"use client";
import React from 'react';

export const ParticipantCard = ({ participant }: { participant: any }) => {
  return (
    <div className="p-4 border border-[#2a2a35] rounded-sm bg-[#11111a]/30">
      <div className="font-mono text-[11px] text-text-primary uppercase tracking-wider">
        {participant?.name || 'Unknown_Participant'}
      </div>
    </div>
  );
};

export default ParticipantCard;
