import React from 'react';
import Link from 'next/link';

export const Navbar = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[#2a2a35] bg-[#0a0a0f]/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <img src="/eventflow6.svg" alt="Logo" className="h-5 w-auto" />
        </Link>
        <div className="hidden md:flex items-center gap-8 text-[10px] font-mono text-text-tertiary uppercase tracking-[0.2em]">
          <Link href="/dashboard" className="hover:text-accent-cyan transition-colors">Events</Link>
          <Link href="/programs" className="hover:text-accent-cyan transition-colors">Programs</Link>
          <Link href="/recruitment/marketplace" className="hover:text-accent-cyan transition-colors">Marketplace</Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
