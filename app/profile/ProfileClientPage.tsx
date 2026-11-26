"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import {
  Linkedin,
  Trophy,
  Github,
  Globe,
  Plus,
  Edit2,
  Trash2,
  Mail,
  MapPin,
  Phone,
  Calendar,
  Users,
  Award,
  GraduationCap,
  Briefcase,
  TrendingUp,
  Share2,
  Download,
  Check,
  X,
  Save,
  Upload,
  Settings,
  Bell,
  Shield,
  CreditCard,
  Building,
  User as UserIcon,
  ChevronRight,
  ExternalLink,
  Camera,
  ArrowRight,
  Terminal,
  Cpu,
  Zap,
  Activity,
  LogOut
} from "lucide-react";

// Define a type for the collected form data
type ProfileFormData = {
  id: string;
  email?: string | null;
  name?: string | null;
  role?: 'INDIVIDUAL' | 'ORGANIZATION' | null;
  image?: string | null;
  professionalTitle?: string | null;
  bio?: string | null;
  linkedinUrl?: string | null;
  githubUrl?: string | null;
  websiteUrl?: string | null;

  individualProfile?: {
    id: string;
    firstName?: string | null;
    lastName?: string | null;
    dateOfBirth?: string | null;
    gender?: string | null;
    address?: string | null;
    phoneNumber?: string | null;
    profilePicture?: string | null;
  } | null;

  organizationProfile?: {
    id: string;
    organizationName?: string | null;
    industry?: string | null;
    website?: string | null;
    contactPersonName?: string | null;
    contactPersonEmail?: string | null;
    phoneNumber?: string | null;
    logo?: string | null;
  } | null;

  experiences: Experience[];
  education: Education[];
  events: UserEvent[];
  skills?: string[];
  languages?: string[];
  stats?: {
    eventsCreated: number;
    eventsAttended: number;
    totalParticipants: number;
    completionRate: number;
  };
};

interface Experience {
  id: string;
  title: string;
  company: string;
  location?: string | null;
  startDate: string;
  endDate?: string | null;
  description?: string | null;
  currentlyWorking?: boolean;
}

interface Education {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy?: string | null;
  startDate: string;
  endDate?: string | null;
  description?: string | null;
  currentlyStudying?: boolean;
}

interface UserEvent {
  id: string;
  name: string;
  description?: string | null;
  date: string;
  location?: string | null;
  status?: 'draft' | 'published' | 'ongoing' | 'completed';
  participants: number;
  image?: string;
}

