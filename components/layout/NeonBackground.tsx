import React from 'react';

export const NeonBackground = () => {
  return (
    <div className="fixed inset-0 pointer-events-none z-[-2] overflow-hidden bg-[#0a0a0f]">
      {/* 1. Bleue en haut à droite */}
      <div className="absolute w-[800px] h-[800px] rounded-full bg-accent-cyan/10 blur-[150px] animate-float -top-40 -right-40 opacity-80" />
      
      {/* 2. Rose en bas à gauche */}
      <div className="absolute w-[600px] h-[600px] rounded-full bg-accent-pink/10 blur-[160px] animate-float -bottom-40 -left-40 opacity-70" style={{ animationDelay: '-5s' }} />
      
      {/* 3. Violette au centre */}
      <div className="absolute w-[500px] h-[500px] rounded-full bg-accent-purple/10 blur-[140px] animate-float top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-60" style={{ animationDelay: '-8s' }} />

      {/* Subtle Scanlines or Grid for extra tech feel */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:40px_40px] opacity-20" />
    </div>
  );
};