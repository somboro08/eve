"use client";
import React from 'react';
import { Zap } from 'lucide-react';

export const ConditionalLogicBuilder = () => {
  return (
    <div style={{ padding: '1.5rem', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-md)', background: 'var(--color-background-secondary)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', textAlign: 'center' }}>
      <Zap size={24} color="var(--color-text-tertiary)" strokeWidth={1.5} />
      <div style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-text-primary)' }}>Logique Conditionnelle</div>
      <p style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>Gérez la visibilité de vos champs de formulaire ici.</p>
    </div>
  );
};

export default ConditionalLogicBuilder;
