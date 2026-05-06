'use client';

import { useState } from 'react';
import { FormConfig } from '../types/form-types';
import {
  Settings,
  Bell,
  Lock,
  Globe,
  Users,
  Clock,
  Download,
  Upload,
  Copy,
  Save,
  Eye,
  Code,
  QrCode,
  Palette,
  Link as LinkIcon,
  Shield,
  Zap,
  BarChart,
  Mail,
  MessageSquare,
  Calendar,
  MapPin,
  UserPlus,
  FileText,
  Terminal,
  Activity,
  Cpu
} from 'lucide-react';

interface FormSettingsProps {
  form: FormConfig;
  onUpdateForm: (updates: Partial<FormConfig>) => void;
  onStyleChange: (styleUpdates: Partial<FormConfig['style']>) => void;
}

export default function FormSettings({ form, onUpdateForm, onStyleChange }: FormSettingsProps) {
  const [activeSection, setActiveSection] = useState('general');
  const [uploading, setUploading] = useState(false);

  const sections = [
    { id: 'general', label: 'GENERAL_CONFIG', icon: Settings },
    { id: 'style', label: 'INTERFACE_UI', icon: Palette },
    { id: 'notifications', label: 'COMM_PROTOCOLS', icon: Bell },
    { id: 'recruitment', label: 'TALENT_ENGINE', icon: FileText },
    { id: 'access', label: 'SECURE_GATE', icon: Lock },
    { id: 'integrations', label: 'EXTERNAL_APIS', icon: Zap },
    { id: 'analytics', label: 'DATA_STREAM', icon: BarChart },
    { id: 'advanced', label: 'KERNEL_OPTS', icon: Shield },
  ];

  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const response = await fetch('/api/upload', { method: 'POST', body: formData });
      if (!response.ok) throw new Error('UPLOAD_FAILED');
      const data = await response.json();
      onUpdateForm({ logo: data.url });
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const InputModule = ({ label, value, onChange, type = "text", placeholder = "" }: any) => (
    <div className="space-y-2">
      <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-text-tertiary">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-[#11111a] border border-[#2a2a35] rounded-sm py-2.5 px-4 text-[11px] font-mono text-text-primary focus:border-accent-cyan outline-none transition-colors placeholder:text-[#2a2a35]"
      />
    </div>
  );

  const ToggleModule = ({ label, checked, onChange, sublabel }: any) => (
    <div className="flex items-center justify-between p-4 border border-[#2a2a35] bg-[#11111a]/30 rounded-sm group hover:border-[#404054] transition-all">
      <div>
        <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-text-primary">{label}</div>
        {sublabel && <div className="text-[8px] font-mono text-text-tertiary uppercase mt-1">{sublabel}</div>}
      </div>
      <button 
        onClick={() => onChange(!checked)}
        className={`w-10 h-5 rounded-full transition-all relative border ${checked ? 'border-accent-cyan bg-accent-cyan/20' : 'border-[#2a2a35] bg-transparent'}`}
      >
        <div className={`absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full transition-all ${checked ? 'left-6 bg-accent-cyan shadow-[0_0_8px_#00b4ff]' : 'left-1 bg-text-tertiary'}`}></div>
      </button>
    </div>
  );

  return (
    <div className="h-full flex bg-[#0a0a0f] text-[#e8e8f0] font-mono">
      {/* Settings Navigation Sidebar */}
      <div className="w-72 border-r border-[#2a2a35] bg-[#0a0a0f]/60 backdrop-blur-xl overflow-y-auto">
        <div className="p-8">
          <div className="flex items-center gap-3 mb-10">
            <Settings className="w-4 h-4 text-accent-cyan" />
            <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-text-primary">Sys_Preferences</h3>
          </div>
          <nav className="space-y-1">
            {sections.map((section) => {
              const Icon = section.icon;
              const isActive = activeSection === section.id;
              
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full flex items-center px-4 py-3 border transition-all rounded-sm group ${
                    isActive
                      ? 'border-accent-cyan bg-accent-cyan/5 text-accent-cyan'
                      : 'border-transparent text-text-tertiary hover:text-text-primary hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 mr-4" />
                  <span className="flex-1 text-left text-[9px] font-bold uppercase tracking-widest">{section.label}</span>
                  {isActive && (
                    <div className="w-1 h-3 bg-accent-cyan shadow-[0_0_8px_#00b4ff]"></div>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Settings Workspace Area */}
      <div className="flex-1 overflow-y-auto p-12 custom-scrollbar relative">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
           <Terminal className="w-32 h-32 text-accent-cyan" />
        </div>

        <div className="max-w-3xl space-y-12">
          {activeSection === 'general' && (
            <div className="space-y-10 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="flex items-center gap-4 border-b border-[#2a2a35] pb-6">
                <div className="p-3 bg-[#11111a] border border-[#2a2a35] rounded-sm">
                  <Activity className="w-5 h-5 text-accent-cyan" />
                </div>
                <div>
                  <h2 className="text-xl font-thin uppercase tracking-[0.2em] text-text-primary">Kernel_Identity</h2>
                  <p className="text-[9px] font-mono text-text-tertiary uppercase tracking-widest mt-1">Global_Deployment_Parameters</p>
                </div>
              </div>

              <div className="grid gap-8">
                <InputModule label="Node_Title" value={form.title} onChange={(val: string) => onUpdateForm({ title: val })} />
                <div className="space-y-2">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-text-tertiary">Log_Description</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => onUpdateForm({ description: e.target.value })}
                    rows={4}
                    className="w-full bg-[#11111a] border border-[#2a2a35] rounded-sm py-3 px-4 text-[11px] font-mono text-text-primary focus:border-accent-cyan outline-none transition-colors resize-none placeholder:text-[#2a2a35]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-8">
                  <ToggleModule label="Multi_Sync" checked={form.allowMultiple} onChange={(val: boolean) => onUpdateForm({ allowMultiple: val })} sublabel="Allow_Parallel_Submissions" />
                  <ToggleModule label="Flow_Tracker" checked={form.showProgress} onChange={(val: boolean) => onUpdateForm({ showProgress: val })} sublabel="Display_Sequence_Status" />
                </div>

                <div className="p-6 border border-dashed border-[#2a2a35] rounded-sm bg-[#11111a]/20 flex flex-col items-center justify-center gap-4 group hover:border-accent-purple/50 transition-all cursor-pointer">
                   <Upload className="w-6 h-6 text-text-tertiary group-hover:text-accent-purple animate-pulse" />
                   <div className="text-[9px] font-bold uppercase tracking-widest text-text-tertiary group-hover:text-text-primary">Upload_Entity_Logo // Drag_Drop</div>
                   <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                </div>
              </div>
            </div>
          )}

          {activeSection === 'style' && (
            <div className="space-y-10 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="flex items-center gap-4 border-b border-[#2a2a35] pb-6">
                <div className="p-3 bg-[#11111a] border border-[#2a2a35] rounded-sm">
                  <Palette className="w-5 h-5 text-accent-purple" />
                </div>
                <div>
                  <h2 className="text-xl font-thin uppercase tracking-[0.2em] text-text-primary">Visual_Interface</h2>
                  <p className="text-[9px] font-mono text-text-tertiary uppercase tracking-widest mt-1">UX_Kernel_Modification</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8">
                 <InputModule label="Primary_Hex" value={form.style.primaryColor} onChange={(v: string) => onStyleChange({ primaryColor: v })} />
                 <InputModule label="Secondary_Hex" value={form.style.secondaryColor} onChange={(v: string) => onStyleChange({ secondaryColor: v })} />
                 <InputModule label="Border_Radius" value={form.style.borderRadius} onChange={(v: string) => onStyleChange({ borderRadius: v })} placeholder="0.2rem" />
                 <InputModule label="Font_Package" value={form.style.fontFamily} onChange={(v: string) => onStyleChange({ fontFamily: v })} placeholder="JetBrains Mono" />
              </div>
            </div>
          )}

          {activeSection === 'notifications' && (
            <div className="space-y-10 animate-in fade-in slide-in-from-bottom-2 duration-500 text-center py-20">
               <Bell className="w-12 h-12 text-accent-orange mx-auto opacity-20" />
               <div className="text-[10px] font-mono uppercase tracking-[0.4em] text-text-tertiary">Comms_Array_Offline // Encrypted_Channel_Required</div>
            </div>
          )}
          
          {/* More sections follow the same pattern... */}
        </div>
      </div>
    </div>
  );
}
