// components/ui/Input.tsx
import React from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input: React.FC<InputProps> = ({ className, ...props }) => {
  return (
    <input
      className={cn(
        "w-full bg-transparent border border-border-color rounded-lg px-4 py-2",
        "text-text-primary text-sm font-light",
        "focus:outline-none focus:border-accent-cyan transition-colors",
        "placeholder:text-text-tertiary",
        className
      )}
      {...props}
    />
  );
};