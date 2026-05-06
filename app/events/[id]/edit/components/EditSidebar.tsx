"use client";

import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';
import { 
  Users, Mic, Building, Truck, UserCheck, CalendarDays, 
  Hotel, Ticket, Folder, Image, CreditCard, Globe, 
  Mail, ClipboardList, BarChart, Settings, Lock, 
  Puzzle, Bell, Palette, Info, Activity,
  ChevronRight,
  Terminal,
  Zap
} from 'lucide-react';

const generalSections = [
    { name: 'Core_Info', href: 'info', icon: Info, color: 'text-accent-cyan' },
    { name: 'Mission_Timeline', href: 'agenda', icon: CalendarDays, color: 'text-accent-cyan' },
    { name: 'Unit_Registry', href: 'participants', icon: UserCheck, color: 'text-accent-cyan' },
    { name: 'Data_Assets', href: 'assets', icon: Folder, color: 'text-accent-cyan' },
    { name: 'Comm_Channels', href: 'communication', icon: Mail, color: 'text-accent-cyan' },
    { name: 'Field_Activity', href: 'interactions', icon: Activity, color: 'text-accent-cyan' },
    { name: 'Task_Force', href: 'staff', icon: Users, color: 'text-accent-cyan' },
    { name: 'Command_Speakers', href: 'speakers', icon: Mic, color: 'text-accent-cyan' },
    { name: 'Patron_Network', href: 'sponsors', icon: Building, color: 'text-accent-cyan' },
    { name: 'Logistics_Providers', href: 'providers', icon: Truck, color: 'text-accent-cyan' },
];

const configSections = [
    { name: 'Kernel_Config', href: 'configuration/settings', icon: Settings, color: 'text-accent-purple' },
    { name: 'Access_Credits', href: 'configuration/tickets', icon: Ticket, color: 'text-accent-purple' },
    { name: 'API_Bridge', href: 'configuration/integrations', icon: Puzzle, color: 'text-accent-purple' },
    { name: 'Signal_Alerts', href: 'configuration/notifications', icon: Bell, color: 'text-accent-purple' },
    { name: 'UI_Skin_Kernel', href: 'configuration/customization', icon: Palette, color: 'text-accent-purple' },
];

export default function EditSidebar() {
    const { id } = useParams();
    const pathname = usePathname();

    const isConfig = pathname.includes('/configuration');
    const sections = isConfig ? configSections : generalSections;

    return (
        <div className="w-72 border-r border-[#2a2a35] bg-[#0a0a0f]/60 backdrop-blur-xl p-6 h-full flex flex-col z-20">
            <div className="mb-10 flex items-center gap-3">
                <Terminal className={`w-3.5 h-3.5 ${isConfig ? 'text-accent-purple' : 'text-accent-cyan'}`} />
                <h2 className="text-[10px] font-black text-text-primary uppercase tracking-[0.3em]">
                    {isConfig ? 'Kernel_Space' : 'Command_Center'}
                </h2>
            </div>
            
            <nav className="flex-1 space-y-1 custom-scrollbar overflow-y-auto pr-2">
                {sections.map((section) => {
                    const href = `/events/${id}/edit/${section.href}`;
                    const isActive = pathname === href || (section.href === 'info' && pathname === `/events/${id}/edit`);
                    const Icon = section.icon;
                    
                    return (
                        <Link
                            key={section.name}
                            href={href}
                            className={`flex items-center justify-between px-4 py-2.5 border rounded-sm transition-all group ${
                                isActive
                                    ? `border-${section.color.split('-')[1]}-${section.color.split('-')[2]} bg-${section.color.split('-')[1]}-${section.color.split('-')[2]}/5 ${section.color} shadow-[0_0_10px_rgba(0,0,0,0.3)]`
                                    : 'border-transparent text-text-tertiary hover:text-text-secondary hover:bg-white/5'
                            }`}
                        >
                            <div className="flex items-center gap-4">
                                <Icon size={14} className={`transition-colors ${isActive ? section.color : 'group-hover:text-text-primary'}`} />
                                <span className={`text-[10px] font-bold uppercase tracking-widest ${isActive ? 'text-text-primary' : ''}`}>{section.name}</span>
                            </div>
                            {isActive && <div className={`w-1 h-3 bg-current shadow-[0_0_8px_currentColor] ${section.color}`}></div>}
                        </Link>
                    );
                })}
            </nav>
            
            <div className="mt-auto pt-8 border-t border-[#2a2a35]">
                <div className="bg-[#11111a] border border-[#2a2a35] rounded-sm p-4 group hover:border-accent-cyan/30 transition-all">
                   <div className="flex items-center justify-between mb-2">
                      <span className="text-[8px] font-mono text-text-tertiary uppercase tracking-widest">Node_Status</span>
                      <div className="flex items-center gap-1.5">
                         <div className="w-1.5 h-1.5 bg-accent-cyan rounded-full animate-pulse shadow-[0_0_8px_#00b4ff]"></div>
                         <span className="text-[9px] font-black text-accent-cyan uppercase tracking-widest">LIVE</span>
                      </div>
                   </div>
                   <p className="text-[8px] font-mono text-text-tertiary uppercase leading-relaxed">Encrypted_Uplink // Sector_07</p>
                </div>
            </div>
        </div>
    );
}
