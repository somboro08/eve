import React from 'react';

export const Sidebar = () => {
  return (
    <aside className="w-64 border-r border-[#2a2a35] h-screen fixed left-0 top-16 bg-[#0a0a0f] hidden lg:block">
      <div className="p-6">
        <div className="space-y-6">
          <div className="text-[10px] font-mono text-text-tertiary uppercase tracking-[0.4em]">Dashboard</div>
          {/* Add links here */}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
