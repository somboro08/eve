import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import prisma from '@/lib/prisma';
import RecruitmentDashboard from '@/components/recruitment/RecruitmentDashboard';
import RecruitmentStats from '@/components/recruitment/RecruitmentStats';
import { Terminal, Activity, Zap, Users, Building2, Wrench, ArrowRight, ArrowLeft } from 'lucide-react';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const event = await prisma.event.findUnique({
    where: { id },
    select: { name: true },
  });

  return {
    title: `Recruitment_Control - ${event?.name || 'Mission'}`,
  };
}

export default async function RecruitmentPage({ params }: PageProps) {
  const { id: eventId } = await params;
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect('/auth/signin');
  }

  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: {
      organizer: true,
      staff: { take: 5 },
      sponsors: { take: 5 },
      providers: { take: 5 },
    },
  });

  if (!event) {
    notFound();
  }

  if (event.organizerId !== session.user.id) {
    redirect('/dashboard');
  }

  const [staffCount, sponsorsCount, providersCount, pendingRequests] = await Promise.all([
    prisma.staff.count({ where: { eventId } }),
    prisma.sponsor.count({ where: { eventId } }),
    prisma.provider.count({ where: { eventId } }),
    prisma.recruitmentRequest.count({
      where: {
        eventId,
        status: 'PENDING',
      },
    }),
  ]);

  return (
    <div className="space-y-10 font-mono animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Tactical Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 border-b border-[#2a2a35] pb-10">
        <div>
          <div className="flex items-center gap-3 mb-4">
             <div className="p-2 border border-accent-cyan/30 rounded-sm bg-accent-cyan/5">
                <Terminal className="w-5 h-5 text-accent-cyan" />
             </div>
             <h1 className="text-2xl font-thin text-text-primary uppercase tracking-[0.2em]">
               Recruitment_Command_Center
             </h1>
          </div>
          <p className="text-[10px] text-text-tertiary uppercase tracking-widest max-w-xl leading-relaxed">
            Initialize task force acquisition, patron networking, and logistics provisioning for active mission node.
          </p>
          <div className="mt-6">
            <Link
              href={`/events/${eventId}`}
              className="inline-flex items-center gap-2 text-[9px] font-bold text-accent-cyan hover:text-white uppercase tracking-[0.2em] transition-colors group"
            >
              <ArrowLeft size={12} className="group-hover:-translate-x-1 transition-transform" /> _Return_To_Mission_Feed
            </Link>
          </div>
        </div>
        
        <div className="bg-[#11111a] rounded-sm p-6 border border-[#2a2a35] relative group overflow-hidden">
          <div className="absolute top-0 right-0 w-1 h-8 bg-accent-purple opacity-50"></div>
          <h3 className="text-[10px] font-bold text-text-primary uppercase tracking-[0.3em] mb-2">{event.name}</h3>
          <div className="flex items-center gap-3">
             <div className="w-1.5 h-1.5 bg-accent-purple rounded-full shadow-[0_0_8px_#a064ff]"></div>
             <p className="text-[9px] text-text-tertiary uppercase tracking-widest">
               Window_Active // {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase()}
             </p>
          </div>
        </div>
      </div>

      {/* Module Segments */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-10">
          {/* Tactical Stats Module */}
          <div className="border border-[#2a2a35] bg-black/20 rounded-sm p-8 relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <Activity size={100} />
             </div>
             <RecruitmentStats
               eventId={eventId}
               eventDate={event.date}
             />
          </div>

          {/* Core Dashboard Logic */}
          <div className="border border-[#2a2a35] bg-black/20 rounded-sm p-8">
             <RecruitmentDashboard eventId={eventId} />
          </div>
        </div>

        {/* Sidebar Controllers */}
        <div className="lg:col-span-4 space-y-10">
          {/* Rapid Acquisition Module */}
          <div className="border border-[#2a2a35] bg-[#11111a]/40 p-8 rounded-sm relative group overflow-hidden">
            <div className="absolute top-0 left-0 w-8 h-[1px] bg-accent-cyan"></div>
            <h3 className="text-[10px] font-black text-text-primary uppercase tracking-[0.4em] mb-8 flex items-center gap-3">
               <Zap className="w-3.5 h-3.5 text-accent-cyan" /> Rapid_Aquisition
            </h3>
            <div className="space-y-4">
              {[
                { label: "Acquire_Task_Force", href: "/recruitment/marketplace?tab=staff", icon: Users, color: "text-accent-purple" },
                { label: "Locate_Mission_Patrons", href: "/recruitment/marketplace?tab=sponsors", icon: Building2, color: "text-accent-cyan" },
                { label: "Logistics_Provisioning", href: "/recruitment/marketplace?tab=providers", icon: Wrench, color: "text-accent-orange" },
              ].map((action, i) => (
                <Link
                  key={i}
                  href={action.href}
                  className="flex items-center justify-between p-4 border border-[#2a2a35] bg-[#0a0a0f] rounded-sm hover:border-text-secondary transition-all group/link"
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-2 border border-[#2a2a35] rounded-sm bg-black/40 ${action.color} group-hover/link:border-current transition-colors`}>
                      <action.icon size={14} />
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-widest text-text-secondary group-hover/link:text-text-primary transition-colors">{action.label}</span>
                  </div>
                  <ArrowRight size={12} className="text-text-tertiary group-hover/link:translate-x-1 group-hover/link:text-white transition-all" />
                </Link>
              ))}
            </div>
          </div>

          {/* Logic Suggestions Module */}
          <div className="border border-[#2a2a35] bg-[#11111a]/40 p-8 rounded-sm relative group overflow-hidden">
            <h3 className="text-[10px] font-black text-text-primary uppercase tracking-[0.4em] mb-8">System_Optimization</h3>
            <div className="space-y-4">
              {event.staff.length === 0 && (
                <div className="p-4 border border-accent-purple/20 bg-accent-purple/5 rounded-sm animate-pulse">
                  <p className="text-[9px] text-accent-purple uppercase tracking-widest leading-relaxed">
                    💡 LOGIC_ALERT: Zero_Task_Force_Detected. Initialize_Staff_Recruitment_Protocol.
                  </p>
                </div>
              )}
              {event.sponsors.length === 0 && (
                <div className="p-4 border border-accent-cyan/20 bg-accent-cyan/5 rounded-sm">
                  <p className="text-[9px] text-accent-cyan uppercase tracking-widest leading-relaxed">
                    💡 OPT_NOTICE: High_Budget_Variance. Secure_Mission_Patrons_To_Stabilize.
                  </p>
                </div>
              )}
              <div className="p-4 border border-[#2a2a35] bg-black/20 rounded-sm opacity-50">
                 <p className="text-[8px] text-text-tertiary uppercase tracking-widest">
                   Status: All_Systems_Nominal // Standing_By
                 </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
