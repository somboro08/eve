'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Users,
  Building2,
  Wrench,
  Mail,
  BarChart3,
  Terminal,
  ChevronRight
} from 'lucide-react';

interface RecruitmentSidebarProps {
  eventId: string;
}

export default function RecruitmentSidebar({ eventId }: RecruitmentSidebarProps) {
  const pathname = usePathname();

  const navigation = [
    { name: 'Dashboard', href: `/events/${eventId}/recruitment`, icon: Home },
    { name: 'Task_Force (Staff)', href: `/events/${eventId}/recruitment/staff`, icon: Users },
    { name: 'Patrons (Sponsors)', href: `/events/${eventId}/recruitment/sponsors`, icon: Building2 },
    { name: 'Logistics (Providers)', href: `/events/${eventId}/recruitment/providers`, icon: Wrench },
    { name: 'Core_Testing', href: `/recruitment/campaigns`, icon: BarChart3 },
    { name: 'Signal_Requests', href: `/events/${eventId}/recruitment/requests`, icon: Mail },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center gap-3 px-2">
         <Terminal className="w-3.5 h-3.5 text-accent-cyan" />
         <h2 className="text-[10px] font-black text-text-primary uppercase tracking-[0.3em]">Recruitment_Hud</h2>
      </div>

      <nav className="space-y-1">
        {navigation.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center justify-between px-4 py-3 border rounded-sm transition-all group ${
                isActive
                  ? 'border-accent-cyan bg-accent-cyan/5 text-accent-cyan shadow-[0_0_10px_rgba(0,180,255,0.1)]'
                  : 'border-transparent text-text-tertiary hover:text-text-primary hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-4">
                <Icon
                  className={`h-4 w-4 transition-colors ${
                    isActive ? 'text-accent-cyan' : 'text-text-tertiary group-hover:text-text-primary'
                  }`}
                />
                <span className={`text-[10px] font-bold uppercase tracking-widest ${isActive ? 'text-text-primary' : ''}`}>
                  {item.name}
                </span>
              </div>
              {isActive && <div className="w-1 h-3 bg-accent-cyan shadow-[0_0_8px_#00b4ff]"></div>}
            </Link>
          );
        })}
      </nav>

      {/* Decorative Module */}
      <div className="px-4 py-6 border border-[#2a2a35] bg-[#11111a]/50 rounded-sm relative overflow-hidden opacity-40">
         <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-accent-cyan/30 to-transparent"></div>
         <div className="text-[8px] font-mono text-text-tertiary uppercase tracking-widest mb-2">Sync_Status</div>
         <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-accent-cyan rounded-full"></div>
            <span className="text-[9px] font-black uppercase text-accent-cyan">Connected_To_Grid</span>
         </div>
      </div>
    </div>
  );
}