export default function ProfileClientPage({ user: initialUser }: { user: ProfileFormData }) {
  const { data: session } = useSession();
  const [user, setUser] = useState<ProfileFormData>(initialUser);
  const [activeTab, setActiveTab] = useState('overview');
  const [isSaving, setIsSaving] = useState<string | null>(null);
  const [editingSection, setEditingSection] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: initialUser.name || "",
    professionalTitle: initialUser.professionalTitle || "",
    bio: initialUser.bio || "",
    linkedinUrl: initialUser.linkedinUrl || "",
    githubUrl: initialUser.githubUrl || "",
    websiteUrl: initialUser.websiteUrl || "",
    firstName: initialUser.individualProfile?.firstName || "",
    lastName: initialUser.individualProfile?.lastName || "",
    address: initialUser.individualProfile?.address || "",
    phoneNumber: initialUser.individualProfile?.phoneNumber || "",
    organizationName: initialUser.organizationProfile?.organizationName || "",
    industry: initialUser.organizationProfile?.industry || "",
    orgWebsite: initialUser.organizationProfile?.website || "",
    contactPersonName: initialUser.organizationProfile?.contactPersonName || "",
    contactPersonEmail: initialUser.organizationProfile?.contactPersonEmail || "",
    orgPhoneNumber: initialUser.organizationProfile?.phoneNumber || "",
  });

  const handleUpdateSection = async (section: string) => {
    setIsSaving(section);
    let updateData: any = {};
    if (section === 'basic') {
      updateData = {
        name: formData.name,
        professionalTitle: formData.professionalTitle,
        bio: formData.bio,
        firstName: formData.firstName,
        lastName: formData.lastName,
        organizationName: formData.organizationName,
        industry: formData.industry,
      };
    } else if (section === 'contact') {
      updateData = {
        address: formData.address,
        phoneNumber: formData.phoneNumber,
        orgPhoneNumber: formData.orgPhoneNumber,
        contactPersonEmail: formData.contactPersonEmail,
        websiteUrl: formData.websiteUrl,
        orgWebsite: formData.orgWebsite,
        linkedinUrl: formData.linkedinUrl,
        githubUrl: formData.githubUrl,
      };
    }

    try {
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData),
      });

      if (response.ok) {
        const updated = await response.json();
        setUser({ ...user, ...updated });
        setEditingSection(null);
      }
    } catch (error) {
      console.error("Update error", error);
    } finally {
      setIsSaving(null);
    }
  };

  const formatDate = (dateString: string | undefined | null, currently?: boolean) => {
    if (currently) return "PRÉSENT";
    if (!dateString) return "";
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-US", { year: "numeric", month: "short" }).toUpperCase();
  };

  const tabs = [
    { id: 'overview', label: 'OVERVIEW', icon: user.role === 'INDIVIDUAL' ? UserIcon : Building },
    { id: 'experience', label: 'LOGS_EXP', icon: Briefcase },
    { id: 'events', label: 'MISSIONS', icon: Calendar },
    { id: 'settings', label: 'KERNEL_CFG', icon: Settings },
  ];

  const InputModule = ({ label, value, onChange, placeholder = "", type = "text" }: any) => (
    <div className="space-y-2">
      <label className="text-[9px] font-mono font-bold uppercase tracking-widest text-text-tertiary">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-[#11111a] border border-[#2a2a35] rounded-sm py-2 px-4 text-[11px] font-mono text-text-primary focus:border-accent-cyan outline-none transition-colors placeholder:text-[#2a2a35]"
      />
    </div>
  );

  const SectionHeader = ({ title, sectionId, icon: Icon, color = "text-accent-cyan" }: any) => (
    <div className="flex items-center justify-between mb-8 border-b border-[#2a2a35] pb-4">
      <div className="flex items-center gap-3">
        <div className={`p-2 border border-[#2a2a35] rounded-sm ${color} bg-black/20`}>
          <Icon size={16} strokeWidth={1.5} />
        </div>
        <h3 className="text-[11px] font-mono font-bold text-text-primary uppercase tracking-[0.3em]">{title}</h3>
      </div>
      {editingSection === sectionId ? (
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setEditingSection(null)}
            className="p-1.5 border border-[#2a2a35] text-text-tertiary hover:text-white rounded-sm transition-all"
          >
            <X size={14} />
          </button>
          <button 
            onClick={() => handleUpdateSection(sectionId)}
            disabled={!!isSaving}
            className="flex items-center gap-2 px-4 py-1.5 bg-accent-cyan text-black rounded-sm text-[9px] font-bold uppercase tracking-widest hover:bg-accent-cyan/80 transition-all shadow-[0_0_10px_rgba(0,180,255,0.2)] disabled:opacity-50"
          >
            {isSaving === sectionId ? <Zap size={12} className="animate-spin" /> : "Save_Buffer"}
          </button>
        </div>
      ) : (
        <button 
          onClick={() => setEditingSection(sectionId)}
          className="flex items-center gap-2 text-[9px] font-bold text-text-tertiary uppercase tracking-widest hover:text-accent-cyan transition-all border border-transparent hover:border-[#2a2a35] px-2 py-1 rounded-sm"
        >
          <Edit2 size={10} /> Edit_Module
        </button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#e8e8f0] font-jost selection:bg-accent-cyan/30">
      {/* Profile HUD Navigation */}
      <nav className="sticky top-16 z-40 bg-[#0a0a0f]/80 backdrop-blur-xl border-b border-[#2a2a35] px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between h-14">
          <div className="flex items-center gap-1 h-full">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 h-full px-5 border-b-2 transition-all text-[10px] font-bold uppercase tracking-[0.2em] ${
                  activeTab === tab.id
                    ? 'border-accent-cyan text-accent-cyan bg-accent-cyan/5 shadow-[inset_0_-10px_20px_-10px_rgba(0,180,255,0.1)]'
                    : 'border-transparent text-text-tertiary hover:text-text-primary'
                }`}
              >
                <tab.icon size={12} strokeWidth={2} />
                <span className="hidden sm:block">{tab.label}</span>
              </button>
            ))}
          </div>
          
          <div className="flex items-center gap-4">
            <button className="flex items-center gap-2 px-4 py-1.5 border border-[#2a2a35] text-text-tertiary rounded-sm text-[9px] font-bold uppercase tracking-widest hover:border-white hover:text-white transition-all">
              <Share2 size={12} /> Sync_Link
            </button>
            <Link 
              href="/events/new"
              className="flex items-center gap-2 px-5 py-1.5 bg-accent-orange text-black rounded-sm text-[9px] font-bold uppercase tracking-widest hover:bg-accent-orange/80 transition-all shadow-[0_0_15px_rgba(255,140,0,0.2)] active:scale-95"
            >
              <Plus size={12} strokeWidth={3} /> New_Msn
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Left Sidebar: ID Module */}
          <aside className="lg:col-span-4 space-y-10">
            <div className="border border-[#2a2a35] rounded-sm p-8 bg-[#11111a]/40 relative overflow-hidden group">
              {/* Corners */}
              <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-accent-cyan opacity-30"></div>
              <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-accent-cyan opacity-30"></div>

              <div className="relative w-40 h-40 mx-auto mb-10">
                <div className="w-full h-full rounded-sm overflow-hidden border border-[#2a2a35] relative z-10 p-1 bg-black/40">
                  {user.image ? (
                    <Image
                      src={user.image}
                      alt="Profile"
                      fill
                      sizes="160px"
                      className="object-cover opacity-80 group-hover:opacity-100 transition-opacity p-1"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-[#11111a]">
                      <UserIcon size={40} className="text-text-tertiary" />
                    </div>
                  )}
                </div>
                <div className="absolute -inset-2 bg-accent-cyan/5 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <label className="absolute -bottom-3 -right-3 p-3 bg-[#11111a] border border-[#2a2a35] rounded-sm text-accent-cyan shadow-2xl hover:border-accent-cyan transition-all z-20 cursor-pointer">
                  {isSaving === 'image' ? <Zap size={16} className="animate-spin" /> : <Camera size={16} />}
                  <input 
                    type="file" 
                    className="hidden" 
                    accept="image/*"
                    onChange={async (e) => {
                      if (e.target.files?.[0]) {
                        setIsSaving('image');
                        const file = e.target.files[0];
                        const formData = new FormData();
                        formData.append('file', file);
                        
                        try {
                          const uploadRes = await fetch('/api/upload', {
                            method: 'POST',
                            body: formData
                          });
                          
                          if (uploadRes.ok) {
                            const { url } = await uploadRes.json();
                            const profileRes = await fetch('/api/profile', {
                              method: 'PATCH',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ image: url })
                            });
                            
                            if (profileRes.ok) {
                              setUser({ ...user, image: url });
                            }
                          }
                        } catch (err) {
                          console.error("Upload failed", err);
                        } finally {
                          setIsSaving(null);
                        }
                      }
                    }}
                  />
                </label>
              </div>

              <div className="text-center space-y-2">
                <h2 className="text-2xl font-thin text-text-primary uppercase tracking-[0.1em]">
                  {user.role === 'INDIVIDUAL' ? `${user.individualProfile?.firstName || 'NULL'} ${user.individualProfile?.lastName || 'USER'}` : user.organizationProfile?.organizationName || 'NULL_ORG'}
                </h2>
                <p className="text-[10px] font-bold text-accent-cyan uppercase tracking-[0.3em]">{user.professionalTitle || "OPERATOR_CLASS_A"}</p>
              </div>
              
              <div className="mt-10 flex flex-col gap-3">
                <div className="flex items-center justify-between px-4 py-3 bg-[#0a0a0f] border border-[#2a2a35] rounded-sm">
                  <span className="text-[9px] font-bold text-text-tertiary uppercase tracking-widest">Auth_Level</span>
                  <span className="text-[9px] font-black text-accent-purple uppercase tracking-widest">{user.role}</span>
                </div>
                <div className="flex items-center justify-between px-4 py-3 bg-[#0a0a0f] border border-[#2a2a35] rounded-sm">
                  <span className="text-[9px] font-bold text-text-tertiary uppercase tracking-widest">Status</span>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-accent-orange rounded-full animate-pulse shadow-[0_0_8px_#ff8c00]"></div>
                    <span className="text-[9px] font-black text-accent-orange uppercase tracking-widest">PREMIUM</span>
                  </div>
                </div>
              </div>

              <div className="mt-10 pt-8 border-t border-[#2a2a35] grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-thin text-text-primary">{user.stats?.eventsCreated || 0}</div>
                  <div className="text-[8px] font-black text-text-tertiary uppercase tracking-widest mt-1">Deployments</div>
                </div>
                <div className="text-center border-l border-[#2a2a35]">
                  <div className="text-2xl font-thin text-text-primary">{user.stats?.totalParticipants || 0}</div>
                  <div className="text-[8px] font-black text-text-tertiary uppercase tracking-widest mt-1">Net_Impact</div>
                </div>
              </div>
            </div>

            {/* Core Verification */}
            <div className="p-6 border border-[#2a2a35] rounded-sm bg-[#11111a]/20 relative">
              <div className="flex items-center gap-4 text-accent-cyan mb-3">
                <Shield size={18} strokeWidth={1.5} />
                <span className="text-[10px] font-black uppercase tracking-[0.3em]">Identity_Verified</span>
              </div>
              <p className="text-[9px] text-text-tertiary leading-relaxed uppercase tracking-widest">Core_ID_Protocol_Validated // System_Clearance_Active</p>
            </div>
          </aside>

          {/* Right Content: Main Terminal */}
          <div className="lg:col-span-8 space-y-10">
            {activeTab === 'overview' && (
              <div className="space-y-10 animate-in fade-in slide-in-from-bottom-2 duration-500">
                
                {/* Identity & Bio Module */}
                <div className="border border-[#2a2a35] rounded-sm p-10 bg-[#11111a]/30 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                    <Terminal size={120} />
                  </div>
                  
                  <SectionHeader title="Core_Biography" sectionId="basic" icon={Terminal} />
                  
                  {editingSection === 'basic' ? (
                    <div className="space-y-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <InputModule 
                          label={user.role === 'INDIVIDUAL' ? "Subject_First_Name" : "Org_Entity_Name"} 
                          value={user.role === 'INDIVIDUAL' ? formData.firstName : formData.organizationName}
                          onChange={(val: string) => user.role === 'INDIVIDUAL' ? setFormData({...formData, firstName: val}) : setFormData({...formData, organizationName: val})}
                        />
                        <InputModule 
                          label="Mission_Title" 
                          value={formData.professionalTitle}
                          onChange={(val: string) => setFormData({...formData, professionalTitle: val})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-text-tertiary">Bio_Log_Data</label>
                        <textarea 
                          rows={5}
                          className="w-full bg-[#11111a] border border-[#2a2a35] rounded-sm py-3 px-4 text-[11px] font-mono text-text-primary focus:border-accent-cyan outline-none transition-colors resize-none placeholder:text-[#2a2a35]"
                          value={formData.bio}
                          onChange={(e) => setFormData({...formData, bio: e.target.value})}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="bg-black/20 border border-[#2a2a35] p-6 rounded-sm">
                      <p className="text-[11px] font-mono leading-relaxed text-text-secondary uppercase tracking-widest">
                        {user.bio || "ERROR: NO_LOG_DATA_FOUND // Awaiting_Input..."}
                      </p>
                    </div>
                  )}
                </div>

                {/* Comms & Grid Module */}
                <div className="border border-[#2a2a35] rounded-sm p-10 bg-[#11111a]/30 relative overflow-hidden">
                  <SectionHeader title="Comm_Protocol_Registry" sectionId="contact" icon={Globe} color="text-accent-purple" />
                  
                  {editingSection === 'contact' ? (
                    <div className="space-y-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <InputModule label="Primary_Mail_Channel" value={user.email} onChange={() => {}} disabled={true} />
                        <InputModule 
                          label="Vox_Channel_Freq" 
                          value={user.role === 'INDIVIDUAL' ? formData.phoneNumber : formData.orgPhoneNumber}
                          onChange={(val: string) => user.role === 'INDIVIDUAL' ? setFormData({...formData, phoneNumber: val}) : setFormData({...formData, orgPhoneNumber: val})}
                        />
                        <InputModule 
                          label="GitHub_Node_ID" 
                          value={formData.githubUrl}
                          onChange={(val: string) => setFormData({...formData, githubUrl: val})}
                        />
                        <InputModule 
                          label="LinkedIn_Network_Node" 
                          value={formData.linkedinUrl}
                          onChange={(val: string) => setFormData({...formData, linkedinUrl: val})}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-6">
                        <div className="flex items-center gap-4 p-4 border border-[#2a2a35] bg-black/40 rounded-sm">
                          <div className="p-2 border border-[#2a2a35] text-accent-cyan rounded-sm"><Mail size={14} /></div>
                          <div>
                            <span className="text-[8px] font-mono text-text-tertiary uppercase tracking-widest block mb-1">Email_Address</span>
                            <span className="text-[10px] font-bold text-text-primary uppercase tracking-widest">{user.email}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 p-4 border border-[#2a2a35] bg-black/40 rounded-sm">
                          <div className="p-2 border border-[#2a2a35] text-accent-orange rounded-sm"><Phone size={14} /></div>
                          <div>
                            <span className="text-[8px] font-mono text-text-tertiary uppercase tracking-widest block mb-1">Comm_Channel</span>
                            <span className="text-[10px] font-bold text-text-primary uppercase tracking-widest">{user.individualProfile?.phoneNumber || user.organizationProfile?.phoneNumber || "NO_CHANNEL_ACTIVE"}</span>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-6">
                        <div className="flex items-center gap-4 p-4 border border-[#2a2a35] bg-black/40 rounded-sm">
                          <div className="p-2 border border-[#2a2a35] text-text-primary rounded-sm"><Github size={14} /></div>
                          <div>
                            <span className="text-[8px] font-mono text-text-tertiary uppercase tracking-widest block mb-1">GitHub_Ref</span>
                            <Link href={user.githubUrl || "#"} className="text-[10px] font-bold text-accent-cyan hover:underline uppercase tracking-widest">{user.githubUrl ? "NODE_CONNECTED" : "AWAITING_LINK"}</Link>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 p-4 border border-[#2a2a35] bg-black/40 rounded-sm">
                          <div className="p-2 border border-[#2a2a35] text-blue-500 rounded-sm"><Linkedin size={14} /></div>
                          <div>
                            <span className="text-[8px] font-mono text-text-tertiary uppercase tracking-widest block mb-1">LinkedIn_Ref</span>
                            <Link href={user.linkedinUrl || "#"} className="text-[10px] font-bold text-accent-purple hover:underline uppercase tracking-widest">{user.linkedinUrl ? "LINK_ESTABLISHED" : "AWAITING_LINK"}</Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'experience' && (
              <div className="space-y-10 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="border border-[#2a2a35] rounded-sm p-10 bg-[#11111a]/30 relative overflow-hidden">
                  <SectionHeader title="Exp_Deployment_Logs" sectionId="exp" icon={Activity} color="text-accent-orange" />
                  <div className="space-y-12">
                    {user.experiences.length > 0 ? user.experiences.map((exp, idx) => (
                      <div key={exp.id} className="relative pl-12 group">
                        <div className="absolute left-0 top-0 bottom-0 w-[1px] bg-[#2a2a35] group-last:bottom-auto group-last:h-6"></div>
                        <div className="absolute left-[-4px] top-1.5 w-2 h-2 rounded-sm bg-accent-orange shadow-[0_0_8px_#ff8c00]"></div>
                        <div className="flex justify-between items-start">
                          <div className="space-y-2">
                            <h4 className="text-[13px] font-bold text-text-primary uppercase tracking-[0.1em]">{exp.title}</h4>
                            <p className="text-[10px] font-bold text-accent-orange uppercase tracking-widest">{exp.company} // {exp.location}</p>
                            <p className="text-[11px] font-mono leading-relaxed text-text-tertiary uppercase tracking-wider max-w-xl bg-black/20 p-4 rounded-sm border border-[#2a2a35]/50 mt-4">{exp.description}</p>
                          </div>
                          <div className="text-right">
                            <span className="text-[9px] font-black text-text-tertiary uppercase tracking-widest bg-[#11111a] px-3 py-1 border border-[#2a2a35] rounded-sm">
                              {formatDate(exp.startDate)} // {formatDate(exp.endDate, exp.currentlyWorking)}
                            </span>
                          </div>
                        </div>
                      </div>
                    )) : (
                      <div className="py-12 border border-dashed border-[#2a2a35] rounded-sm text-center">
                         <p className="text-[10px] font-mono text-text-tertiary uppercase tracking-widest">No_Deployment_Logs_Found</p>
                      </div>
                    )}
                    <button className="w-full py-8 border border-dashed border-[#2a2a35] rounded-sm text-[10px] font-bold text-text-tertiary uppercase tracking-[0.3em] hover:border-accent-orange hover:text-accent-orange hover:bg-accent-orange/5 transition-all flex flex-col items-center gap-4 group">
                      <Plus size={20} className="group-hover:scale-110 transition-transform" /> Append_New_Log_Entry
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'events' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                {user.events.length > 0 ? user.events.map(event => (
                  <div key={event.id} className="border border-[#2a2a35] rounded-sm overflow-hidden group bg-[#11111a]/40 hover:border-accent-cyan/50 transition-all relative">
                    <div className="relative h-48 bg-black/40 grayscale group-hover:grayscale-0 transition-all duration-700 overflow-hidden">
                      <Image src={event.image || "/undraw_events-calendar_sudy.svg"} alt={event.name} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover group-hover:scale-110 transition-transform duration-700" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0f] via-[#0a0a0f]/20 to-transparent"></div>
                      <div className="absolute top-4 left-4">
                        <span className="px-3 py-1 bg-black/80 border border-accent-cyan/30 text-accent-cyan text-[8px] font-black uppercase tracking-[0.3em] rounded-sm backdrop-blur-md">
                          Mission_{event.status?.toUpperCase() || "ACTIVE"}
                        </span>
                      </div>
                    </div>
                    <div className="p-8 relative">
                      <h4 className="text-base font-thin text-text-primary mb-4 uppercase tracking-[0.1em]">{event.name}</h4>
                      <div className="flex items-center gap-6 text-[9px] font-bold text-text-tertiary uppercase tracking-widest mb-8">
                        <div className="flex items-center gap-2 text-accent-purple"><Calendar size={12} /> {new Date(event.date).toLocaleDateString()}</div>
                        <div className="flex items-center gap-2 text-accent-cyan"><Users size={12} /> {event.participants} Units</div>
                      </div>
                      <Link href={`/events/${event.id}`} className="flex items-center justify-between group/btn w-full px-4 py-2 border border-[#2a2a35] text-[9px] font-black text-text-tertiary uppercase tracking-[0.3em] hover:border-accent-cyan hover:text-accent-cyan transition-all">
                        Execute_Command_Center <ArrowRight size={12} className="group-hover/btn:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>
                )) : (
                  <div className="col-span-full py-32 border border-dashed border-[#2a2a35] rounded-sm text-center bg-[#11111a]/20">
                    <Zap className="mx-auto mb-6 text-text-tertiary opacity-20" size={40} />
                    <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-text-tertiary">Awaiting_Mission_Initialization</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-10 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="border border-[#2a2a35] rounded-sm p-10 bg-[#11111a]/30 relative overflow-hidden">
                  <SectionHeader title="Secure_Kernel_Options" sectionId="security" icon={Shield} color="text-accent-pink" />
                  <div className="space-y-4">
                    {[
                      { label: "Two_Factor_Auth", desc: "Dual_Key_Verification_Protocol", icon: Shield },
                      { label: "Channel_Alerts", desc: "Push_Encrypted_Notifications", icon: Bell, active: true },
                      { label: "Public_Grid_Presence", desc: "Allow_External_Node_Discovery", icon: Users, active: true }
                    ].map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-6 border border-[#2a2a35] bg-[#0a0a0f]/40 rounded-sm hover:border-[#404054] transition-colors group">
                        <div>
                          <div className="text-[11px] font-bold text-text-primary uppercase tracking-[0.2em] group-hover:text-accent-pink transition-colors">{item.label}</div>
                          <p className="text-[9px] text-text-tertiary uppercase tracking-widest mt-1">{item.desc}</p>
                        </div>
                        <button className={`w-10 h-5 rounded-full transition-all relative border ${item.active ? 'border-accent-pink bg-accent-pink/20' : 'border-[#2a2a35] bg-transparent'}`}>
                          <div className={`absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full transition-all ${item.active ? 'left-6 bg-accent-pink shadow-[0_0_8px_#ff46aa]' : 'left-1 bg-text-tertiary'}`}></div>
                        </button>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-12 pt-10 border-t border-[#2a2a35] flex justify-between items-center">
                    <div className="text-left">
                       <h4 className="text-[10px] font-bold text-accent-pink uppercase tracking-widest">Danger_Zone</h4>
                       <p className="text-[8px] text-text-tertiary uppercase mt-1">Irreversible_System_Actions</p>
                    </div>
                    <button className="px-6 py-2 border border-accent-pink/30 text-accent-pink text-[9px] font-bold uppercase tracking-widest hover:bg-accent-pink hover:text-black transition-all rounded-sm shadow-[0_0_15px_rgba(255,70,170,0.1)]">
                       Terminate_Account
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
