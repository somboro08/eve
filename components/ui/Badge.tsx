import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'accent-cyan' | 'accent-purple' | 'accent-orange' | 'accent-pink';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'primary', className = '' }) => {
  const variants = {
    primary: 'border-white/10 text-white bg-white/5',
    secondary: 'border-text-tertiary/30 text-text-tertiary bg-text-tertiary/5',
    'accent-cyan': 'border-accent-cyan/30 text-accent-cyan bg-accent-cyan/5',
    'accent-purple': 'border-accent-purple/30 text-accent-purple bg-accent-purple/5',
    'accent-orange': 'border-accent-orange/30 text-accent-orange bg-accent-orange/5',
    'accent-pink': 'border-accent-pink/30 text-accent-pink bg-accent-pink/5',
  };

  return (
    <span className={`inline-flex items-center border rounded-full px-2.5 py-0.5 text-[9px] font-mono uppercase tracking-[0.1em] ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};

export default Badge;
