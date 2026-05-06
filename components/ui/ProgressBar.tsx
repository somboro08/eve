import React from 'react';
import { cn } from '@/lib/utils';

interface ProgressBarProps {
  daysLeft: number;
  totalDays: number;
  name: string;
  price: number;
  currency?: string;
  nextBilling: Date;
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  daysLeft,
  totalDays,
  name,
  price,
  currency = '€',
  nextBilling,
  className
}) => {
  const progress = ((totalDays - daysLeft) / totalDays) * 100;
  
  const getStatus = () => {
    if (daysLeft <= 3) return { color: 'bg-accent-pink', text: '🔥 Urgent', badge: 'badge-urgent' };
    if (daysLeft <= 7) return { color: 'bg-accent-purple', text: '⚠️ Attention', badge: 'badge-warning' };
    if (daysLeft <= 15) return { color: 'bg-accent-cyan', text: '📅 Bientôt', badge: '' };
    return { color: 'bg-accent-cyan/30', text: '✅ OK', badge: '' };
  };

  const status = getStatus();

  return (
    <div className={cn("w-full space-y-2", className)}>
      {/* Header */}
      <div className="flex justify-between items-center text-xs">
        <div className="flex items-center gap-2">
          <span className="font-mono text-text-secondary">{name}</span>
          <span className="text-text-tertiary">•</span>
          <span className="text-text-secondary">{price}{currency}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className={cn(
            "border border-border-color rounded-full px-2 py-0.5",
            status.badge
          )}>
            {status.text}
          </span>
          <span className="font-mono text-text-tertiary">J-{daysLeft}</span>
        </div>
      </div>

      {/* Barre de progression */}
      <div className="progress-bar">
        <div 
          className={cn("progress-fill", status.color)}
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Date */}
      <div className="text-right">
        <span className="text-xs text-text-tertiary">
          {nextBilling.toLocaleDateString('fr-FR', { 
            day: 'numeric', 
            month: 'long', 
            year: 'numeric' 
          })}
        </span>
      </div>
    </div>
  );
};