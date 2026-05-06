import React from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'primary';
  size?: 'default' | 'sm';
  glow?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  className, 
  variant = 'default',
  size = 'default',
  glow = false,
  ...props 
}) => {
  return (
    <button 
      className={cn(
        "btn",
        variant === 'primary' && "btn-primary",
        size === 'sm' && "btn-sm",
        glow && "btn-glow",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};