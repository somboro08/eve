import React from 'react';
import { cn } from '@/lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: boolean;
}

export const Card: React.FC<CardProps> = ({ 
  children, 
  className, 
  glow = false,
  ...props 
}) => {
  return (
    <div 
      className={cn(
        "card",
        glow && "card-glow",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};