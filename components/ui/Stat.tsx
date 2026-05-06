import React from 'react';

interface StatProps {
  label: string;
  value: string | number;
  icon?: React.ElementType;
  color?: string;
}

export const Stat: React.FC<StatProps> = ({ label, value, icon: Icon, color = "text-accent-cyan" }) => {
  return (
    <div className="p-6 border border-[#2a2a35] rounded-sm bg-transparent group relative overflow-hidden transition-all hover:border-accent-cyan/50">
      <div className="absolute top-0 left-0 w-1 h-1 border-t border-l border-accent-cyan opacity-0 group-hover:opacity-100 transition-opacity"></div>
      {Icon && (
        <div className={`${color} mb-3 group-hover:scale-110 transition-transform`}>
          <Icon className="w-5 h-5" />
        </div>
      )}
      <div className="text-3xl font-light mb-1 text-text-primary tracking-tighter uppercase">{value}</div>
      <div className="text-[9px] text-text-tertiary uppercase tracking-[0.3em] font-mono">{label}</div>
    </div>
  );
};

export default Stat;
