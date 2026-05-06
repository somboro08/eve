import { ReactNode } from 'react';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import prisma from '@/lib/prisma';
import NotificationsBell from '@/components/recruitment/NotificationsBell';
import RecruitmentSidebar from '@/components/recruitment/RecruitmentSidebar';
import { Terminal, Activity, Shield, ChevronRight, User } from 'lucide-react';
import Link from 'next/link';

interface LayoutProps {
  children: ReactNode;
  params: Promise<{ id: string }>;
}

export default async function RecruitmentLayout({ children, params }: LayoutProps) {
  const { id: eventId } = await params;
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect('/auth/signin');
  }

  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { organizerId: true, name: true },
  });

  if (!event || event.organizerId !== session.user.id) {
    redirect('/dashboard');
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#e8e8f0] font-mono selection:bg-accent-cyan/30 flex flex-col">
      {/* Recruitment HUD Header */}
      <header className="bg-[#0a0a0f]/80 backdrop-blur-xl border-b border-[#2a2a35] sticky top-0 z-50">
        <div className="max-w-[1800px] mx-auto px-6 flex items-center justify-between h-16">
          <div className="flex items-center gap-10">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="p-1.5 border border-accent-cyan/30 rounded-sm bg-accent-cyan/5 group-hover:border-accent-cyan transition-all">
                <Terminal className="w-4 h-4 text-accent-cyan" />
              </div>
              <span className="text-[11px] font-black uppercase tracking-[0.3em] text-text-primary">EventFlow_Pro</span>
            </Link>
            
            <div className="flex items-center gap-4 text-text-tertiary">
              <ChevronRight size={14} />
              <div className="flex items-center gap-3">
                 <div className="p-1 border border-[#2a2a35] rounded-sm bg-[#11111a]">
                    <Activity className="w-3 h-3 text-accent-purple" />
                 </div>
                 <span className="text-[10px] font-bold uppercase tracking-widest text-text-secondary">{event.name}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <NotificationsBell />
            <div className="flex items-center gap-4 pl-6 border-l border-[#2a2a35]">
              <div className="text-right hidden md:block">
                <div className="text-[9px] font-black text-text-primary uppercase tracking-widest">
                  {session.user.name}
                </div>
                <div className="text-[8px] text-accent-cyan uppercase tracking-widest mt-0.5">
                  Lead_Organizer
                </div>
              </div>
              <div className="w-8 h-8 border border-accent-cyan/30 rounded-sm bg-accent-cyan/5 flex items-center justify-center relative overflow-hidden group hover:border-accent-cyan transition-all">
                 {session.user.image ? (
                    <img src={session.user.image} className="w-full h-full object-cover opacity-80" />
                 ) : (
                    <User size={14} className="text-accent-cyan" />
                 )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Workspace Grid */}
      <div className="max-w-[1800px] mx-auto w-full px-6 py-10 flex-1 flex flex-col lg:flex-row gap-10">
        {/* Sidebar Console */}
        <aside className="lg:w-72 flex-shrink-0">
          <div className="sticky top-28">
             <RecruitmentSidebar eventId={eventId} />
          </div>
        </aside>

        {/* Tactical Content Area */}
        <main className="flex-1 min-w-0">
          <div className="border border-[#2a2a35] bg-[#11111a]/30 backdrop-blur-sm rounded-sm p-10 relative group shadow-2xl">
             {/* Decorative Corners */}
             <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-accent-cyan opacity-20 group-hover:opacity-100 transition-opacity"></div>
             <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-accent-cyan opacity-20 group-hover:opacity-100 transition-opacity"></div>
             
             {children}
          </div>
        </main>
      </div>

      {/* HUD Footer Decoration */}
      <footer className="py-6 px-10 border-t border-[#2a2a35] bg-black/20 mt-10">
        <div className="max-w-[1800px] mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-[9px] text-text-tertiary uppercase tracking-widest font-mono">
            © 2026 EventFlow_Pro // Talent_Acquisition_Module // Active_Node: Sector_07
          </div>
          <div className="flex items-center gap-8 font-mono">
            <Link href="/aide" className="text-[9px] text-text-tertiary hover:text-accent-cyan uppercase tracking-widest transition-colors">Support_Logs</Link>
            <Link href="/contact" className="text-[9px] text-text-tertiary hover:text-accent-cyan uppercase tracking-widest transition-colors">Direct_Uplink</Link>
            <Link href="/conditions" className="text-[9px] text-text-tertiary hover:text-accent-cyan uppercase tracking-widest transition-colors">Legal_Protocols</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
